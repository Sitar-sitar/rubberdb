import { describe, expect, it } from "vitest";
import { rubbers } from "@/lib/rubberData";
import {
  suggestOppositeSide,
  suggestSet,
  type SetConditions,
} from "@/utils/recommend";
import {
  buildComparisonPanels,
  buildResultSummary,
  buildSetId,
  sideLabel,
} from "@/utils/resultView";

const conditions: SetConditions = {
  foreRole: "spin",
  backRole: "control",
  level: "beginner",
  budget: "standard",
};

describe("buildComparisonPanels", () => {
  it("両面診断ではフォア・バックの 2 パネル", () => {
    const panels = buildComparisonPanels(
      suggestSet(rubbers, conditions),
      false
    );
    expect(panels.map(p => p.side)).toEqual(["fore", "back"]);
  });

  it("片面指定では推薦側の 1 パネルだけ", () => {
    const suggestion = suggestOppositeSide(rubbers, conditions, {
      side: "fore",
      rubberId: rubbers[0].id,
    });
    const panels = buildComparisonPanels(suggestion, false);
    expect(panels.map(p => p.side)).toEqual(["back"]);
  });

  it("保存セット表示中・結果なしでは空", () => {
    expect(
      buildComparisonPanels(suggestSet(rubbers, conditions), true)
    ).toEqual([]);
    expect(
      buildComparisonPanels(
        suggestOppositeSide(rubbers, conditions, {
          side: "fore",
          rubberId: null,
        }),
        false
      )
    ).toEqual([]);
  });
});

describe("buildResultSummary", () => {
  it("両面診断の見出し", () => {
    const suggestion = suggestSet(rubbers, conditions);
    if (suggestion.status !== "ready") throw new Error("not ready");
    expect(
      buildResultSummary({
        suggestion,
        mode: "both",
        fixedSide: "fore",
        pinned: null,
      })
    ).toBe(
      `フォア ${suggestion.fore.name}、バック ${suggestion.back.name}をおすすめします`
    );
  });

  it("保存セット表示中はその 2 枚を示す", () => {
    const suggestion = suggestSet(rubbers, conditions);
    const [fore, back] = rubbers;
    expect(
      buildResultSummary({
        suggestion,
        mode: "both",
        fixedSide: "fore",
        pinned: { fore, back },
      })
    ).toBe(`保存した組み合わせ：フォア ${fore.name}、バック ${back.name}`);
  });

  it("選択待ち・該当なしの文言", () => {
    const awaiting = suggestOppositeSide(rubbers, conditions, {
      side: "back",
      rubberId: null,
    });
    expect(
      buildResultSummary({
        suggestion: awaiting,
        mode: "fixedBack",
        fixedSide: "back",
        pinned: null,
      })
    ).toBe("バックに使うラバーを選ぶと、フォアのおすすめを表示します");
    const none = suggestSet([], conditions);
    expect(
      buildResultSummary({
        suggestion: none,
        mode: "both",
        fixedSide: "fore",
        pinned: null,
      })
    ).toBe("条件に合う製品が2枚そろいません");
  });
});

describe("buildSetId / sideLabel", () => {
  it("条件と 2 枚から安定した ID を作る（保存データ互換）", () => {
    expect(
      buildSetId({
        handedness: "right",
        foreId: "a",
        backId: "b",
        foreRole: "spin",
        backRole: "control",
        level: "beginner",
        budget: "standard",
      })
    ).toBe("right-a-b-spin-control-beginner-standard");
  });

  it("sideLabel", () => {
    expect(sideLabel("fore")).toBe("フォア");
    expect(sideLabel("back")).toBe("バック");
  });
});
