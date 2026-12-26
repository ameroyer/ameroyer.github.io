/** Rose petals that fall from `box`, between `from` and `to` pixels from its left edge. Their style is in Email.astro. */
export function petals(box: HTMLElement, count: number, from: number, to: number, time = 1.2) {
  const r = box.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    p.className = 'petal';
    p.style.cssText = `left:${scrollX + r.left + from + Math.random() * (to - from)}px;top:${scrollY + r.top + Math.random() * r.height}px;`
      + `--s:${7 + Math.random() * 6}px;--r:${Math.random() * 360}deg;--x:${Math.random() * 70 - 40}px;--t:${time * (1 + Math.random() * 0.9)}s`;
    p.addEventListener('animationend', () => p.remove());
    document.body.append(p);
  }
}
