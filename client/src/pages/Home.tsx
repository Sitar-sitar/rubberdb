/**
 * 卓球ラバー図鑑 / Pattern A — Live Split Workbench
 * 条件変更が右ペインのおすすめ2枚へ即時反映され、図鑑・お気に入り・ガイドは上部タブで迷わず切り替えられる。
 */
import { useEffect, useMemo, useState } from "react";
import ChinaGuideSection from "@/components/sections/ChinaGuideSection";
import DiagnosisSection from "@/components/sections/DiagnosisSection";
import FavoritesSection from "@/components/sections/FavoritesSection";
import LearnSection from "@/components/sections/LearnSection";
import ResultSection from "@/components/sections/ResultSection";
import SiteFooter from "@/components/sections/SiteFooter";
import SiteHeader, { type ActiveTab } from "@/components/sections/SiteHeader";
import RubberCatalog from "@/components/RubberCatalog";
import RubberDetailModal from "@/components/RubberDetailModal";
import { useDiagnosis } from "@/hooks/useDiagnosis";
import { useFavorites } from "@/hooks/useFavorites";
import { brands } from "@/lib/brands";
import { rubbers, type Rubber } from "@/lib/rubberData";
import type { DetailContext } from "@/types/detail";
import type { SavedSet } from "@/types/favorites";
import { resolveDisplayedSet } from "@/utils/favorites";
import {
  type DiagnosisMode,
  suggestOppositeSide,
  suggestSet,
} from "@/utils/recommend";
import { buildSetId } from "@/utils/resultView";
import { scrollToId } from "@/utils/scroll";

const catalogIds = new Set(rubbers.map(rubber => rubber.id));

function tabFromHash(hash: string): ActiveTab | null {
  if (hash === "#catalog") return "catalog";
  if (hash === "#favorites") return "favorites";
  if (hash === "#learn" || hash === "#china-guide") return "guide";
  if (hash === "#diagnose" || hash === "#result" || hash === "#top") {
    return "diagnose";
  }
  return null;
}

const MODE_OPTIONS: ReadonlyArray<{ mode: DiagnosisMode; label: string }> = [
  { mode: "both", label: "両面をおすすめ" },
  { mode: "fixedFore", label: "フォアを指定" },
  { mode: "fixedBack", label: "バックを指定" },
];

/** ページ全体のタブ構成と、診断・お気に入り・詳細モーダルの状態の接続を担う。 */
export default function Home() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(() =>
    typeof window === "undefined"
      ? "diagnose"
      : (tabFromHash(window.location.hash) ?? "diagnose")
  );
  const [diagnosis, dispatch] = useDiagnosis();
  const {
    handedness,
    foreRole,
    backRole,
    level,
    budget,
    mode,
    fixedRubberId,
    pinnedSet,
  } = diagnosis;
  const [swapped, setSwapped] = useState<{
    foreId: string | null;
    backId: string | null;
  }>({ foreId: null, backId: null });
  const [detail, setDetail] = useState<{
    rubber: Rubber;
    context: DetailContext;
  } | null>(null);
  const favorites = useFavorites(catalogIds);

  useEffect(() => {
    setSwapped({ foreId: null, backId: null });
  }, [foreRole, backRole, level, budget, mode, fixedRubberId, pinnedSet]);

  useEffect(() => {
    const onHash = () => {
      const next = tabFromHash(window.location.hash);
      if (next) setActiveTab(next);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const fixedSide = mode === "fixedBack" ? "back" : "fore";
  const suggestion = useMemo(() => {
    const conditions = { foreRole, backRole, level, budget };
    return mode === "both"
      ? suggestSet(rubbers, conditions)
      : suggestOppositeSide(rubbers, conditions, {
          side: fixedSide,
          rubberId: fixedRubberId,
        });
  }, [backRole, budget, foreRole, level, mode, fixedSide, fixedRubberId]);

  // 保存セットの再確認中は、現在の提案ではなく保存時の 2 枚を表示する（BUG-02）。
  const baseDisplayedSet = useMemo(
    () =>
      resolveDisplayedSet(
        suggestion.status === "ready" ? suggestion : null,
        pinnedSet,
        rubbers
      ),
    [pinnedSet, suggestion]
  );

  const displayedSet = useMemo(() => {
    if (!baseDisplayedSet) return null;
    if (baseDisplayedSet.pinned) return baseDisplayedSet;
    const fore =
      (swapped.foreId && rubbers.find(r => r.id === swapped.foreId)) ||
      baseDisplayedSet.fore;
    const back =
      (swapped.backId && rubbers.find(r => r.id === swapped.backId)) ||
      baseDisplayedSet.back;
    return { ...baseDisplayedSet, fore, back };
  }, [baseDisplayedSet, swapped]);

  const fore = displayedSet?.fore ?? null;
  const back = displayedSet?.back ?? null;
  const currentSetId =
    fore && back
      ? buildSetId({
          handedness,
          foreId: fore.id,
          backId: back.id,
          foreRole,
          backRole,
          level,
          budget,
        })
      : null;
  const currentSetSaved = favorites.sets.some(
    saved => saved.id === currentSetId
  );
  const favoriteRubbers = rubbers.filter(rubber =>
    favorites.rubberIds.includes(rubber.id)
  );
  const inspect = (rubber: Rubber, context: DetailContext) =>
    setDetail({ rubber, context });
  const inspectCatalog = (rubber: Rubber) =>
    inspect(rubber, { kind: "catalog" });
  const inspectFavorite = (rubber: Rubber) =>
    inspect(rubber, { kind: "favorite" });
  const toggleCurrentSet = () => {
    if (!fore || !back || !currentSetId) return;
    favorites.toggleSet({
      id: currentSetId,
      foreId: fore.id,
      backId: back.id,
      handedness,
      foreRole,
      backRole,
      level,
      budget,
      createdAt: new Date().toISOString(),
    });
  };
  const restoreSet = (saved: SavedSet) => {
    dispatch({ type: "restoreSet", saved });
    setActiveTab("diagnose");
    window.setTimeout(() => scrollToId("result"), 0);
  };
  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo?.({ top: 0, behavior: "auto" });
  };
  const isSwapped = Boolean(swapped.foreId || swapped.backId);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#f4f7fa] text-[#102c4b] selection:bg-[#c7fa42]">
      <SiteHeader
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        favoriteCount={favorites.rubberIds.length + favorites.sets.length}
      />
      <main className="flex-1">
        {/* タブ1：ライブ診断ワークベンチ */}
        <div hidden={activeTab !== "diagnose"}>
          <section
            id="top"
            className="scroll-mt-16 border-b border-[#d7e0e7] bg-white px-4 py-5 sm:px-5"
          >
            <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#1768db]">
                  卓球ラバー図鑑 ・ {brands.length}ブランド {rubbers.length}製品
                </p>
                <h1 className="mt-1 text-2xl font-black tracking-tight text-[#082a59] sm:text-3xl">
                  条件を選ぶだけで、おすすめの2枚が見つかる。
                </h1>
                <p className="mt-1 text-xs leading-5 text-[#52677a] sm:text-sm">
                  左でプレースタイル・経験・予算を選ぶと、おすすめのフォア・バック構成が即時更新されます。
                </p>
              </div>
              <div
                role="group"
                aria-label="診断方法"
                className="inline-flex flex-wrap gap-1 rounded-xl bg-[#edf2f7] p-1"
              >
                {MODE_OPTIONS.map(option => {
                  const active = mode === option.mode;
                  return (
                    <button
                      key={option.mode}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        dispatch({ type: "changeMode", mode: option.mode })
                      }
                      className={`min-h-11 rounded-lg px-3 py-2 text-xs font-black transition sm:px-3.5 ${
                        active
                          ? "bg-[#082a59] text-white shadow-sm"
                          : "text-[#4a5d73] hover:text-[#082a59]"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="mx-auto grid max-w-[1240px] gap-5 px-4 py-6 sm:px-5 lg:grid-cols-[380px_1fr] lg:items-start">
            <DiagnosisSection
              diagnosis={diagnosis}
              dispatch={dispatch}
              onInspect={inspect}
            />
            <ResultSection
              diagnosis={diagnosis}
              dispatch={dispatch}
              suggestion={suggestion}
              displayedSet={displayedSet}
              currentSetSaved={currentSetSaved}
              isSwapped={isSwapped}
              onSwapSide={(side, rubberId) =>
                setSwapped(current =>
                  side === "fore"
                    ? { ...current, foreId: rubberId }
                    : { ...current, backId: rubberId }
                )
              }
              onClearSwap={() => setSwapped({ foreId: null, backId: null })}
              onToggleCurrentSet={toggleCurrentSet}
              onInspect={inspect}
              onGoCatalog={() => handleSelectTab("catalog")}
            />
          </div>
        </div>

        {/* タブ2：図鑑・比較 */}
        <div hidden={activeTab !== "catalog"}>
          <RubberCatalog onInspect={inspectCatalog} />
        </div>

        {/* タブ3：お気に入り */}
        <div hidden={activeTab !== "favorites"}>
          <FavoritesSection
            sets={favorites.sets}
            rubberList={favoriteRubbers}
            onRestore={restoreSet}
            onRemoveSet={favorites.removeSet}
            onRemoveRubber={favorites.toggleRubber}
            onInspect={inspectFavorite}
          />
        </div>

        {/* タブ4：選び方ガイド */}
        <div hidden={activeTab !== "guide"}>
          <LearnSection />
          <ChinaGuideSection
            onInspect={inspectCatalog}
            onGoDiagnose={() => handleSelectTab("diagnose")}
          />
        </div>
      </main>
      <SiteFooter />
      {detail && (
        <RubberDetailModal
          rubber={detail.rubber}
          context={detail.context}
          isFavorite={favorites.rubberIds.includes(detail.rubber.id)}
          onToggleFavorite={() => favorites.toggleRubber(detail.rubber.id)}
          onClose={() => setDetail(null)}
        />
      )}
    </div>
  );
}
