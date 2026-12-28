// The shared look of every write-up (explainers, side quests, reading notes), added when the site is built:
// the introduction in a box, an icon on each main heading, and a table of contents on the longer pages.

// Drawn on a 24 x 24 grid, named after the <i class="fa fa-..."> tags in the Markdown headings
const icons = {
  star: '<path d="M12 2.500Q13.300 10.700 21.500 12 13.300 13.300 12 21.500 10.700 13.300 2.500 12 10.700 10.700 12 2.500Z"/>',
  lightbulb: '<path d="M9 18h6M10 21h4M8.500 14.500A6.500 6.500 0 1 1 15.500 14.500L15 18H9Z"/>',
  microscope: '<path d="M4 21h16M6 17.500h7M13 21a7 7 0 0 0 1-13.500M8 4.500h4v9H8ZM9 2h2"/>',
  book: '<path d="M12 6.500C9.500 4.500 6 4 3 4.500v14c3-.5 6.500 0 9 2 2.500-2 6-2.500 9-2v-14c-3-.5-6.500 0-9 2ZM12 6.500v14"/>',
  atom: '<circle cx="12" cy="12" r="1.500"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
  'step-forward': '<path d="M6 5l10 7-10 7ZM19 5v14"/>',
  'fast-forward': '<path d="M3 6l8 6-8 6ZM12.500 6l8 6-8 6Z"/>',
  history: '<path d="M3.500 4v5h5M4 9a9 9 0 1 1-1 4M12 7.500V12l3.500 2"/>',
  images: '<path d="M7 3h14v13H7ZM17 20H3V7M7 13l4-4 3.500 3.500 2-2L21 15"/>',
  flask: '<path d="M9 3h6M10 3v6L4.500 18.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 14.500h9"/>',
  wrench: '<path d="M14.500 6.500a4.500 4.500 0 0 1 5.500-3l-3 3 .5 2 2 .5 3-3a4.500 4.500 0 0 1-6 5.500L8 20a2.500 2.500 0 0 1-4-4l8.500-8.500"/>',
  edit: '<path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19ZM14 6.500l3.500 3.500M13 20.500h8"/>',
  laptop: '<path d="M5 5h14v10H5ZM2.500 19h19"/>',
  clipboard: '<path d="M8 4.500H5V21h14V4.500h-3M8.500 3h7v3.500h-7ZM8.500 11.500h7M8.500 15.500h5"/>',
  'arrow-right': '<path d="M4 12h16M13.500 5.500 20 12l-6.500 6.500"/>',
  'paint-brush': '<path d="M20.500 3.500C15 6 11.500 9.500 9.500 13l1.500 1.500C14.500 12.500 18 9 20.500 3.500ZM9 14c-3.500 0-3 4.500-6 5.500 3.500 2 8.500 1 8-3"/>',
  dice: '<path d="M4 4h16v16H4Z"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="2.600"/>',
  'file-archive': '<path d="M5 3h9l5 5v13H5ZM14 3v5h5M10 11v2M10 15v3"/>',
  circle: '<circle cx="12" cy="12" r="6" fill="currentColor"/>',
  'circle-notch': '<circle cx="12" cy="12" r="6"/>',
  font: '<path d="M4 20 11 4h2l7 16M7 14h10M2.500 20h4M17.500 20h4"/>',
  wave: '<path d="M3 10v4M7.500 6v12M12 3v18M16.500 7.500v9M21 10v4"/>',
  keyboard: '<path d="M2.500 6h19v12h-19ZM8 14.500h8"/><path d="M6.500 10h.01M10.200 10h.01M13.800 10h.01M17.500 10h.01" stroke-width="2.400"/>',
  comment: '<path d="M3.500 4h17v12.500H11L6.500 21v-4.500h-3ZM7.500 8.500h9M7.500 12h6"/>',
  heart: '<path d="M12 20.500C5 15.500 2.500 12 2.500 8.500a4.700 4.700 0 0 1 9.500-1 4.700 4.700 0 0 1 9.500 1c0 3.500-2.500 7-9.500 12Z"/>',
};
// For the few headings without an icon of their own
const usual = { proposed: 'lightbulb', experiments: 'microscope', references: 'book', 'closely related': 'step-forward', code: 'laptop' };
const draw = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] ?? icons.star}</svg>`;

const isHeading = (node, ...levels) => levels.some((n) => node.tagName === `h${n}`);
const text = (node) => (node.type === 'raw' ? '' : node.value ?? (node.children ?? []).map(text).join('')).replace(/\s+/g, ' ');
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Runs before the headings get their ids, so that an icon doesn't change the id
export function rehypeIcons() {
  return (tree) => {
    for (const node of tree.children.filter((n) => isHeading(n, 2))) {
      const own = [];
      node.children = node.children.filter((child) => {
        const name = child.type === 'raw' && child.value.match(/^<i class="fa[srb]? fa-([\w-]+)"/)?.[1];
        if (name) own.push(name);
        return !name && !(child.type === 'raw' && child.value === '</i>') && !(own.length && child.type === 'text' && !child.value.trim());
      });
      if (own.length && node.children[0]?.type === 'text') node.children[0].value = node.children[0].value.trimStart();
      const names = own.length ? own : [usual[text(node).trim().toLowerCase()] ?? 'star'];
      node.children.unshift({ type: 'raw', value: `<span class="icon">${names.map(draw).join('')}</span>` });
    }
  };
}

export function rehypePost() {
  return (tree, file) => {
    // The first paragraphs and lists, if the page has no summary box of its own
    const start = tree.children.findIndex((n) => n.type === 'element' || (n.type === 'raw' && n.value.trim()));
    let end = start;
    while (['p', 'ul', 'ol'].includes(tree.children[end]?.tagName) || (end > start && tree.children[end]?.type === 'text')) end++;
    if (start >= 0 && end > start) {
      tree.children.splice(start, end - start, { type: 'element', tagName: 'div', properties: { className: ['summary'] }, children: tree.children.slice(start, end) });
    }

    // `toc: true` or `toc: false` in the front matter decides; otherwise, only the pages with many headings get one
    const headings = tree.children.filter((n) => isHeading(n, 2, 3));
    if (!(file.data.astro?.frontmatter?.toc ?? headings.length >= 6)) return;
    // A bare #anchor would lead to the home page, because of <base href="/">
    const [, folder, name] = file.path.match(/([^/]+)\/([^/]+)\.mdx?$/);
    const page = `/${folder === 'posts' ? 'notes' : folder}/${name.toLowerCase()}/`;
    const link = (node) => `<a href="${page}#${node.properties.id}">${escape(text(node).trim())}</a>`;
    const sections = [];
    for (const node of headings) {
      if (isHeading(node, 2) || !sections.length || isHeading(sections.at(-1).node, 3)) sections.push({ node, children: [] });
      else sections.at(-1).children.push(node);
    }
    const items = sections.map(({ node, children }) =>
      `<li>${link(node)}${children.length ? `<ul>${children.map((child) => `<li>${link(child)}</li>`).join('')}</ul>` : ''}</li>`);
    const value = `<nav class="toc" aria-label="Contents"><p>Contents</p><ol>${items.join('')}</ol></nav>`;
    tree.children.splice(tree.children.indexOf(headings[0]), 0, { type: 'raw', value });
  };
}
