/**
 * 診断結果の表示用データ（純粋関数）。Home.tsx から切り出して単体テスト可能にしている。
 */
import type { Rubber } from "@/lib/rubberData";
import type { Budget, Handedness, Level, Role, Side } from "@/types/favorites";
import type {
  DiagnosisMode,
  OppositeSideSuggestion,
  SetSuggestion,
} from "@/utils/recommend";

export type ComparisonPanel = {
  side: Side;
  selected: Rubber;
  alternatives: Rubber[];
  tieCount: number;
};

export function sideLabel(side: Side): string {
  return side === "fore" ? "フォア" : "バック";
}

/** 比較候補パネル。保存セット表示中や結果なしのときは空。 */
export function buildComparisonPanels(
  suggestion: SetSuggestion | OppositeSideSuggestion,
  pinned: boolean
): ComparisonPanel[] {
  if (suggestion.status !== "ready" || pinned) return [];
  if ("recommendedSide" in suggestion) {
    return [
      {
        side: suggestion.recommendedSide,
        selected: suggestion[suggestion.recommendedSide],
        alternatives: suggestion.recommendedAlternatives,
        tieCount: suggestion.recommendedTopTieCount,
      },
    ];
  }
  return [
    {
      side: "fore",
      selected: suggestion.fore,
      alternatives: suggestion.foreAlternatives,
      tieCount: suggestion.foreTopTieCount,
    },
    {
      side: "back",
      selected: suggestion.back,
      alternatives: suggestion.backAlternatives,
      tieCount: suggestion.backTopTieCount,
    },
  ];
}

/** 結果見出しの文言。 */
export function buildResultSummary(args: {
  suggestion: SetSuggestion | OppositeSideSuggestion;
  mode: DiagnosisMode;
  fixedSide: Side;
  pinned: { fore: Rubber; back: Rubber } | null;
}): string {
  const { suggestion, mode, fixedSide, pinned } = args;
  const fixedLabel = sideLabel(fixedSide);
  const oppositeLabel = sideLabel(fixedSide === "fore" ? "back" : "fore");
  if (pinned) {
    return `保存した組み合わせ：フォア ${pinned.fore.name}、バック ${pinned.back.name}`;
  }
  switch (suggestion.status) {
    case "ready":
      return `フォア ${suggestion.fore.name}、バック ${suggestion.back.name}${
        mode === "both"
          ? "をおすすめします"
          : `。${fixedLabel}は指定品、${oppositeLabel}をおすすめします`
      }`;
    case "awaitingSelection":
      return `${fixedLabel}に使うラバーを選ぶと、${oppositeLabel}のおすすめを表示します`;
    case "invalidFixed":
      return "指定したラバーが見つかりません。ラバーを選び直してください";
    case "insufficient":
      return mode === "both"
        ? "条件に合う製品が2枚そろいません"
        : `${oppositeLabel}の条件に合うラバーがありません`;
  }
}

/** お気に入りセットの識別子。条件と 2 枚の組が同じなら同じ ID。 */
export function buildSetId(args: {
  handedness: Handedness;
  foreId: string;
  backId: string;
  foreRole: Role;
  backRole: Role;
  level: Level;
  budget: Budget;
}): string {
  const { handedness, foreId, backId, foreRole, backRole, level, budget } =
    args;
  return `${handedness}-${foreId}-${backId}-${foreRole}-${backRole}-${level}-${budget}`;
}

/** 利き手に応じた構えの案内文。 */
export function handGuidance(handedness: Handedness): string {
  return handedness === "right"
    ? "右利きのため、構えたときに右手のフォアと左側で支えるバックを意識して案内します。"
    : "左利きのため、構えたときに左手のフォアと右側で支えるバックを意識して案内します。";
}
