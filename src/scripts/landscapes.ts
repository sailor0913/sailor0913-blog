// Decode the next print before a transition, without blocking navigation on a slow connection.
export async function prepareLandscape(scope: ParentNode, dark = document.documentElement.classList.contains('dark')) {
  const art = scope.querySelector<HTMLElement>('[data-day]');
  const src = dark ? art?.dataset.night : art?.dataset.day;
  if (!src) return;
  const image = new Image();
  image.src = src;
  await Promise.race([
    image.decode().catch(() => {}),
    new Promise(resolve => setTimeout(resolve, 400)),
  ]);
}
