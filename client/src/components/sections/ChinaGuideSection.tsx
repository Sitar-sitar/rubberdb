import { ArrowDownRight, ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { type Rubber, chinaGuideRubberIds, rubbers } from "@/lib/rubberData";
import { formatPriceLabel } from "@/utils/price";

export default function ChinaGuideSection({
  onInspect,
  onGoDiagnose,
}: {
  onInspect: (rubber: Rubber) => void;
  onGoDiagnose?: () => void;
}) {
  const beginnerChinaGuide = useMemo(
    () =>
      rubbers.filter(
        rubber =>
          chinaGuideRubberIds.beginner.includes(rubber.id) &&
          rubber.discontinued !== true
      ),
    []
  );
  const advancedChinaGuide = useMemo(
    () =>
      rubbers.filter(
        rubber =>
          chinaGuideRubberIds.advanced.includes(rubber.id) &&
          rubber.discontinued !== true
      ),
    []
  );
  return (
    <section
      id="china-guide"
      className="border-y border-[#173f6c] bg-[#082a59] px-5 py-20 text-white"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="grid gap-8 border-b border-white/20 pb-8 lg:grid-cols-[1fr_380px] lg:items-end">
          <div>
            <p className="font-mono text-[10px] font-black tracking-[.14em] text-[#c7fa42]">
              CHINA-MADE RUBBER / LEVEL GUIDE
            </p>
            <h2 className="mt-4 text-4xl font-black tracking-[-.055em] md:text-5xl">
              中国製ラバーは、
              <br />
              <span className="text-[#c7fa42]">振り方</span>で選ぶ。
            </h2>
          </div>
          <p className="text-sm leading-7 text-[#c9d9e9]">
            中国製の粘着ラバーは、強い回転を生む一方で、硬度や食い込ませ方によって扱いやすさが変わります。まずは自分のスイングでボールを前へ運べるかを基準に選びましょう。
          </p>
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <article className="border border-[#c7fa42] bg-[#0d3e79] p-6 shadow-[8px_8px_0_rgba(199,250,66,.16)]">
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="font-mono text-[10px] font-black tracking-[.14em] text-[#c7fa42]">
                  START HERE / BEGINNER
                </p>
                <h3 className="mt-3 text-2xl font-black">
                  初めて使うなら、
                  <br />
                  まずは「飛ばせる粘着」。
                </h3>
              </div>
              <span className="font-display text-5xl font-black text-[#c7fa42]">
                01
              </span>
            </div>
            <p className="mt-5 text-sm leading-7 text-[#d4e0ec]">
              硬すぎるモデルは、打球が短くなりやすく、回転をかけようとしてもラリーを続けにくいことがあります。最初は中程度の硬さ、扱いやすさ寄りの中国製モデルから始め、フォアの基本ドライブとサービスで粘着の球持ちを試すのが安全です。
            </p>
            <div className="mt-6 border-y border-white/15 py-4 text-xs leading-6 text-[#dbe6f1]">
              <p>
                <strong className="text-[#c7fa42]">見るポイント：</strong>{" "}
                中程度の硬さ／価格は4,000〜5,500円台／強打だけでなく台上でも扱える設計
              </p>
              <p className="mt-2">
                <strong className="text-[#c7fa42]">避けたい始め方：</strong>{" "}
                いきなり最高硬度・最上位の強粘着を選び、飛距離をラケット任せにすること。
              </p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {beginnerChinaGuide.map(rubber => (
                <GuideRubberCard
                  key={rubber.id}
                  rubber={rubber}
                  badge="FIRST TRY"
                  onInspect={() => onInspect(rubber)}
                />
              ))}
              {beginnerChinaGuide.length === 0 && (
                <p>掲載候補は現在ありません</p>
              )}
            </div>
          </article>
          <article className="border border-white/25 bg-[#061f42] p-6 shadow-[8px_8px_0_rgba(255,255,255,.1)]">
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="font-mono text-[10px] font-black tracking-[.14em] text-[#c7fa42]">
                  POWER UP / INTERMEDIATE+
                </p>
                <h3 className="mt-3 text-2xl font-black">
                  振り切れるなら、
                  <br />
                  強粘着と高硬度。
                </h3>
              </div>
              <span className="font-display text-5xl font-black text-white">
                02
              </span>
            </div>
            <p className="mt-5 text-sm leading-7 text-[#d4e0ec]">
              自分から強く振ってボールを食い込ませられる人は、高めの硬度と強粘着の組み合わせで、重いドライブと威力を引き出せます。スイングスピードが十分でない場合は、回転をかけても球が浅くなるため、初めて向けの候補へ戻る判断も大切です。
            </p>
            <div className="mt-6 border-y border-white/15 py-4 text-xs leading-6 text-[#dbe6f1]">
              <p>
                <strong className="text-[#c7fa42]">見るポイント：</strong>{" "}
                47°以上の硬めの設計／自分から振るフォア主戦／台上の細かい操作も練習できること
              </p>
              <p className="mt-2">
                <strong className="text-[#c7fa42]">相性確認：</strong>{" "}
                連続ドライブで球が浅い、ブロックで押される場合は、硬度を一段落として再検討。
              </p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {advancedChinaGuide.map(rubber => (
                <GuideRubberCard
                  key={rubber.id}
                  rubber={rubber}
                  badge="POWER FOCUS"
                  onInspect={() => onInspect(rubber)}
                />
              ))}
              {advancedChinaGuide.length === 0 && (
                <p>掲載候補は現在ありません</p>
              )}
            </div>
          </article>
        </div>
        <div className="mt-6 grid gap-4 border-l-4 border-[#c7fa42] bg-white/10 p-5 md:grid-cols-[1fr_auto] md:items-center">
          <p className="text-sm leading-6 text-[#e4edf6]">
            <strong className="text-white">
              迷った場合は、診断結果を起点にしてください。
            </strong>{" "}
            診断は扱いやすさ・予算・フォア／バックの役割も含めて候補を出します。中国製かどうかだけで決めず、詳細画面で硬度と公式説明を比べましょう。
          </p>
          <a
            href="#diagnose"
            onClick={event => {
              if (onGoDiagnose) {
                event.preventDefault();
                onGoDiagnose();
              }
            }}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#c7fa42] px-4 py-3 text-xs font-black text-[#082a59] transition hover:bg-white"
          >
            両面セットを診断 <ArrowDownRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}

function GuideRubberCard({
  rubber,
  badge,
  onInspect,
}: {
  rubber: Rubber;
  badge: string;
  onInspect: () => void;
}) {
  return (
    <button
      onClick={onInspect}
      className="group border border-white/20 bg-[#082a59] p-4 text-left transition hover:-translate-y-0.5 hover:border-[#c7fa42] hover:bg-[#0a3568]"
      type="button"
    >
      <p className="font-mono text-[9px] font-black tracking-[.12em] text-[#c7fa42]">
        {badge} / 中国製
      </p>
      <p className="mt-2 text-sm font-black text-white">{rubber.name}</p>
      <p className="mt-1 text-[10px] text-[#c8d9e9]">
        {formatPriceLabel(rubber.price)} / {rubber.hardness}
      </p>
      <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-black text-[#c7fa42]">
        詳細を確認 <ChevronRight size={13} />
      </span>
    </button>
  );
}
// Radix Dialog に委ねることで、フォーカストラップ・Esc・閉じたあとの復帰フォーカス・背景の不活性化を実装ミスなく満たす（修正設計書 A11Y-01）。
