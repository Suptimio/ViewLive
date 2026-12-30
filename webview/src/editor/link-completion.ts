// Link completion: typing inside "](" lists the workspace's files, after "#" the headings of
// that file (or of this document for a bare "#"). Arrows choose, Tab/Enter insert, Escape closes.
import type { EditorContext } from "../actions/types";
import { onHostMessage, postToHost } from "../host/host";
import { slug } from "./anchors";
import { readLinked } from "./links";

/** `headings`: a Markdown file; choosing it goes on with its headings. */
type Item = { label: string; detail: string; insert: string; headings: boolean };
type Target = { start: number; end: number; query: string };

const maxItems = 50;

/** Headings of a Markdown text with their GitHub anchors (as links.ts scrolls to them). */
function headings(text: string): { title: string; anchor: string; level: number }[] {
  const result: { title: string; anchor: string; level: number }[] = [];
  const counts = new Map<string, number>();
  const lines = text.split("\n");
  let fence = "";
  for (const [index, line] of lines.entries()) {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker && marker[0] === fence[0] && marker.length >= fence.length) fence = "";
      continue;
    }
    if (marker) {
      fence = marker;
      continue;
    }
    let title = "";
    let level = 0;
    const atx = /^ {0,3}(#{1,6})[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/.exec(line);
    const underline = /^ {0,3}(=+|-+)[ \t]*$/.exec(lines[index + 1] ?? "");
    if (atx?.[1] && atx[2]) {
      level = atx[1].length;
      title = atx[2];
    } else if (underline?.[1] && line.trim() && !/^ {0,3}([-*+>]|\d+[.)])(\s|$)/.test(line)) {
      level = underline[1].startsWith("=") ? 1 : 2;
      title = line.trim();
    }
    if (!title) continue;
    // Link and image text count, their targets don't (like the rendered heading).
    title = title.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1");
    const base = slug(title);
    const count = counts.get(base) ?? 0;
    counts.set(base, count + 1);
    result.push({ title, anchor: count ? `${base}-${count}` : base, level });
  }
  return result;
}

/** Path segments percent-encoded, so spaces, "#" or parentheses don't end the link. */
const encodePath = (file: string) =>
  file
    .split("/")
    .map((part) => encodeURIComponent(part).replace(/[()]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`))
    .join("/");

/** decodeURIComponent, or the text itself when it is not valid percent-encoding. */
const decode = (text: string) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

/** The completion popup for link destinations. The file list is asked from the extension once. */
export function setupLinkCompletion(editorElement: HTMLElement, editor: EditorContext): void {
  const popup = document.createElement("ul");
  popup.className = "link-completion";
  popup.setAttribute("role", "listbox");
  popup.hidden = true;
  document.body.append(popup);

  let items: Item[] = [];
  let selected = 0;
  let target: Target | null = null;
  /** Offset of the "#" added after choosing a Markdown file, while its headings are offered. */
  let pendingHash: number | null = null;
  let request = 0;
  let files: Promise<string[]> | undefined;
  let resolveFiles: ((files: string[]) => void) | undefined;
  onHostMessage((message) => {
    if (message.type !== "files") return;
    resolveFiles?.(message.files);
    resolveFiles = undefined;
  });

  /** The link destination around the caret, if the caret is inside "](...". */
  function targetAtCaret(): Target | null {
    if (document.activeElement !== editorElement) return null;
    const selection = editor.selection();
    if (!selection || selection.anchor !== selection.focus) return null;
    const source = editor.source();
    const caret = selection.focus;
    const lineStart = source.lastIndexOf("\n", caret - 1) + 1;
    const before = /\]\(([^()\s]*)$/.exec(source.slice(lineStart, caret))?.[1];
    if (before === undefined) return null;
    const after = /^[^()\s]*/.exec(source.slice(caret))?.[0] ?? "";
    return { start: caret - before.length, end: caret + after.length, query: before };
  }

  /** Headings of `file` (empty: this document) whose title or anchor contains `filter`. */
  async function headingItems(file: string, filter: string): Promise<Item[]> {
    const text = file ? (await readLinked(file)).text : editor.source();
    if (text === undefined) return [];
    const wanted = decode(filter).toLowerCase();
    return headings(text)
      .filter(({ title, anchor }) => title.toLowerCase().includes(wanted) || anchor.includes(wanted))
      .map(({ title, anchor, level }) => ({
        label: `${" ".repeat(level - 1)}${title}`,
        detail: `#${anchor}`,
        insert: `${file}#${anchor}`,
        headings: false,
      }));
  }

  /** Files containing `query`: names starting with it first, Markdown before other files, then shorter paths. */
  async function fileItems(query: string): Promise<Item[]> {
    files ??= new Promise((resolve) => {
      resolveFiles = resolve;
      postToHost({ type: "list-files" });
    });
    const dotSlash = query.startsWith("./");
    const wanted = decode(dotSlash ? query.slice(2) : query).toLowerCase();
    // Lower ranks first: name starts with the query, then the path does, then anywhere; Markdown first.
    const rank = (file: string) => {
      const lower = file.toLowerCase();
      const name = lower.slice(lower.lastIndexOf("/") + 1);
      return (name.startsWith(wanted) ? 0 : lower.startsWith(wanted) ? 1 : 2) * 2 + (/\.(md|markdown)$/.test(lower) ? 0 : 1);
    };
    return (await files)
      .filter((file) => file.toLowerCase().includes(wanted))
      .sort((a, b) => rank(a) - rank(b) || a.length - b.length || a.localeCompare(b))
      .slice(0, maxItems)
      .map((file) => {
        const slash = file.lastIndexOf("/");
        return {
          label: file.slice(slash + 1),
          detail: slash === -1 ? "" : file.slice(0, slash + 1),
          insert: (dotSlash && !file.startsWith("../") ? "./" : "") + encodePath(file),
          headings: /\.(md|markdown)$/i.test(file),
        };
      });
  }

  /** Draws the items; the selected one is marked and scrolled into view. */
  function render(): void {
    popup.replaceChildren(
      ...items.map((item, index) => {
        const entry = document.createElement("li");
        entry.setAttribute("role", "option");
        entry.setAttribute("aria-selected", String(index === selected));
        const label = document.createElement("span");
        label.className = "link-completion-label";
        label.textContent = item.label;
        const detail = document.createElement("span");
        detail.className = "link-completion-detail";
        detail.textContent = item.detail;
        entry.append(label, detail);
        // pointerdown, not click: keeps the caret in the editor.
        entry.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          selected = index;
          accept();
        });
        return entry;
      }),
    );
    popup.children[selected]?.scrollIntoView({ block: "nearest" });
  }

  /** Under the caret, or above it when there is no room below. */
  function position(): void {
    const range = window.getSelection()?.rangeCount ? window.getSelection()?.getRangeAt(0) : undefined;
    const rect = range?.getClientRects()[0] ?? range?.getBoundingClientRect();
    if (!rect) return;
    const height = popup.offsetHeight;
    const top = rect.bottom + 4 + height > window.innerHeight - 8 ? rect.top - 4 - height : rect.bottom + 4;
    popup.style.top = `${Math.max(8, top)}px`;
    popup.style.left = `${Math.min(Math.max(8, rect.left), window.innerWidth - popup.offsetWidth - 8)}px`;
  }

  /** Shows the items for the caret's link destination; closes when the caret is not in one. */
  async function update(): Promise<void> {
    const token = ++request;
    const found = targetAtCaret();
    if (!found) {
      close();
      return;
    }
    const hash = found.query.indexOf("#");
    const next = hash === -1
      ? await fileItems(found.query)
      : await headingItems(found.query.slice(0, hash), found.query.slice(hash + 1));
    if (token !== request) return;
    target = found;
    items = next;
    selected = 0;
    if (pendingHash !== null && editor.source()[pendingHash] !== "#") pendingHash = null;
    if (!items.length) {
      // A chosen file without headings: no "#" needed.
      if (pendingHash !== null) dismiss(true);
      else popup.hidden = true;
      return;
    }
    render();
    popup.hidden = false;
    position();
  }

  /** Hides the list; an update() still waiting for files is dropped. */
  function close(): void {
    request++;
    target = null;
    items = [];
    popup.hidden = true;
  }

  /** ")" to close the link, unless the source already has one at `offset`. */
  const closing = (offset: number) => (editor.source()[offset] === ")" ? "" : ")");

  /** Inserts the selected item: a heading or other file closes the link, a Markdown file adds "#". */
  function accept(): void {
    const item = items[selected];
    if (!target || !item) return;
    const { start, end } = target;
    close();
    if (item.headings) {
      // Go straight on to the file's headings.
      editor.replace(start, end, `${item.insert}#`);
      pendingHash = start + item.insert.length;
      void update();
      return;
    }
    pendingHash = null;
    editor.replace(start, end, item.insert + closing(end), start + item.insert.length + 1);
  }

  /**
   * Closes the list. Nothing chosen after a file's automatic "#": the "#" goes again and the link
   * is closed with ")". `moveCaret` puts the caret after the ")" (Escape), else it stays where it is.
   */
  function dismiss(moveCaret: boolean): void {
    const hash = pendingHash;
    pendingHash = null;
    close();
    if (hash === null || document.activeElement !== editorElement) return;
    const source = editor.source();
    // Only a bare "#": once something is typed after it, that text is the user's.
    if (source[hash] !== "#" || /[^()\s]/.test(source[hash + 1] ?? "")) return;
    const paren = closing(hash + 1);
    const caret = editor.selection()?.focus ?? hash + 1;
    const after = moveCaret ? hash + 1 : caret > hash ? caret - 1 + paren.length : caret;
    editor.replace(hash, hash + 1, paren, after);
  }

  // Registered after the editor's own handlers, so source and caret are already updated. The
  // editor inserts typed text itself in "beforeinput" (no "input" follows); deletions may be native.
  editorElement.addEventListener("beforeinput", () => void update());
  editorElement.addEventListener("input", () => void update());
  document.addEventListener("selectionchange", () => {
    const found = targetAtCaret();
    if (pendingHash !== null) {
      // Caret left the link whose headings are offered.
      if (!found || found.start > pendingHash || found.end <= pendingHash) dismiss(false);
    } else if (!popup.hidden && found?.start !== target?.start) {
      close();
    }
  });
  editorElement.addEventListener("focusout", () => {
    pendingHash = null;
    close();
  });
  window.addEventListener("scroll", () => {
    if (!popup.hidden) position();
  }, { passive: true });

  // Capture phase: runs before the editor's Tab (indent) and Enter (new line) handling.
  editorElement.addEventListener(
    "keydown",
    (event) => {
      const open = !popup.hidden && items.length > 0;
      if (!open) {
        // Tab inside "](" opens the list without typing.
        if (event.key === "Tab" && !event.shiftKey && targetAtCaret()) {
          event.preventDefault();
          event.stopImmediatePropagation();
          void update();
        }
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        selected = (selected + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        render();
      } else if (event.key === "Tab" || event.key === "Enter") {
        accept();
      } else if (event.key === "Escape") {
        dismiss(true);
      } else {
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true,
  );
}
