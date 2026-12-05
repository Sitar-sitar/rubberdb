// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import {
  FAVORITE_RUBBERS_KEY,
  FAVORITE_SETS_KEY,
} from "@/lib/favoritesStorage";
import { useFavorites } from "@/hooks/useFavorites";
import type { SavedSet } from "@/types/favorites";

const catalog = new Set(["a", "b", "c"]);
const set = (id: string, foreId = "a", backId = "b"): SavedSet => ({
  id,
  foreId,
  backId,
  handedness: "right",
  foreRole: "spin",
  backRole: "control",
  level: "beginner",
  budget: "standard",
  createdAt: "2026-01-01T00:00:00.000Z",
});

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("useFavorites", () => {
  it("読み込み時にカタログに無い ID を取り除く（.v1 キー互換）", () => {
    window.localStorage.setItem(
      FAVORITE_RUBBERS_KEY,
      JSON.stringify(["a", "gone", "a"])
    );
    window.localStorage.setItem(
      FAVORITE_SETS_KEY,
      JSON.stringify([set("ok"), set("bad", "a", "gone")])
    );
    const { result } = renderHook(() => useFavorites(catalog));
    expect(result.current.rubberIds).toEqual(["a"]);
    expect(result.current.sets.map(s => s.id)).toEqual(["ok"]);
  });

  it("toggleRubber は先頭に追加し、再度で外す。変更は保存される", () => {
    const { result } = renderHook(() => useFavorites(catalog));
    act(() => result.current.toggleRubber("a"));
    act(() => result.current.toggleRubber("b"));
    expect(result.current.rubberIds).toEqual(["b", "a"]);
    expect(
      JSON.parse(window.localStorage.getItem(FAVORITE_RUBBERS_KEY)!)
    ).toEqual(["b", "a"]);
    act(() => result.current.toggleRubber("b"));
    expect(result.current.rubberIds).toEqual(["a"]);
  });

  it("toggleSet は同 id で削除、なければ先頭に追加。removeSet で削除", () => {
    const { result } = renderHook(() => useFavorites(catalog));
    act(() => result.current.toggleSet(set("s1")));
    act(() => result.current.toggleSet(set("s2")));
    expect(result.current.sets.map(s => s.id)).toEqual(["s2", "s1"]);
    act(() => result.current.toggleSet(set("s2")));
    expect(result.current.sets.map(s => s.id)).toEqual(["s1"]);
    act(() => result.current.removeSet("s1"));
    expect(result.current.sets).toEqual([]);
    expect(JSON.parse(window.localStorage.getItem(FAVORITE_SETS_KEY)!)).toEqual(
      []
    );
  });
});
