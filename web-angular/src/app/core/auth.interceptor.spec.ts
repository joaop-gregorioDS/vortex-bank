import { HttpClient, HttpHeaders, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { authInterceptor } from './auth.interceptor';
import { SessionStore } from './session.store';

const session = (accessToken: string) => ({
  userId: '1',
  name: 'Ana',
  email: 'a@b.c',
  cpf: '39053344705',
  accessToken,
});
const unauthorized = { status: 401, statusText: 'Unauthorized' };
const settle = () => new Promise((resolve) => setTimeout(resolve));

describe('authInterceptor', () => {
  let http: HttpClient;
  let server: HttpTestingController;
  let store: SessionStore;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    server = TestBed.inject(HttpTestingController);
    store = TestBed.inject(SessionStore);
    const first = store.refresh();
    await settle();
    server.expectOne('/api/auth/refresh').flush(session('old'));
    await first;
  });

  afterEach(() => server.verify());

  it('renova uma única vez para várias requisições e preserva a Idempotency-Key', async () => {
    const a = firstValueFrom(http.get('/api/transactions/home'));
    const b = firstValueFrom(
      http.post(
        '/api/transactions/pix',
        {},
        { headers: new HttpHeaders({ 'Idempotency-Key': 'k1' }) },
      ),
    );
    server.expectOne('/api/transactions/home').flush(null, unauthorized);
    server.expectOne('/api/transactions/pix').flush(null, unauthorized);
    await settle();
    server.expectOne('/api/auth/refresh').flush(session('new'));
    await settle();

    const home = server.expectOne('/api/transactions/home');
    const pix = server.expectOne('/api/transactions/pix');
    expect(home.request.headers.get('Authorization')).toBe('Bearer new');
    expect(pix.request.headers.get('Idempotency-Key')).toBe('k1');
    home.flush({});
    pix.flush({});
    await Promise.all([a, b]);
  });

  it('não repete sem parar quando o 401 continua', async () => {
    const result = firstValueFrom(http.get('/api/transactions/home')).catch(
      (error) => error.status,
    );
    server.expectOne('/api/transactions/home').flush(null, unauthorized);
    await settle();
    server.expectOne('/api/auth/refresh').flush(session('new'));
    await settle();
    server.expectOne('/api/transactions/home').flush(null, unauthorized);
    expect(await result).toBe(401);
  });

  it('encerra a sessão quando a renovação falha', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const result = firstValueFrom(http.get('/api/transactions/home')).catch(
      (error) => error.status,
    );
    server.expectOne('/api/transactions/home').flush(null, unauthorized);
    await settle();
    server.expectOne('/api/auth/refresh').flush(null, unauthorized);
    expect(await result).toBe(401);
    expect(store.user()).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/entrar');
  });
});
