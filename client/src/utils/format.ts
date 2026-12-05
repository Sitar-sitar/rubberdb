/** 表示用の小さな整形関数。 */

/** 確認日 YYYY-MM-DD を YYYY.MM.DD 表記にする。 */
export function verifiedLabel(verifiedAt: string): string {
  return verifiedAt.replaceAll("-", ".");
}

/** 面の英字見出し（FOREHAND / BACKHAND）。 */
export function sideHeading(side: "fore" | "back"): "FOREHAND" | "BACKHAND" {
  return side === "fore" ? "FOREHAND" : "BACKHAND";
}
