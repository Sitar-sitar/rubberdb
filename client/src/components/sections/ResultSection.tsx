import type { Dispatch } from "react";
import type { DiagnosisAction, DiagnosisState } from "@/utils/diagnosisState";
import type { DisplayedSet } from "@/utils/favorites";
import type { OppositeSideSuggestion, SetSuggestion } from "@/utils/recommend";
import { ChevronRight, CircleHelp, Heart } from "lucide-react";
import { useMemo } from "react";
import { type Rubber } from "@/lib/rubberData";
import DiscontinuedNotice from "@/components/DiscontinuedNotice";
import MiniMeter from "@/components/MiniMeter";
import { brandTint } from "@/lib/brands";
import { type Side } from "@/types/favorites";
import { type DetailContext } from "@/types/detail";
import { sideHeading, verifiedLabel } from "@/utils/format";
import {
  calcSetPrice,
  formatPriceLabel,
  setPriceHeadline,
  setPriceNote,
} from "@/utils/price";
import {
  buildComparisonPanels,
  buildResultSummary,
  handGuidance,
  sideLabel,
} from "@/utils/resultView";
import { sideScore } from "@/utils/recommend";
import { roleLabel } from "@/utils/roles";

export default function ResultSection({
  diagnosis,
  dispatch,
  suggestion,
  displayedSet,
  currentSetSaved,
  isSwapped,
  onSwapSide,
  onClearSwap,
  onToggleCurrentSet,
  onInspect,
  onGoCatalog,
}: {
  diagnosis: DiagnosisState;
  dispatch: Dispatch<DiagnosisAction>;
  suggestion: SetSuggestion | OppositeSideSuggestion;
  displayedSet: DisplayedSet | null;
  currentSetSaved: boolean;
  isSwapped: boolean;
  onSwapSide: (side: Side, rubberId: string) => void;
  onClearSwap: () => void;
  onToggleCurrentSet: () => void;
  onInspect: (rubber: Rubber, context: DetailContext) => void;
  onGoCatalog: () => void;
}) {
  const { handedness, foreRole, backRole, level, mode, showAlternatives } =
    diagnosis;
  const handText = handGuidance(handedness);
  const fixedSide: Side = mode === "fixedBack" ? "back" : "fore";
  const oppositeSideLabel = sideLabel(fixedSide === "fore" ? "back" : "fore");
  const fore = displayedSet?.fore ?? null;
  const back = displayedSet?.back ?? null;
  const comparisonPanels = buildComparisonPanels(
    suggestion,
    displayedSet?.pinned === true
  );
  const hasComparisons = comparisonPanels.some(
    panel => panel.alternatives.length > 0
  );
  const resultSummary = buildResultSummary({
    suggestion,
    mode,
    fixedSide,
    pinned: displayedSet?.pinned ? displayedSet : null,
  });
  const setPrice = useMemo(
    () => (fore && back ? calcSetPrice([fore, back]) : null),
    [back, fore]
  );

  return (
    <section
      id="result"
      aria-label="おすすめ結果"
      className="min-w-0 scroll-mt-20 space-y-4"
    >
      <p
        role="status"
        aria-label="診断結果"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {resultSummary}
      </p>

      {fore && back && setPrice ? (
        <>
          {/* ネイビーのサマリーヘッダー */}
          <div className="rounded-2xl bg-[#082a59] p-5 text-white shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#c7fa42] px-2.5 py-0.5 text-xs font-black text-[#082a59]">
                    おすすめの2枚
                  </span>
                  {isSwapped && (
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold text-white">
                      候補入替中{" "}
                      <button
                        type="button"
                        onClick={onClearSwap}
                        className="ml-1 underline"
                      >
                        元に戻す
                      </button>
                    </span>
                  )}
                </div>
                <h2 className="mt-2.5 text-xl font-black tracking-tight sm:text-2xl">
                  フォア「{roleLabel("fore", foreRole)}」× バック「
                  {roleLabel("back", backRole)}」
                </h2>
                <p className="mt-1.5 text-xs leading-6 text-[#d6e6f7]">
                  {handText}
                </p>
                {mode !== "both" && (
                  <p className="mt-1.5 text-xs leading-5 text-[#c7d9ec]">
                    反対面の役割・経験・予算から選んでいます。ラケットや厚さまで含めた相性を判定するものではありません
                  </p>
                )}
                {"fixedRubber" in suggestion && (
                  <FixedRubberNotice info={suggestion} />
                )}
              </div>

              <div className="min-w-[180px] rounded-xl border border-white/15 bg-white/10 p-3.5 text-right">
                <p className="text-xs font-bold text-[#d6e6f7]">
                  2枚の合計（参考）
                </p>
                <p className="font-display mt-1 text-3xl font-black tabular-nums text-[#c7fa42]">
                  {setPriceHeadline(setPrice)}
                </p>
                <p className="mt-0.5 text-xs text-[#d6e6f7]">
                  {setPriceNote(setPrice)}
                </p>
                {mode !== "both" &&
                  suggestion.status === "ready" &&
                  "recommendedSide" in suggestion && (
                    <p className="mt-2 border-t border-white/15 pt-2 text-xs font-bold text-white">
                      今回購入する{oppositeSideLabel}の参考価格：
                      {suggestion[suggestion.recommendedSide].price === null
                        ? "価格未確認"
                        : formatPriceLabel(
                            suggestion[suggestion.recommendedSide].price
                          )}
                    </p>
                  )}
              </div>
            </div>

            {displayedSet?.pinned && (
              <p className="mt-4 rounded-xl border-l-4 border-[#c7fa42] bg-white/10 px-3.5 py-2.5 text-xs font-bold leading-5 text-white">
                保存した組み合わせを表示しています。診断方法は両面おすすめに戻ります。{" "}
                <button
                  onClick={() => dispatch({ type: "clearPinned" })}
                  className="text-[#c7fa42] underline underline-offset-4"
                  type="button"
                >
                  現在の提案を見る
                </button>
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-3.5">
              <div
                role="group"
                aria-label="利き手"
                className="flex items-center gap-1.5"
              >
                <span className="text-xs font-bold text-[#d6e6f7]">
                  利き手：
                </span>
                <button
                  type="button"
                  aria-pressed={handedness === "right"}
                  onClick={() =>
                    dispatch({ type: "setHandedness", handedness: "right" })
                  }
                  className={`min-h-11 rounded-lg px-3 text-xs font-black transition ${
                    handedness === "right"
                      ? "bg-white text-[#082a59]"
                      : "bg-white/10 text-[#e2edf7] hover:bg-white/20"
                  }`}
                >
                  右利き
                </button>
                <button
                  type="button"
                  aria-pressed={handedness === "left"}
                  onClick={() =>
                    dispatch({ type: "setHandedness", handedness: "left" })
                  }
                  className={`min-h-11 rounded-lg px-3 text-xs font-black transition ${
                    handedness === "left"
                      ? "bg-white text-[#082a59]"
                      : "bg-white/10 text-[#e2edf7] hover:bg-white/20"
                  }`}
                >
                  左利き
                </button>
              </div>

              <div className="text-right">
                <button
                  onClick={onToggleCurrentSet}
                  aria-pressed={currentSetSaved}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-xs font-black transition ${
                    currentSetSaved
                      ? "bg-white text-[#082a59]"
                      : "bg-[#c7fa42] text-[#082a59] hover:bg-[#b9ed32]"
                  }`}
                  type="button"
                >
                  <Heart
                    size={14}
                    fill={currentSetSaved ? "currentColor" : "none"}
                    aria-hidden="true"
                  />
                  {currentSetSaved ? "保存済みのセット" : "このセットを保存"}
                </button>
                {mode !== "both" && (
                  <p className="mt-1.5 text-[11px] text-[#c7d9ec]">
                    2枚の組み合わせと条件を保存します。片面指定の設定は保存されません
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 白基調・高コントラストのフォア／バック 2枚カード */}
          <div className="grid gap-4 md:grid-cols-2">
            <SetCard
              side="fore"
              source={
                displayedSet?.pinned
                  ? "保存したラバー"
                  : mode === "fixedFore"
                    ? "あなたが指定"
                    : "おすすめ"
              }
              role={roleLabel("fore", foreRole)}
              rubber={fore}
              reason={
                displayedSet?.pinned
                  ? "保存した組み合わせのフォアです。"
                  : mode === "fixedFore"
                    ? "この面は指定したラバーです"
                    : foreRole === "spin"
                      ? "回転と弧線を使って、自分から先に攻めるための一枚。"
                      : foreRole === "counter"
                        ? "早い打点で相手の球を押し返し、得点につなげる一枚。"
                        : "ミスを減らし、ラリーの起点をつくる一枚。"
              }
              onInspect={() =>
                onInspect(fore, {
                  kind: "side",
                  side: "fore",
                  role: roleLabel("fore", foreRole),
                })
              }
            />
            <SetCard
              side="back"
              source={
                displayedSet?.pinned
                  ? "保存したラバー"
                  : mode === "fixedBack"
                    ? "あなたが指定"
                    : "おすすめ"
              }
              role={roleLabel("back", backRole)}
              rubber={back}
              reason={
                displayedSet?.pinned
                  ? "保存した組み合わせのバックです。"
                  : mode === "fixedBack"
                    ? "この面は指定したラバーです"
                    : backRole === "control"
                      ? "ブロックと台上を安定させ、次のフォアにつなぐ一枚。"
                      : backRole === "counter"
                        ? "バックでも早く打ち返し、相手を待たせない一枚。"
                        : "バックでも回転をかけ、両ハンドでラリーを組み立てる一枚。"
              }
              onInspect={() =>
                onInspect(back, {
                  kind: "side",
                  side: "back",
                  role: roleLabel("back", backRole),
                })
              }
            />
          </div>

          {/* 2枚の役割バランス比較バー */}
          <div className="rounded-2xl border border-[#d7e0e7] bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-[#082a59]">
                2枚の役割バランス比較
              </h3>
              <div className="flex items-center gap-3 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-[#be123c]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#e11d48]" />
                  フォア
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#0f172a]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0f172a]" />
                  バック
                </span>
              </div>
            </div>
            <div className="space-y-3">
              {(
                [
                  ["スピード", fore.speed, back.speed],
                  ["スピン", fore.spin, back.spin],
                  ["コントロール", fore.control, back.control],
                ] as const
              ).map(([label, fv, bv]) => (
                <div key={label}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-bold text-[#4a5d73]">{label}</span>
                    <span className="tabular-nums text-[#52677a]">
                      フォア <strong className="text-[#be123c]">{fv}</strong> /
                      バック <strong className="text-[#0f172a]">{bv}</strong>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2" aria-hidden="true">
                    <div className="h-2.5 overflow-hidden rounded-full bg-[#e8eff5]">
                      <div
                        className="h-full rounded-full bg-[#e11d48]"
                        style={{ width: `${fv * 20}%` }}
                      />
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-[#e8eff5]">
                      <div
                        className="h-full rounded-full bg-[#0f172a]"
                        style={{ width: `${bv * 20}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {comparisonPanels.map(panel => (
            <TieNotice
              key={panel.side}
              side={panel.side === "fore" ? "フォア" : "バック"}
              count={panel.tieCount}
            />
          ))}
          {comparisonPanels.length > 0 && !hasComparisons && (
            <p className="text-xs text-[#52677a]">ほかの候補はありません</p>
          )}
          {hasComparisons && (
            <div>
              <button
                onClick={() => dispatch({ type: "toggleAlternatives" })}
                aria-expanded={showAlternatives}
                aria-controls="set-alternatives"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#082a59] bg-white px-5 py-2.5 text-xs font-black text-[#082a59] transition hover:bg-[#082a59] hover:text-white"
                type="button"
              >
                {showAlternatives
                  ? "ほかの組み合わせを閉じる"
                  : "ほかの候補も比べる（入れ替えて試す）"}
                <ChevronRight
                  className={showAlternatives ? "rotate-90" : ""}
                  size={15}
                  aria-hidden="true"
                />
              </button>
              <div
                id="set-alternatives"
                hidden={!showAlternatives}
                className={
                  showAlternatives
                    ? `mt-3 grid gap-4 ${mode === "both" ? "md:grid-cols-2" : ""}`
                    : undefined
                }
              >
                {comparisonPanels.map(panel => {
                  const role = panel.side === "fore" ? foreRole : backRole;
                  const activeId = panel.side === "fore" ? fore.id : back.id;
                  return (
                    <AlternativeList
                      key={panel.side}
                      title={
                        panel.side === "fore" ? "フォアの候補" : "バックの候補"
                      }
                      list={panel.alternatives}
                      activeId={activeId}
                      sameScoreIds={
                        new Set(
                          panel.alternatives
                            .filter(
                              rubber =>
                                sideScore(rubber, role, level) ===
                                sideScore(panel.selected, role, level)
                            )
                            .map(rubber => rubber.id)
                        )
                      }
                      side={panel.side}
                      role={roleLabel(panel.side, role)}
                      onSwap={rubber => onSwapSide(panel.side, rubber.id)}
                      onInspect={rubber =>
                        onInspect(rubber, {
                          kind: "side",
                          side: panel.side,
                          role: roleLabel(panel.side, role),
                        })
                      }
                    />
                  );
                })}
              </div>
            </div>
          )}

          <p className="flex items-start gap-2 text-xs leading-5 text-[#52677a]">
            <CircleHelp className="mt-0.5 shrink-0" size={15} />
            提案は公式価格・種別と、サイト内の性能傾向を使った選択支援です。点数はサイト内の目安で、公式の性能順位ではありません。厚さやラケットとの相性によって打球感は変わります。
          </p>
        </>
      ) : (
        <div className="rounded-2xl border border-[#cbd8e1] bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-[#082a59]">{resultSummary}</h2>
          {mode === "both" ? (
            <p className="mt-3 text-sm text-[#4a5d73]">
              該当する製品は{" "}
              {suggestion.status === "insufficient"
                ? suggestion.candidateCount
                : 0}{" "}
              件です。予算を選び直すか、カタログで製品を確認してください。
            </p>
          ) : (
            <>
              {"fixedRubber" in suggestion && (
                <div className="mt-4 space-y-3">
                  <SetCard
                    side={fixedSide}
                    source="あなたが指定"
                    role={roleLabel(
                      fixedSide,
                      fixedSide === "fore" ? foreRole : backRole
                    )}
                    rubber={suggestion.fixedRubber}
                    reason="この面は指定したラバーです"
                    onInspect={() =>
                      onInspect(suggestion.fixedRubber, {
                        kind: "side",
                        side: fixedSide,
                        role: roleLabel(
                          fixedSide,
                          fixedSide === "fore" ? foreRole : backRole
                        ),
                      })
                    }
                  />
                  <FixedRubberNotice info={suggestion} dark={false} />
                  <p className="text-sm text-[#4a5d73]">
                    おすすめ候補0件。予算を変更するか、指定品を選び直してください。
                  </p>
                </div>
              )}
              <a
                href="#fixed-rubber-select"
                className="mt-4 inline-block text-sm font-bold text-[#1768db] underline"
              >
                指定品を選び直す
              </a>
            </>
          )}
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-bold text-[#1768db] underline">
            <a href="#diagnose">予算を選び直す</a>
            <a
              href="#catalog"
              onClick={event => {
                event.preventDefault();
                onGoCatalog();
              }}
            >
              カタログを見る
            </a>
          </div>
        </div>
      )}
    </section>
  );
}

function SetCard({
  side,
  source,
  role,
  rubber,
  reason,
  onInspect,
}: {
  side: Side;
  source: string;
  role: string;
  rubber: Rubber;
  reason: string;
  onInspect: () => void;
}) {
  const isFore = side === "fore";
  return (
    <article
      aria-label={isFore ? "フォアのラバー" : "バックのラバー"}
      className={`flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-[#d7e0e7] border-t-4 bg-white p-5 shadow-sm ${
        isFore ? "border-t-[#e11d48]" : "border-t-[#0f172a]"
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className={`rounded-md px-2 py-0.5 text-xs font-black text-white ${
                isFore ? "bg-[#e11d48]" : "bg-[#0f172a]"
              }`}
            >
              {sideHeading(side)}
            </span>
            <span className="rounded-md bg-[#edf2f7] px-2 py-0.5 text-xs font-bold text-[#082a59]">
              {source}
            </span>
          </div>
          <span className="text-xs font-bold text-[#4a5d73]">{role}</span>
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <div className="min-w-0">
            <span
              className={`inline-block rounded px-2 py-0.5 text-[11px] font-black ${brandTint[rubber.brand]}`}
            >
              {rubber.brand}
            </span>
            <h3 className="mt-1.5 break-words text-xl font-black tracking-tight text-[#082a59]">
              {rubber.name}
            </h3>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-base font-black tabular-nums text-[#082a59]">
              {formatPriceLabel(rubber.price)}
            </p>
            <p className="text-xs text-[#52677a]">
              {rubber.type}・硬度 {rubber.hardness}
            </p>
          </div>
        </div>

        <DiscontinuedNotice rubber={rubber} />
        <p className="mt-2.5 rounded-xl bg-[#f4f7fa] p-3 text-xs leading-5 text-[#4a5d73]">
          {reason}
        </p>

        <div className="mt-4 space-y-2.5">
          <MiniMeter
            value={rubber.speed}
            label="スピード"
            barColor="bg-[#0284c7]"
          />
          <MiniMeter
            value={rubber.spin}
            label="スピン"
            barColor="bg-[#e11d48]"
          />
          <MiniMeter
            value={rubber.control}
            label="コントロール"
            barColor="bg-[#059669]"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#e6edf3] pt-3 text-xs">
        <span className="text-[#52677a]">
          公式確認 {verifiedLabel(rubber.verifiedAt)}
        </span>
        <button
          onClick={onInspect}
          className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-[#cbd7e0] px-3.5 font-black text-[#082a59] transition hover:bg-[#f4f7fa]"
          type="button"
        >
          詳細を見る <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

function FixedRubberNotice({
  info,
  dark = true,
}: {
  info: {
    fixedDiscontinued: boolean;
    fixedPriceUnknown: boolean;
    fixedOverBudget: boolean;
  };
  dark?: boolean;
}) {
  if (
    !info.fixedDiscontinued &&
    !info.fixedPriceUnknown &&
    !info.fixedOverBudget
  ) {
    return null;
  }
  return (
    <div
      className={`mt-2.5 space-y-1 text-xs leading-5 ${
        dark ? "text-[#ffe7a3]" : "text-[#586d82]"
      }`}
    >
      {info.fixedDiscontinued && (
        <p>
          指定品は廃番です。手持ちの使用を想定しています。購入する場合は在庫を確認してください
        </p>
      )}
      {info.fixedPriceUnknown && <p>指定品の価格は未確認です</p>}
      {info.fixedOverBudget && (
        <p>
          指定品は選択予算を超えています。予算はおすすめする面だけに適用しています
        </p>
      )}
    </div>
  );
}

function AlternativeList({
  title,
  list,
  activeId,
  sameScoreIds,
  side,
  role,
  onSwap,
  onInspect,
}: {
  title: string;
  list: Rubber[];
  activeId: string;
  sameScoreIds: ReadonlySet<string>;
  side: Side;
  role: string;
  onSwap: (rubber: Rubber) => void;
  onInspect: (rubber: Rubber) => void;
}) {
  return (
    <div className="rounded-2xl border border-[#d7e0e7] bg-white p-4 shadow-sm">
      <p className="text-[11px] font-black text-[#1768db]">
        {sideHeading(side)}
      </p>
      <h3 className="mt-0.5 text-base font-black text-[#082a59]">{title}</h3>
      <div className="mt-3 divide-y divide-[#e6edf3]">
        {list.map(rubber => {
          const swapped = rubber.id === activeId;
          return (
            <div
              className="flex items-center justify-between gap-2 py-2.5"
              key={rubber.id}
            >
              <div className="min-w-0">
                <span
                  className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-black ${brandTint[rubber.brand]}`}
                >
                  {rubber.brand}
                </span>
                <p className="mt-1 truncate text-sm font-black text-[#082a59]">
                  {rubber.name}
                </p>
                <p className="text-xs text-[#52677a]">
                  {sameScoreIds.has(rubber.id) ? "同じ評価の候補" : "次の候補"}{" "}
                  ・ {formatPriceLabel(rubber.price)} / {rubber.hardness}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  onClick={() => onSwap(rubber)}
                  aria-pressed={swapped}
                  className={`min-h-11 rounded-lg border px-2.5 text-xs font-bold transition ${
                    swapped
                      ? "border-[#1768db] bg-[#edf4ff] text-[#1768db]"
                      : "border-[#cbd7e0] bg-[#f8fafc] text-[#082a59] hover:border-[#082a59]"
                  }`}
                  type="button"
                >
                  {swapped ? "試用中" : "入替"}
                </button>
                <button
                  onClick={() => onInspect(rubber)}
                  className="min-h-11 px-2 text-xs font-black text-[#0c477b] underline underline-offset-4"
                  type="button"
                >
                  詳細
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <p className="sr-only">{role}</p>
    </div>
  );
}

function TieNotice({ side, count }: { side: string; count: number }) {
  return count > 1 ? (
    <p className="text-xs leading-5 text-[#365c82]">
      {side}：同じ評価の候補が他に{count - 1}
      件あります。表示中の製品はその中の一例です。
    </p>
  ) : null;
}
