export default function SiteHeader({
  favoriteCount,
}: {
  favoriteCount: number;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/15 bg-[#082a59]/95 text-white backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-[1240px] items-center justify-between px-5">
        <a className="flex min-h-11 items-center gap-2" href="#top">
          <img
            src={`${import.meta.env.BASE_URL}rubber-index-mark.svg`}
            alt="卓球ラバー図鑑"
            className="h-9 w-9 object-contain"
          />
          <span className="font-display hidden whitespace-nowrap min-[420px]:inline text-lg font-black tracking-[-.05em] sm:text-xl">
            RUBBER <span className="text-[#c7fa42]">INDEX</span>
          </span>
        </a>
        <nav className="flex items-center gap-3 whitespace-nowrap text-xs font-bold sm:gap-7 sm:text-sm">
          <a
            href="#diagnose"
            className="inline-flex min-h-11 items-center text-[#c7fa42] hover:underline"
          >
            診断する
          </a>
          <a
            href="#catalog"
            className="inline-flex min-h-11 items-center hover:text-[#c7fa42]"
          >
            ラバーを探す
          </a>
          <a
            href="#favorites"
            className="inline-flex min-h-11 items-center hover:text-[#c7fa42]"
          >
            お気に入り
            {favoriteCount > 0 && (
              <span className="ml-1.5 rounded-full bg-[#c7fa42] px-2 py-0.5 text-xs text-[#082a59]">
                {favoriteCount}
              </span>
            )}
          </a>
        </nav>
      </div>
    </header>
  );
}
