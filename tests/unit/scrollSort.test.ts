// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Rubber } from "@/types/rubber";
import { scrollToId } from "@/utils/scroll";
import { compareRubbers } from "@/utils/sort";

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

function mockMotion(reduce: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({ matches: reduce })),
  });
}

describe("scrollToId", () => {
  it("通常は smooth、動作軽減では auto でスクロールする", () => {
    document.body.innerHTML = '<div id="result"></div>';
    const target = document.getElementById("result")!;
    const spy = vi.fn();
    target.scrollIntoView = spy;
    mockMotion(false);
    scrollToId("result");
    expect(spy).toHaveBeenLastCalledWith({
      behavior: "smooth",
      block: "start",
    });
    mockMotion(true);
    scrollToId("result");
    expect(spy).toHaveBeenLastCalledWith({ behavior: "auto", block: "start" });
  });

  it("要素が無ければ何もしない", () => {
    mockMotion(false);
    expect(() => scrollToId("missing")).not.toThrow();
  });
});

describe("compareRubbers", () => {
  const make = (brand: string, name: string, id: string) =>
    ({ brand, name, id }) as unknown as Rubber;

  it("ブランド → 名前 → ID の順で比べる", () => {
    const list = [
      make("Nittaku", "B", "n-b"),
      make("Butterfly", "Z", "b-z"),
      make("Butterfly", "A", "b-a2"),
      make("Butterfly", "A", "b-a1"),
    ];
    expect([...list].sort(compareRubbers).map(r => r.id)).toEqual([
      "b-a1",
      "b-a2",
      "b-z",
      "n-b",
    ]);
  });
});
