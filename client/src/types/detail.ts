/** ラバー詳細モーダルをどこから開いたか。表示文言の出し分けに使う。 */
import type { Side } from "@/types/favorites";

export type DetailContext =
  | { kind: "side"; side: Side; role: string }
  | { kind: "catalog" }
  | { kind: "favorite" };
