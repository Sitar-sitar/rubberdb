import type { Rubber } from "@/types/rubber";

/** ブランド（日本語ロケール）→ 名前（同）→ ID の順。同点でも順序が一意に決まる。 */
export function compareRubbers(a: Rubber, b: Rubber): number {
  return (
    a.brand.localeCompare(b.brand, "ja") ||
    a.name.localeCompare(b.name, "ja") ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );
}
