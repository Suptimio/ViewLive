// Export of the rendered document. The webview sends it as a standalone HTML page
// (webview/src/editor/snapshot.ts); every format turns that page into a file. Another format
// (e.g. PPTX) is another entry in `formats`.
import * as path from "node:path";
import * as vscode from "vscode";
import { printPdf } from "./pdf";

type Format = {
  /** Name in the save dialog's file type list. */
  label: string;
  extension: string;
  /** The file's content; undefined when the user cancelled. */
  create(html: string, context: vscode.ExtensionContext, document: vscode.TextDocument): Promise<Uint8Array | undefined>;
};

/** The first one is the default. */
const formats: Format[] = [
  { label: "PDF document", extension: "pdf", create: printPdf },
  { label: "HTML page", extension: "html", create: async (html) => new TextEncoder().encode(html) },
];

/** Asks where to save the export of `document` (its type picks the format) and writes it there. */
export async function exportDocument(
  context: vscode.ExtensionContext,
  document: vscode.TextDocument,
  html: string,
): Promise<void> {
  const baseName =
    path
      .basename(document.fileName, path.extname(document.fileName))
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, "-") || "markdown";
  const target = await vscode.window.showSaveDialog({
    title: "Export rendered Markdown",
    defaultUri: vscode.Uri.file(path.join(path.dirname(document.fileName), `${baseName}.${formats[0]!.extension}`)),
    filters: Object.fromEntries(formats.map((format) => [format.label, [format.extension]])),
  });
  if (!target) {
    return;
  }
  const extension = path.extname(target.path).slice(1).toLowerCase();
  const format = formats.find((candidate) => candidate.extension === extension) ?? formats[0]!;

  const content = await vscode.window.withProgress(
    { location: vscode.ProgressLocation.Notification, title: `ViewLive: exporting ${format.label}` },
    () => format.create(html, context, document),
  );
  if (!content) {
    return;
  }
  await vscode.workspace.fs.writeFile(target, content);
  void vscode.window.showInformationMessage(`Exported to ${target.fsPath}.`);
}
