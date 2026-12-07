import type { Dispatch } from "react";
import type { DiagnosisAction, DiagnosisState } from "@/utils/diagnosisState";
import { ArrowDown, Hand, RotateCcw } from "lucide-react";
import { useId, useMemo } from "react";
import { type Rubber, rubbers } from "@/lib/rubberData";
import { type Role, type Side } from "@/types/favorites";
import { type DetailContext } from "@/types/detail";
import { compareRubbers } from "@/utils/sort";
import { sideLabel } from "@/utils/resultView";
import {
  type RoleOption,
  backOptions,
  foreOptions,
  roleLabel,
} from "@/utils/roles";

export default function DiagnosisSection({
  diagnosis,
  dispatch,
  onInspect,
}: {
  diagnosis: DiagnosisState;
  dispatch: Dispatch<DiagnosisAction>;
  onInspect: (rubber: Rubber, context: DetailContext) => void;
}) {
  const {
    handedness,
    foreRole,
    backRole,
    level,
    budget,
    mode,
    fixedRubberId,
    fixedQuery,
  } = diagnosis;
  const fixedSide: Side = mode === "fixedBack" ? "back" : "fore";
  const fixedSideLabel = sideLabel(fixedSide);
  const fixedRubber = rubbers.find(rubber => rubber.id === fixedRubberId);
  const fixedMatches = useMemo(() => {
    const query = fixedQuery.trim().toLowerCase();
    return rubbers
      .filter(rubber =>
        `${rubber.brand} ${rubber.name}`.toLowerCase().includes(query)
      )
      .sort(compareRubbers);
  }, [fixedQuery]);
  const fixedOptions =
    fixedRubber && !fixedMatches.some(r => r.id === fixedRubber.id)
      ? [fixedRubber, ...fixedMatches]
      : fixedMatches;
  return (
    <section
      id="diagnose"
      className="relative mx-auto max-w-[1240px] scroll-mt-[68px] overflow-hidden px-5 py-20 [background-image:radial-gradient(rgba(8,42,89,.08)_1px,transparent_1px)] [background-size:18px_18px]"
    >
      <div className="grid gap-7 border-b border-[#d7e0e7] pb-8 md:grid-cols-[1fr_270px] md:items-end">
        <div>
          <p className="text-xs font-black tracking-[.1em] text-[#1768db]">
            かんたん診断
          </p>
          <h2 className="mt-4 text-4xl font-black tracking-[-.055em] md:text-5xl">
            2枚で、どんな卓球を
            <br />
            したいですか？
          </h2>
        </div>
        <p className="text-sm leading-6 text-[#657487]">
          フォアは得点のために、バックは次の一球のために。面ごとに役割を選ぶと、おすすめが決まります。
        </p>
      </div>
      <div className="mt-8 border border-[#d6e0e7] bg-white p-5">
        <ChoiceGroup label="診断方法">
          <ChoiceButton
            active={mode === "both"}
            onClick={() => dispatch({ type: "changeMode", mode: "both" })}
            title="両面をおすすめ"
          />
          <ChoiceButton
            active={mode === "fixedFore"}
            onClick={() => dispatch({ type: "changeMode", mode: "fixedFore" })}
            title="フォアを指定"
          />
          <ChoiceButton
            active={mode === "fixedBack"}
            onClick={() => dispatch({ type: "changeMode", mode: "fixedBack" })}
            title="バックを指定"
          />
        </ChoiceGroup>
        {mode !== "both" && (
          <div className="mt-5 grid min-w-0 gap-4 md:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="fixed-rubber-search"
                className="block text-xs font-bold"
              >
                指定するラバーを検索
              </label>
              <input
                id="fixed-rubber-search"
                type="search"
                value={fixedQuery}
                onChange={event =>
                  dispatch({
                    type: "setFixedQuery",
                    query: event.target.value,
                  })
                }
                placeholder="商品名・ブランド"
                className="mt-2 w-full min-w-0 border border-[#cbd7e0] p-3 text-sm"
              />
              <p
                role="status"
                aria-label="指定ラバーの検索結果"
                aria-live="polite"
                className="mt-2 text-xs text-[#657487]"
              >
                {fixedMatches.length}件が見つかりました
              </p>
              {fixedMatches.length === 0 && (
                <p className="mt-2 text-xs">
                  一致するラバーがありません。{" "}
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: "setFixedQuery", query: "" })
                    }
                    className="underline"
                  >
                    検索条件を消す
                  </button>
                </p>
              )}
            </div>
            <div className="min-w-0">
              <label
                htmlFor="fixed-rubber-select"
                className="block text-xs font-bold"
              >
                {fixedSideLabel}に使うラバー
              </label>
              <select
                id="fixed-rubber-select"
                value={fixedRubberId ?? ""}
                onChange={event =>
                  dispatch({
                    type: "setFixedRubber",
                    rubberId: event.target.value || null,
                  })
                }
                className="mt-2 w-full min-w-0 border border-[#cbd7e0] bg-white p-3 text-sm"
              >
                <option value="">ラバーを選択してください</option>
                {fixedOptions.map(rubber => (
                  <option key={rubber.id} value={rubber.id}>
                    {rubber.brand} / {rubber.name}
                    {rubber.discontinued ? "（廃番）" : ""}
                  </option>
                ))}
              </select>
              {fixedRubber && (
                <div className="mt-3 border-l-4 border-[#c7fa42] bg-[#f3f7fa] p-3 text-sm">
                  <p className="break-words font-bold">
                    指定品：{fixedRubber.brand} / {fixedRubber.name}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onInspect(fixedRubber, {
                        kind: "side",
                        side: fixedSide,
                        role: roleLabel(
                          fixedSide,
                          fixedSide === "fore" ? foreRole : backRole
                        ),
                      })
                    }
                    className="mt-2 text-xs underline"
                  >
                    指定したラバーの詳細を開く
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[.78fr_1.1fr_1.1fr]">
        <QuestionPanel
          step="01"
          title="利き手"
          description="構えの案内に使います。ラバーの性能に左右の差はありません。"
        >
          <div className="mt-5 grid grid-cols-2 gap-2">
            <SelectPill
              active={handedness === "right"}
              onClick={() =>
                dispatch({ type: "setHandedness", handedness: "right" })
              }
              title="右利き"
              icon={<Hand size={17} />}
            />
            <SelectPill
              active={handedness === "left"}
              onClick={() =>
                dispatch({ type: "setHandedness", handedness: "left" })
              }
              title="左利き"
              icon={<Hand size={17} className="-scale-x-100" />}
            />
          </div>
        </QuestionPanel>
        <QuestionPanel
          step="02"
          title="フォアハンド"
          description={
            mode === "fixedFore"
              ? "この面の役割は説明用です。指定した製品は変わりません"
              : "フォアで、どんな球を武器にしたいですか？"
          }
        >
          <RoleGrid
            options={foreOptions}
            value={foreRole}
            onChange={value =>
              dispatch({ type: "setRole", side: "fore", role: value })
            }
          />
        </QuestionPanel>
        <QuestionPanel
          step="03"
          title="バックハンド"
          description={
            mode === "fixedBack"
              ? "この面の役割は説明用です。指定した製品は変わりません"
              : "バックで、何を安定させたいですか？"
          }
        >
          <RoleGrid
            options={backOptions}
            value={backRole}
            onChange={value =>
              dispatch({ type: "setRole", side: "back", role: value })
            }
          />
        </QuestionPanel>
      </div>
      <div className="mt-5 grid gap-4 border-y border-[#d7e0e7] bg-white/70 py-6 md:grid-cols-[1fr_1fr_auto] md:items-center">
        <ChoiceGroup label="卓球の経験">
          <ChoiceButton
            active={level === "beginner"}
            onClick={() => dispatch({ type: "setLevel", level: "beginner" })}
            title="はじめて〜基礎練習中"
          />
          <ChoiceButton
            active={level === "middle"}
            onClick={() => dispatch({ type: "setLevel", level: "middle" })}
            title="試合に少し慣れてきた"
          />
        </ChoiceGroup>
        <ChoiceGroup
          label={mode === "both" ? "片面あたりの予算" : "おすすめする面の予算"}
          note={
            mode === "both"
              ? "予算を指定すると、オープン価格（価格未公表）の製品は候補から除きます。"
              : "指定したラバーには予算制限を適用しません。おすすめする面は、予算指定時に価格未公表の製品を除きます。"
          }
        >
          <ChoiceButton
            active={budget === "easy"}
            onClick={() => dispatch({ type: "setBudget", budget: "easy" })}
            title="6,000円まで"
          />
          <ChoiceButton
            active={budget === "standard"}
            onClick={() => dispatch({ type: "setBudget", budget: "standard" })}
            title="8,000円まで"
          />
          <ChoiceButton
            active={budget === "free"}
            onClick={() => dispatch({ type: "setBudget", budget: "free" })}
            title="こだわらない"
          />
        </ChoiceGroup>
        <button
          onClick={() => dispatch({ type: "reset" })}
          className="inline-flex min-h-11 items-center gap-2 text-xs font-bold text-[#4a5d73] hover:text-[#082a59]"
          type="button"
        >
          <RotateCcw size={14} /> 最初から選ぶ
        </button>
        <a
          href="#result"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#082a59] px-6 text-sm font-black text-white md:col-span-3 md:justify-self-start"
        >
          おすすめ結果を見る <ArrowDown size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

function QuestionPanel({
  step,
  title,
  description,
  children,
}: {
  step: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const labelId = useId();
  return (
    <article
      role="group"
      aria-labelledby={labelId}
      className="border border-[#d6e0e7] bg-white p-5"
    >
      <p className="font-mono text-[10px] font-black tracking-[.12em] text-[#1768db]">
        STEP {step}
      </p>
      <h3 id={labelId} className="mt-3 text-xl font-black tracking-[-.04em]">
        {title}
      </h3>
      <p className="mt-2 min-h-10 text-xs leading-5 text-[#69798a]">
        {description}
      </p>
      {children}
    </article>
  );
}

function SelectPill({
  active,
  onClick,
  title,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex min-h-16 flex-col items-center justify-center gap-1 border text-xs font-black transition ${active ? "border-[#c7fa42] bg-[#c7fa42] text-[#082a59] shadow-[inset_0_-3px_0_#082a59]" : "border-[#d6e0e7] text-[#657487] hover:border-[#082a59]"}`}
      type="button"
    >
      {icon}
      {title}
    </button>
  );
}

function RoleGrid({
  options,
  value,
  onChange,
}: {
  options: RoleOption[];
  value: Role;
  onChange: (value: Role) => void;
}) {
  return (
    <div className="mt-5 grid gap-2">
      {options.map(option => (
        <button
          key={option.id}
          onClick={() => onChange(option.id)}
          aria-pressed={value === option.id}
          className={`border p-3 text-left transition ${value === option.id ? "border-[#c7fa42] bg-[#c7fa42] text-[#082a59] shadow-[inset_4px_0_0_#082a59]" : "border-[#d6e0e7] hover:border-[#082a59]"}`}
          type="button"
        >
          <span className="font-mono text-[9px] font-black text-[#1768db]">
            {option.number}
          </span>
          <strong className="mt-1 block text-sm">{option.label}</strong>
          <small className="mt-1 block text-[10px] opacity-75">
            {option.detail}
          </small>
        </button>
      ))}
    </div>
  );
}

function ChoiceGroup({
  label,
  note,
  children,
}: {
  label: string;
  note?: string;
  children: React.ReactNode;
}) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId}>
      <p
        id={labelId}
        className="mb-3 font-mono text-[10px] font-black tracking-[.11em] text-[#496177]"
      >
        {label}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
      {note && (
        <p className="mt-2 text-[10px] leading-4 text-[#6c7a88]">{note}</p>
      )}
    </div>
  );
}

function ChoiceButton({
  active,
  onClick,
  title,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-11 border px-4 py-2 text-sm font-black transition ${active ? "border-[#c7fa42] bg-[#c7fa42] text-[#082a59] shadow-[inset_0_-3px_0_#082a59]" : "border-[#cbd7e0] bg-white text-[#53687b] hover:border-[#082a59]"}`}
      type="button"
    >
      {title}
    </button>
  );
}
