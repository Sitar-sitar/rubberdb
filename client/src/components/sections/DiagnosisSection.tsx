import type { Dispatch } from "react";
import type { DiagnosisAction, DiagnosisState } from "@/utils/diagnosisState";
import { ArrowDown, RotateCcw } from "lucide-react";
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
  const { foreRole, backRole, level, budget, mode, fixedRubberId, fixedQuery } =
    diagnosis;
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
      aria-label="診断条件"
      className="scroll-mt-20 space-y-4"
    >
      {mode !== "both" && (
        <div className="rounded-2xl border-2 border-[#082a59] bg-white p-4 shadow-sm">
          <p className="text-xs font-black text-[#082a59]">
            {fixedSideLabel}に使うラバーを指定
          </p>
          <div className="mt-3 space-y-3">
            <div>
              <label
                htmlFor="fixed-rubber-search"
                className="block text-xs font-bold text-[#4a5d73]"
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
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[#cbd7e0] bg-[#f8fafc] px-3 text-sm"
              />
              <p
                role="status"
                aria-label="指定ラバーの検索結果"
                aria-live="polite"
                className="mt-1.5 text-xs text-[#52677a]"
              >
                {fixedMatches.length}件が見つかりました
              </p>
              {fixedMatches.length === 0 && (
                <p className="mt-1.5 text-xs">
                  一致するラバーがありません。{" "}
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: "setFixedQuery", query: "" })
                    }
                    className="font-bold text-[#1768db] underline"
                  >
                    検索条件を消す
                  </button>
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="fixed-rubber-select"
                className="block text-xs font-bold text-[#4a5d73]"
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
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[#cbd7e0] bg-white px-3 text-sm font-bold"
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
                <div className="mt-3 rounded-xl border-l-4 border-[#c7fa42] bg-[#f3f7fa] p-3 text-xs">
                  <p className="break-words font-bold text-[#082a59]">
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
                    className="mt-1.5 font-bold text-[#1768db] underline"
                  >
                    指定したラバーの詳細を開く
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <RolePanel
        step="1"
        title="フォアハンド"
        dotClass="bg-[#e11d48]"
        activeClass="border-[#e11d48] bg-[#fff1f2] ring-1 ring-[#e11d48]"
        badge={mode === "fixedFore" ? "指定中" : undefined}
        description={
          mode === "fixedFore"
            ? "この面の役割は説明用です。指定した製品は変わりません"
            : "フォアで、どんな球を武器にしたいですか？"
        }
        options={foreOptions}
        value={foreRole}
        onChange={value =>
          dispatch({ type: "setRole", side: "fore", role: value })
        }
      />

      <RolePanel
        step="2"
        title="バックハンド"
        dotClass="bg-[#0f172a]"
        activeClass="border-[#0f172a] bg-[#f1f5f9] ring-1 ring-[#0f172a]"
        badge={mode === "fixedBack" ? "指定中" : undefined}
        description={
          mode === "fixedBack"
            ? "この面の役割は説明用です。指定した製品は変わりません"
            : "バックで、何を安定させたいですか？"
        }
        options={backOptions}
        value={backRole}
        onChange={value =>
          dispatch({ type: "setRole", side: "back", role: value })
        }
      />

      <div className="space-y-4 rounded-2xl border border-[#d7e0e7] bg-white p-4 shadow-sm">
        <ChoiceGroup label="卓球の経験" prefix="3.">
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
          prefix="4."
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

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e6edf3] pt-3">
          <button
            onClick={() => dispatch({ type: "reset" })}
            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-[#4a5d73] hover:text-[#082a59]"
            type="button"
          >
            <RotateCcw size={14} aria-hidden="true" /> 最初から選ぶ
          </button>
          <a
            href="#result"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#082a59] px-4 text-xs font-black text-white lg:hidden"
          >
            おすすめ結果を見る <ArrowDown size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function RolePanel({
  step,
  title,
  dotClass,
  activeClass,
  badge,
  description,
  options,
  value,
  onChange,
}: {
  step: string;
  title: string;
  dotClass: string;
  activeClass: string;
  badge?: string;
  description: string;
  options: RoleOption[];
  value: Role;
  onChange: (value: Role) => void;
}) {
  const labelId = useId();
  return (
    <article
      role="group"
      aria-labelledby={labelId}
      className="rounded-2xl border border-[#d7e0e7] bg-white p-4 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${dotClass}`}
            aria-hidden="true"
          />
          <span className="text-xs font-black text-[#4a5d73]">{step}.</span>
          <h2 id={labelId} className="text-sm font-black text-[#082a59]">
            {title}
          </h2>
        </div>
        {badge && (
          <span className="rounded-md bg-[#edf2f7] px-2 py-0.5 text-[11px] font-bold text-[#4a5d73]">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-1 text-xs leading-5 text-[#52677a]">{description}</p>
      <div className="mt-3 space-y-2">
        {options.map(option => {
          const active = value === option.id;
          return (
            <button
              key={option.id}
              onClick={() => onChange(option.id)}
              aria-pressed={active}
              className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                active
                  ? activeClass
                  : "border-[#d7e0e7] bg-white hover:border-[#082a59]"
              }`}
              type="button"
            >
              <div>
                <strong className="block text-sm font-black text-[#082a59]">
                  {option.label}
                </strong>
                <span className="mt-0.5 block text-xs text-[#52677a]">
                  {option.detail}
                </span>
              </div>
              <span
                aria-hidden="true"
                className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${
                  active
                    ? "border-[#082a59] bg-[#082a59]"
                    : "border-[#b6c5d4] bg-white"
                }`}
              >
                {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
            </button>
          );
        })}
      </div>
    </article>
  );
}

function ChoiceGroup({
  label,
  prefix,
  note,
  children,
}: {
  label: string;
  prefix: string;
  note?: string;
  children: React.ReactNode;
}) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId}>
      <p className="mb-2 text-xs font-black text-[#082a59]">
        <span className="mr-1 text-[#4a5d73]">{prefix}</span>
        <span id={labelId}>{label}</span>
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
      {note && <p className="mt-2 text-xs leading-4 text-[#52677a]">{note}</p>}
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
      className={`min-h-11 flex-1 rounded-xl border px-3 py-2 text-xs font-black transition ${
        active
          ? "border-[#082a59] bg-[#082a59] text-white"
          : "border-[#cbd7e0] bg-[#f8fafc] text-[#4a5d73] hover:border-[#082a59]"
      }`}
      type="button"
    >
      {title}
    </button>
  );
}
