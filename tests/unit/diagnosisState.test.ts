import { describe, expect, it } from "vitest";
import type { SavedSet } from "@/types/favorites";
import {
  diagnosisReducer,
  initialDiagnosisState,
  type DiagnosisState,
} from "@/utils/diagnosisState";

const dirty: DiagnosisState = {
  ...initialDiagnosisState,
  mode: "fixedFore",
  fixedRubberId: "x",
  fixedQuery: "abc",
  showAlternatives: true,
  pinnedSet: { foreId: "a", backId: "b" },
};

describe("diagnosisReducer", () => {
  it("reset は初期状態へ戻す", () => {
    const changed = diagnosisReducer(dirty, {
      type: "setLevel",
      level: "middle",
    });
    expect(diagnosisReducer(changed, { type: "reset" })).toEqual(
      initialDiagnosisState
    );
  });

  it("条件変更は保存セット固定と比較展開を解除する", () => {
    for (const action of [
      { type: "setRole", side: "fore", role: "counter" },
      { type: "setLevel", level: "middle" },
      { type: "setBudget", budget: "free" },
      { type: "setFixedRubber", rubberId: null },
    ] as const) {
      const next = diagnosisReducer(dirty, action);
      expect(next.pinnedSet).toBeNull();
      expect(next.showAlternatives).toBe(false);
    }
  });

  it("setRole は指定した面だけ変える", () => {
    const next = diagnosisReducer(initialDiagnosisState, {
      type: "setRole",
      side: "back",
      role: "spin",
    });
    expect(next.backRole).toBe("spin");
    expect(next.foreRole).toBe(initialDiagnosisState.foreRole);
  });

  it("利き手の変更は固定表示を解除しない", () => {
    const next = diagnosisReducer(dirty, {
      type: "setHandedness",
      handedness: "left",
    });
    expect(next.pinnedSet).toEqual(dirty.pinnedSet);
    expect(next.showAlternatives).toBe(true);
  });

  it("changeMode: 同じモードは何もしない", () => {
    expect(
      diagnosisReducer(dirty, { type: "changeMode", mode: "fixedFore" })
    ).toBe(dirty);
  });

  it("changeMode: 固定面どうしの切替では指定ラバーを保つ", () => {
    const next = diagnosisReducer(dirty, {
      type: "changeMode",
      mode: "fixedBack",
    });
    expect(next.fixedRubberId).toBe("x");
    expect(next.fixedQuery).toBe("");
    expect(next.pinnedSet).toBeNull();
  });

  it("changeMode: both との行き来では指定ラバーを消す", () => {
    expect(
      diagnosisReducer(dirty, { type: "changeMode", mode: "both" })
        .fixedRubberId
    ).toBeNull();
    const both = { ...dirty, mode: "both" as const };
    expect(
      diagnosisReducer(both, { type: "changeMode", mode: "fixedBack" })
        .fixedRubberId
    ).toBeNull();
  });

  it("restoreSet は保存時の条件を復元して 2 枚を固定する", () => {
    const saved: SavedSet = {
      id: "s",
      foreId: "f",
      backId: "b",
      handedness: "left",
      foreRole: "counter",
      backRole: "spin",
      level: "middle",
      budget: "free",
      createdAt: "2026-01-01T00:00:00.000Z",
    };
    expect(diagnosisReducer(dirty, { type: "restoreSet", saved })).toEqual({
      handedness: "left",
      foreRole: "counter",
      backRole: "spin",
      level: "middle",
      budget: "free",
      mode: "both",
      fixedRubberId: null,
      fixedQuery: "",
      showAlternatives: false,
      pinnedSet: { foreId: "f", backId: "b" },
    });
  });

  it("toggleAlternatives / clearPinned", () => {
    expect(
      diagnosisReducer(initialDiagnosisState, { type: "toggleAlternatives" })
        .showAlternatives
    ).toBe(true);
    expect(
      diagnosisReducer(dirty, { type: "clearPinned" }).pinnedSet
    ).toBeNull();
  });
});
