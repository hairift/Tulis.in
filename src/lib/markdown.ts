import { BlockNoteEditor } from "@blocknote/core";

export async function markdownKeKonten(markdown: string): Promise<string> {
  const editor = BlockNoteEditor.create();
  const blok = await editor.tryParseMarkdownToBlocks(markdown);
  return JSON.stringify(blok);
}

export async function kontenKeMarkdown(kontenJson: string): Promise<string> {
  const editor = BlockNoteEditor.create();
  const parsed: unknown = JSON.parse(kontenJson);
  if (!Array.isArray(parsed)) {
    return "";
  }
  return editor.blocksToMarkdownLossy(parsed);
}
