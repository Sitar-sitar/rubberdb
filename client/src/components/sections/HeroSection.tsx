import { ArrowRight } from "lucide-react";
import { brands } from "@/lib/brands";
import { rubbers } from "@/lib/rubberData";

/** トップの入口。「診断する」「探す」の2択だけを見せる。 */
export default function HeroSection() {
  return (
    <section
      id="top"
      className="scroll-mt-[68px] bg-[#082a59] px-5 pt-14 pb-16 text-white"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-9">
        <div className="max-w-[720px]">
          <p className="text-sm font-bold text-[#c7fa42]">
            卓球ラバー図鑑 ・ {brands.length}ブランド {rubbers.length}製品
          </p>
          <h1 className="mt-3.5 text-4xl leading-[1.25] font-black tracking-[-.03em] md:text-5xl">
            自分に合うラバー、
            <br />
            質問に答えるだけで見つかる。
          </h1>
          <p className="mt-4 text-base leading-8 text-[#d6e6f7] md:text-[17px]">
            フォアとバックのおすすめセットを、プレースタイル・経験・予算から提案します。
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <a
            href="#diagnose"
            className="flex min-h-11 flex-col gap-2 rounded-2xl bg-[#c7fa42] px-7 py-7 text-[#082a59] md:px-8"
          >
            <span className="text-[13px] font-bold">
              初めての人・買い替えたい人
            </span>
            <span className="flex items-center gap-2 text-2xl font-black md:text-[28px]">
              おすすめを診断する
              <ArrowRight size={24} aria-hidden="true" />
            </span>
            <span className="text-sm leading-6">
              プレースタイル・経験・予算を選ぶだけ。
            </span>
          </a>
          <a
            href="#catalog"
            className="flex min-h-11 flex-col gap-2 rounded-2xl border-2 border-[#3b6aa6] bg-[#0f3a73] px-7 py-7 text-white md:px-8"
          >
            <span className="text-[13px] font-bold text-[#c7fa42]">
              気になるラバーがある人
            </span>
            <span className="flex items-center gap-2 text-2xl font-black md:text-[28px]">
              ラバーを探す
              <ArrowRight size={24} aria-hidden="true" />
            </span>
            <span className="text-sm leading-6 text-[#d6e6f7]">
              商品名・ブランドで検索し、スペックを比較。
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
