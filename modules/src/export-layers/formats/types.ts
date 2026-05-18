import type { FormatId } from "@type/export-layers";

export interface FormatPlugin<P> {
  id: FormatId;
  fileExtension: string;
  save(file: File, prefs: P): void;
}
