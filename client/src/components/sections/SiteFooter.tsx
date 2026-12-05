import { ArrowUpRight } from "lucide-react";
import { sources } from "@/lib/rubberData";

export default function SiteFooter() {
  return (
    <footer className="bg-[#082a59] px-5 py-10 text-white">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-2xl font-black">
            RUBBER <span className="text-[#c7fa42]">INDEX</span>
          </p>
          <p className="mt-3 max-w-xl text-xs leading-5 text-[#c7d7e9]">
            価格・種別・公式説明はメーカー公式ページを参照しています。価格改定や仕様変更の可能性があるため、購入前に各公式情報をご確認ください。
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] font-black tracking-[.12em] text-[#c7fa42]">
            OFFICIAL SOURCES
          </p>
          <div className="mt-3 flex max-w-xl flex-wrap gap-x-4 gap-y-2">
            {sources.map(source => (
              <a
                className="text-[10px] font-bold text-white hover:text-[#c7fa42]"
                href={source.url}
                target="_blank"
                rel="noreferrer"
                key={source.name}
              >
                {source.name} <ArrowUpRight className="inline" size={11} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
