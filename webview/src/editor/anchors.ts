// Heading anchors like GitHub's: "#my-heading", repeated titles get "-1", "-2". Ctrl+click
// (links.ts), link completion and the export's links (snapshot.ts) all use these.

/** GitHub's heading anchor: lower case, punctuation dropped, spaces as "-". */
export const slug = (text: string) =>
  text.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");

/** The anchor a "#..." link points to: decoded and lower case, as headingAnchors() spells them. */
export function anchorOf(href: string): string {
  let anchor = href.replace(/^#/, "");
  try {
    anchor = decodeURIComponent(anchor);
  } catch {
    // Keep the raw text when it is not valid percent-encoding.
  }
  return anchor.toLowerCase();
}

/** Every rendered heading below `root` with its anchor, in document order. */
export function headingAnchors(root: ParentNode): [HTMLElement, string][] {
  const counts = new Map<string, number>();
  const result: [HTMLElement, string][] = [];
  for (const heading of root.querySelectorAll<HTMLElement>('[data-syntax="atx_heading"], [data-syntax="setext_heading"]')) {
    let text = "";
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.parentElement?.closest('[data-syntax="marker"], [data-syntax="setext_underline"]')) text += node.textContent;
    }
    const base = slug(text);
    const count = counts.get(base) ?? 0;
    counts.set(base, count + 1);
    result.push([heading, count ? `${base}-${count}` : base]);
  }
  return result;
}
