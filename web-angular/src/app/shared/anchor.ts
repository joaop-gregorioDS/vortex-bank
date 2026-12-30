/** Com <base href="/">, um href="#id" sairia da rota atual. Rola e foca sem navegar. */
export function jumpTo(event: Event, id: string) {
  event.preventDefault();
  const target = document.getElementById(id);
  if (!target) return;
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView();
}
