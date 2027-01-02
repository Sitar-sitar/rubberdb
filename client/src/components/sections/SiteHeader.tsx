export type ActiveTab = "diagnose" | "catalog" | "favorites" | "guide";

const NAV_TABS: ReadonlyArray<{ id: ActiveTab; label: string; href: string }> =
  [
    { id: "diagnose", label: "おすすめ診断", href: "#diagnose" },
    { id: "catalog", label: "図鑑・比較", href: "#catalog" },
    { id: "favorites", label: "お気に入り", href: "#favorites" },
    { id: "guide", label: "選び方", href: "#learn" },
  ];

export default function SiteHeader({
  activeTab,
  onSelectTab,
  favoriteCount,
}: {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  favoriteCount: number;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/15 bg-[#082a59]/95 text-white backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-2 px-4 sm:px-5">
        <a
          className="flex min-h-11 shrink-0 items-center gap-2"
          href="#top"
          onClick={() => onSelectTab("diagnose")}
        >
          <img
            src={`${import.meta.env.BASE_URL}rubber-index-mark.svg`}
            alt="卓球ラバー図鑑"
            className="h-8 w-8 object-contain"
          />
          <span className="font-display hidden whitespace-nowrap text-lg font-black tracking-[-.04em] sm:inline sm:text-xl">
            RUBBER <span className="text-[#c7fa42]">INDEX</span>
          </span>
        </a>
        <nav
          aria-label="メインナビゲーション"
          className="flex items-center gap-1 overflow-x-auto whitespace-nowrap text-xs font-bold sm:gap-1.5 sm:text-sm"
        >
          {NAV_TABS.map(item => {
            const active = activeTab === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={event => {
                  event.preventDefault();
                  onSelectTab(item.id);
                }}
                className={`inline-flex min-h-11 shrink-0 items-center rounded-lg px-2.5 transition sm:px-3.5 ${
                  active
                    ? "bg-white text-[#082a59]"
                    : "text-[#e2edf7] hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
                {item.id === "favorites" && favoriteCount > 0 && (
                  <span
                    className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[11px] font-black leading-none ${
                      active
                        ? "bg-[#082a59] text-[#c7fa42]"
                        : "bg-[#c7fa42] text-[#082a59]"
                    }`}
                  >
                    {favoriteCount}
                  </span>
                )}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
