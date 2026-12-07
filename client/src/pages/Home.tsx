/**
 * 卓球ラバー図鑑 / Court Tempo — Two-Sided Set Finder
 * Design reminder: 初心者〜中級者が、利き手と両面の役割を短く選ぶだけで「2枚でどう戦うか」を理解できる。根拠は公式確認済みの測定シートとして読みやすく示す。
 */
import { useMemo, useState } from "react";
import ChinaGuideSection from "@/components/sections/ChinaGuideSection";
import DiagnosisSection from "@/components/sections/DiagnosisSection";
import FavoritesSection from "@/components/sections/FavoritesSection";
import HeroSection from "@/components/sections/HeroSection";
import LearnSection from "@/components/sections/LearnSection";
import ResultSection from "@/components/sections/ResultSection";
import SiteFooter from "@/components/sections/SiteFooter";
import SiteHeader from "@/components/sections/SiteHeader";
import RubberCatalog from "@/components/RubberCatalog";
import RubberDetailModal from "@/components/RubberDetailModal";
import { useDiagnosis } from "@/hooks/useDiagnosis";
import { useFavorites } from "@/hooks/useFavorites";
import { rubbers, type Rubber } from "@/lib/rubberData";
import type { DetailContext } from "@/types/detail";
import type { SavedSet } from "@/types/favorites";
import { resolveDisplayedSet } from "@/utils/favorites";
import { suggestOppositeSide, suggestSet } from "@/utils/recommend";
import { buildSetId } from "@/utils/resultView";
import { scrollToId } from "@/utils/scroll";

const catalogIds = new Set(rubbers.map(rubber => rubber.id));

/** ページ全体のレイアウトと、診断・お気に入り・詳細モーダルの状態の接続だけを担う。 */
export default function Home() {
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
  const [detail, setDetail] = useState<{
    rubber: Rubber;
    context: DetailContext;
  } | null>(null);
  const favorites = useFavorites(catalogIds);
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
  const displayedSet = useMemo(
    () =>
      resolveDisplayedSet(
        suggestion.status === "ready" ? suggestion : null,
        pinnedSet,
        rubbers
      ),
    [pinnedSet, suggestion]
  );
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
    window.setTimeout(() => scrollToId("result"), 0);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f8faf8] text-[#102c4b] selection:bg-[#c7fa42]">
      <SiteHeader
        favoriteCount={favorites.rubberIds.length + favorites.sets.length}
      />
      <main>
        <HeroSection />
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
          onToggleCurrentSet={toggleCurrentSet}
          onInspect={inspect}
        />
        <RubberCatalog onInspect={inspectCatalog} />
        <FavoritesSection
          sets={favorites.sets}
          rubberList={favoriteRubbers}
          onRestore={restoreSet}
          onRemoveSet={favorites.removeSet}
          onRemoveRubber={favorites.toggleRubber}
          onInspect={inspectFavorite}
        />
        <LearnSection />
        <ChinaGuideSection onInspect={inspectCatalog} />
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
