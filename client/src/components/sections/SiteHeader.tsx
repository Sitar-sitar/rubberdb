export default function SiteHeader({
  favoriteCount,
}: {
  favoriteCount: number;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/15 bg-[#082a59]/95 text-white backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-[1240px] items-center justify-between px-5">
        <a className="flex items-center gap-2" href="#top">
          <img
            src={`${import.meta.env.BASE_URL}rubber-index-mark.svg`}
            alt="卓球ラバー図鑑"
            className="h-9 w-9 object-contain"
          />
          <span className="font-display text-lg font-black tracking-[-.05em] sm:text-xl">
            RUBBER <span className="text-[#c7fa42]">INDEX</span>
          </span>
        </a>
        <nav className="hidden items-center gap-5 text-[11px] font-black tracking-[.1em] text-[#d6e6f7] lg:flex">
          <a href="#diagnose" className="hover:text-[#c7fa42]">
            セットを診断
          </a>
          <a href="#result" className="hover:text-[#c7fa42]">
            おすすめセット
          </a>
          <a href="#catalog" className="hover:text-[#c7fa42]">
            ラバーを探す
          </a>
          <a href="#china-guide" className="hover:text-[#c7fa42]">
            中国製ガイド
          </a>
          <a href="#favorites" className="hover:text-[#c7fa42]">
            お気に入り{" "}
            {favoriteCount > 0 && (
              <span className="ml-1 text-[#c7fa42]">{favoriteCount}</span>
            )}
          </a>
          <a href="#learn" className="hover:text-[#c7fa42]">
            選び方
          </a>
        </nav>
        <nav className="flex items-center gap-3 text-xs font-bold lg:hidden">
          <a
            href="#catalog"
            className="inline-flex min-h-11 items-center text-[#c7fa42]"
          >
            ラバーを探す
          </a>
          <a href="#favorites" className="inline-flex min-h-11 items-center">
            お気に入り
          </a>
        </nav>
      </div>
    </header>
  );
}
