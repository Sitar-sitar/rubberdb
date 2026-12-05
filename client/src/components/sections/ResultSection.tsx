import type { Dispatch } from "react";
import type { DiagnosisAction, DiagnosisState } from "@/utils/diagnosisState";
import type { DisplayedSet } from "@/utils/favorites";
import type { OppositeSideSuggestion, SetSuggestion } from "@/utils/recommend";
import { ChevronRight, CircleHelp, Heart, Sparkles } from "lucide-react";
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
  sideLabel,
  handGuidance,
} from "@/utils/resultView";
import { sideScore } from "@/utils/recommend";
import { roleLabel } from "@/utils/roles";

export default function ResultSection({
  diagnosis,
  dispatch,
  suggestion,
  displayedSet,
  currentSetSaved,
  onToggleCurrentSet,
  onInspect,
}: {
  diagnosis: DiagnosisState;
  dispatch: Dispatch<DiagnosisAction>;
  suggestion: SetSuggestion | OppositeSideSuggestion;
  displayedSet: DisplayedSet | null;
  currentSetSaved: boolean;
  onToggleCurrentSet: () => void;
  onInspect: (rubber: Rubber, context: DetailContext) => void;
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
      className="relative overflow-hidden bg-[#edf4fa] px-5 py-20 [background-image:linear-gradient(rgba(8,42,89,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(8,42,89,.06)_1px,transparent_1px)] [background-size:30px_30px]"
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
        <div className="relative mx-auto max-w-[1240px]">
          <div className="grid gap-8 md:grid-cols-[1fr_290px] md:items-end">
            <div>
              <p className="font-mono text-[10px] font-black tracking-[.14em] text-[#1768db]">
                STEP 04 / YOUR TWO-SIDED SET
              </p>
              <h2 className="mt-4 text-4xl font-black tracking-[-.055em] md:text-5xl">
                あなたの役割分担は、
                <br />
                この2枚から。
              </h2>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-[#586d82]">
                フォアは{" "}
                <strong className="text-[#082a59]">
                  {roleLabel("fore", foreRole)}
                </strong>
                、バックは{" "}
                <strong className="text-[#082a59]">
                  {roleLabel("back", backRole)}
                </strong>{" "}
                {mode === "both" && !displayedSet?.pinned
                  ? "を優先した組み合わせです。"
                  : "を役割として選択しています。"}
                {handText}
              </p>
              {mode !== "both" && (
                <p className="mt-3 text-xs leading-6 text-[#586d82]">
                  反対面の役割・経験・予算から選んでいます。ラケットや厚さまで含めた相性を判定するものではありません
                </p>
              )}
              {"fixedRubber" in suggestion && (
                <FixedRubberNotice info={suggestion} />
              )}
              {displayedSet?.pinned && (
                <p className="mt-4 max-w-2xl border-l-4 border-[#1768db] bg-white px-4 py-3 text-xs font-bold leading-6 text-[#365c82]">
                  保存した組み合わせを表示しています。診断方法は両面おすすめに戻ります。{" "}
                  <button
                    onClick={() => dispatch({ type: "clearPinned" })}
                    className="text-[#1768db] underline underline-offset-4"
                    type="button"
                  >
                    現在の提案を見る
                  </button>
                </p>
              )}
            </div>
            <div className="border-l-4 border-[#c7fa42] bg-white p-5">
              <p className="font-mono text-[10px] font-black tracking-[.12em] text-[#365c82]">
                SET TOTAL / REFERENCE
              </p>
              <p className="mt-2 font-display text-4xl font-black tracking-[-.05em]">
                {setPriceHeadline(setPrice)}
              </p>
              <p className="mt-1 text-xs font-bold leading-5 text-[#567088]">
                {setPriceNote(setPrice)}
              </p>
              {mode !== "both" &&
                suggestion.status === "ready" &&
                "recommendedSide" in suggestion && (
                  <div className="mt-3 border-t border-[#d7e0e7] pt-3 text-xs leading-5 text-[#567088]">
                    <p>上記は指定品を含む2枚の参考額です。</p>
                    <p className="mt-1 font-bold">
                      今回購入する{oppositeSideLabel}の参考価格：
                      {suggestion[suggestion.recommendedSide].price === null
                        ? "価格未確認"
                        : formatPriceLabel(
                            suggestion[suggestion.recommendedSide].price
                          )}
                    </p>
                  </div>
                )}
              <button
                onClick={onToggleCurrentSet}
                aria-pressed={currentSetSaved}
                className={`mt-4 inline-flex items-center gap-2 px-3 py-2 text-[10px] font-black transition ${currentSetSaved ? "bg-[#082a59] text-white" : "bg-[#c7fa42] text-[#082a59] hover:bg-[#b9ed32]"}`}
                type="button"
              >
                <Heart
                  size={13}
                  fill={currentSetSaved ? "currentColor" : "none"}
                />{" "}
                {currentSetSaved ? "保存済みのセット" : "このセットを保存"}
              </button>
              {mode !== "both" && (
                <p className="mt-2 text-[10px] leading-5 text-[#567088]">
                  2枚の組み合わせと条件を保存します。片面指定の設定は保存されません
                </p>
              )}
            </div>
          </div>
          <div className="mt-9 overflow-hidden border border-[#082a59] bg-[#082a59] text-white">
            <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
              <div>
                <p className="font-mono text-[10px] font-black tracking-[.13em] text-[#c7fa42]">
                  SET MAP /{" "}
                  {handedness === "right" ? "RIGHT-HANDED" : "LEFT-HANDED"}
                </p>
                <p className="mt-1 text-sm font-black">
                  役割の違う2枚を、同じラケットに。
                </p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-full border border-[#c7fa42] text-[#c7fa42]">
                <Sparkles size={16} />
              </span>
            </div>
            <div className="grid lg:grid-cols-[1fr_64px_1fr]">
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
              <div className="relative z-10 grid place-items-center">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#c7fa42] text-lg text-[#082a59]">
                  +
                </span>
              </div>
              <div className="border-t border-white/15 lg:border-l lg:border-t-0">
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
            </div>
          </div>
          <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-[#607389]">
            <CircleHelp className="mt-0.5 shrink-0" size={15} />{" "}
            提案は公式価格・種別と、サイト内の性能傾向を使った選択支援です。点数はサイト内の目安で、公式の性能順位ではありません。厚さやラケットとの相性によって打球感は変わります。
          </p>
          {comparisonPanels.map(panel => (
            <TieNotice
              key={panel.side}
              side={panel.side === "fore" ? "フォア" : "バック"}
              count={panel.tieCount}
            />
          ))}
          {comparisonPanels.length > 0 && !hasComparisons && (
            <p className="mt-4 text-xs text-[#607389]">
              ほかの候補はありません
            </p>
          )}
          {hasComparisons && (
            <>
              <div className="mt-8 text-center">
                <button
                  onClick={() => dispatch({ type: "toggleAlternatives" })}
                  aria-expanded={showAlternatives}
                  aria-controls="set-alternatives"
                  className="inline-flex items-center gap-2 border border-[#082a59] bg-white px-5 py-3 text-xs font-black text-[#082a59] transition hover:bg-[#082a59] hover:text-white"
                  type="button"
                >
                  {showAlternatives
                    ? "ほかの組み合わせを閉じる"
                    : "ほかの候補も比べる"}{" "}
                  <ChevronRight
                    className={showAlternatives ? "rotate-90" : ""}
                    size={15}
                  />
                </button>
              </div>
              <div
                id="set-alternatives"
                hidden={!showAlternatives}
                className={
                  showAlternatives
                    ? `mt-5 grid gap-4 ${mode === "both" ? "md:grid-cols-2" : ""}`
                    : undefined
                }
              >
                {comparisonPanels.map(panel => {
                  const role = panel.side === "fore" ? foreRole : backRole;
                  return (
                    <AlternativeList
                      key={panel.side}
                      title={
                        panel.side === "fore" ? "フォアの候補" : "バックの候補"
                      }
                      list={panel.alternatives}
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
            </>
          )}
        </div>
      ) : (
        <div className="relative mx-auto max-w-[1240px] border border-[#cbd8e1] bg-white p-6">
          <h2 className="text-2xl font-black">{resultSummary}</h2>
          {mode === "both" ? (
            <p className="mt-3">
              該当する製品は{" "}
              {suggestion.status === "insufficient"
                ? suggestion.candidateCount
                : 0}{" "}
              件です。予算を選び直すか、カタログで製品を確認してください。
            </p>
          ) : (
            <>
              {"fixedRubber" in suggestion && (
                <div className="mt-4">
                  <div className="bg-[#082a59] text-white">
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
                  </div>
                  <FixedRubberNotice info={suggestion} />
                  <p className="mt-3 text-sm">
                    おすすめ候補0件。予算を変更するか、指定品を選び直してください。
                  </p>
                </div>
              )}
              <a
                href="#fixed-rubber-select"
                className="mt-4 inline-block text-[#0c477b] underline"
              >
                指定品を選び直す
              </a>
            </>
          )}
          <div className="mt-4 flex flex-wrap gap-4 text-[#0c477b] underline">
            <a href="#diagnose">予算を選び直す</a>
            <a href="#catalog">カタログを見る</a>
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
  return (
    <article
      aria-label={side === "fore" ? "フォアのラバー" : "バックのラバー"}
      className="min-w-0 p-6"
    >
      <p className="font-mono text-[10px] font-black tracking-[.13em] text-[#c7fa42]">
        {sideHeading(side)} / {role}
      </p>
      <p className="mt-2 text-xs font-bold text-[#c7fa42]">{source}</p>
      <span
        className={`mt-4 inline-block px-2 py-1 text-[9px] font-black tracking-[.08em] ${brandTint[rubber.brand]}`}
      >
        {rubber.brand}
      </span>
      <h3 className="mt-3 break-words text-2xl font-black tracking-[-.05em]">
        {rubber.name}
      </h3>
      <DiscontinuedNotice rubber={rubber} />
      <p className="mt-2 text-xs text-[#b8cbe0]">
        {rubber.type} / {rubber.hardness} / 公式確認{" "}
        {verifiedLabel(rubber.verifiedAt)}
      </p>
      <p className="mt-5 min-h-10 text-xs leading-5 text-[#e1ebf5]">{reason}</p>
      <div className="mt-5 grid grid-cols-3 gap-3">
        <MiniMeter value={rubber.speed} label="SPEED" />
        <MiniMeter value={rubber.spin} label="SPIN" />
        <MiniMeter value={rubber.control} label="EASY" />
      </div>
      <div className="mt-6 border-l-2 border-[#c7fa42] pl-3">
        <p className="font-mono text-[9px] font-black tracking-[.1em] text-[#c7d6e5]">
          OFFICIAL DATA
        </p>
        <div className="mt-2 flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-black text-[#c7fa42]">
              {formatPriceLabel(rubber.price)}
            </p>
            <p className="mt-1 text-xs font-bold text-white">
              {rubber.hardness} / {rubber.type}
            </p>
          </div>
          <button
            onClick={onInspect}
            className="text-[10px] font-black text-white underline decoration-[#c7fa42] underline-offset-4"
            type="button"
          >
            詳細を見る <ChevronRight className="inline" size={12} />
          </button>
        </div>
      </div>
    </article>
  );
}

function FixedRubberNotice({
  info,
}: {
  info: {
    fixedDiscontinued: boolean;
    fixedPriceUnknown: boolean;
    fixedOverBudget: boolean;
  };
}) {
  return (
    <div className="mt-3 space-y-1 text-xs leading-6 text-[#586d82]">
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
  sameScoreIds,
  side,
  role,
  onInspect,
}: {
  title: string;
  list: Rubber[];
  sameScoreIds: ReadonlySet<string>;
  side: Side;
  role: string;
  onInspect: (rubber: Rubber) => void;
}) {
  return (
    <div className="border border-[#d6e0e7] bg-white p-5">
      <p className="font-mono text-[10px] font-black tracking-[.12em] text-[#1768db]">
        {sideHeading(side)}
      </p>
      <h3 className="mt-2 text-lg font-black">{title}</h3>
      <div className="mt-4 divide-y divide-[#e2e8ed]">
        {list.map(rubber => (
          <div
            className="flex items-center justify-between gap-3 py-3"
            key={rubber.id}
          >
            <div>
              <p
                className={`inline-block px-1.5 py-0.5 text-[9px] font-black ${brandTint[rubber.brand]}`}
              >
                {rubber.brand}
              </p>
              <p className="mt-1 text-sm font-black">{rubber.name}</p>
              <p className="mt-1 text-[10px] text-[#68788a]">
                {sameScoreIds.has(rubber.id) ? "同じ評価の候補" : "次の候補"}
              </p>
              <p className="mt-1 text-[10px] text-[#68788a]">
                {formatPriceLabel(rubber.price)} / {rubber.hardness}
              </p>
            </div>
            <button
              onClick={() => onInspect(rubber)}
              className="text-[10px] font-black text-[#0c477b] underline underline-offset-4"
              type="button"
            >
              詳細
            </button>
          </div>
        ))}
      </div>
      <p className="sr-only">{role}</p>
    </div>
  );
}

function TieNotice({ side, count }: { side: string; count: number }) {
  return count > 1 ? (
    <p className="mt-3 text-xs leading-5 text-[#365c82]">
      {side}：同じ評価の候補が他に{count - 1}
      件あります。表示中の製品はその中の一例です。
    </p>
  ) : null;
}
