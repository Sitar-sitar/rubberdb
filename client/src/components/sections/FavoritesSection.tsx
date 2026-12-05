import { Heart, Trash2 } from "lucide-react";
import { type Rubber, rubbers } from "@/lib/rubberData";
import DiscontinuedNotice from "@/components/DiscontinuedNotice";
import { brandTint } from "@/lib/brands";
import { type SavedSet } from "@/types/favorites";
import { formatPriceLabel } from "@/utils/price";
import { roleLabel } from "@/utils/roles";

export default function FavoritesSection({
  sets,
  rubberList,
  onRestore,
  onRemoveSet,
  onRemoveRubber,
  onInspect,
}: {
  sets: SavedSet[];
  rubberList: Rubber[];
  onRestore: (saved: SavedSet) => void;
  onRemoveSet: (id: string) => void;
  onRemoveRubber: (id: string) => void;
  onInspect: (rubber: Rubber) => void;
}) {
  return (
    <section
      id="favorites"
      className="border-y border-[#d7e0e7] bg-white px-5 py-20"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="grid gap-7 border-b border-[#d7e0e7] pb-8 md:grid-cols-[1fr_300px] md:items-end">
          <div>
            <p className="font-mono text-[10px] font-black tracking-[.14em] text-[#1768db]">
              MY FAVORITES / ON THIS DEVICE
            </p>
            <h2 className="mt-4 text-4xl font-black tracking-[-.055em] md:text-5xl">
              あとで見返す、
              <br />
              あなたの候補。
            </h2>
          </div>
          <p className="text-sm leading-6 text-[#657487]">
            保存はこのブラウザの端末内だけで行われます。ブラウザのデータを削除すると、お気に入りも消えます。
          </p>
        </div>
        {sets.length === 0 && rubberList.length === 0 ? (
          <div className="mt-8 border border-dashed border-[#c0cdd8] bg-[#f7fafc] p-9 text-center">
            <Heart className="mx-auto text-[#1768db]" size={23} />
            <p className="mt-4 font-black">まだお気に入りはありません。</p>
            <p className="mt-2 text-xs text-[#68788a]">
              診断セットやラバー詳細から保存すると、ここであとから見返せます。
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <FavoriteSets
              saved={sets}
              onRestore={onRestore}
              onRemove={onRemoveSet}
            />
            <FavoriteRubbers
              rubbers={rubberList}
              onInspect={onInspect}
              onRemove={onRemoveRubber}
            />
          </div>
        )}
      </div>
    </section>
  );
}

function FavoriteSets({
  saved,
  onRestore,
  onRemove,
}: {
  saved: SavedSet[];
  onRestore: (saved: SavedSet) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div>
      <p className="font-mono text-[10px] font-black tracking-[.12em] text-[#1768db]">
        SAVED SETS / {saved.length}
      </p>
      <h3 className="mt-2 text-2xl font-black tracking-[-.04em]">
        保存したセット
      </h3>
      <div className="mt-4 space-y-3">
        {saved.map(item => {
          const fore = rubbers.find(rubber => rubber.id === item.foreId);
          const back = rubbers.find(rubber => rubber.id === item.backId);
          if (!fore || !back) return null;
          return (
            <article
              className="border border-[#d7e0e7] bg-[#f8faf8] p-4"
              key={item.id}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[9px] font-black tracking-[.1em] text-[#2f7650]">
                    {item.handedness === "right"
                      ? "RIGHT-HANDED"
                      : "LEFT-HANDED"}{" "}
                    / {new Date(item.createdAt).toLocaleDateString("ja-JP")}
                  </p>
                  <p className="mt-2 text-sm font-black">
                    {fore.name} <span className="text-[#1768db]">+</span>{" "}
                    {back.name}
                  </p>
                  {fore.discontinued && (
                    <p className="mt-2 text-xs">
                      フォア：廃番（生産終了を確認）
                    </p>
                  )}
                  {back.discontinued && (
                    <p className="mt-2 text-xs">
                      バック：廃番（生産終了を確認）
                    </p>
                  )}
                  {(fore.discontinued || back.discontinued) && (
                    <p className="mt-2 text-xs">
                      購入前に在庫を確認してください
                    </p>
                  )}
                  <p className="mt-1 text-[10px] text-[#68788a]">
                    フォア：{roleLabel("fore", item.foreRole)} / バック：
                    {roleLabel("back", item.backRole)}
                  </p>
                </div>
                <button
                  onClick={() => onRemove(item.id)}
                  aria-label="保存したセットを削除"
                  className="text-[#6b7c8c] hover:text-[#d54a3e]"
                  type="button"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => onRestore(item)}
                  className="bg-[#082a59] px-3 py-2 text-[10px] font-black text-white hover:bg-[#1768db]"
                  type="button"
                >
                  このセットを再確認
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function FavoriteRubbers({
  rubbers: favoriteRubbers,
  onInspect,
  onRemove,
}: {
  rubbers: Rubber[];
  onInspect: (rubber: Rubber) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div>
      <p className="font-mono text-[10px] font-black tracking-[.12em] text-[#1768db]">
        SAVED RUBBERS / {favoriteRubbers.length}
      </p>
      <h3 className="mt-2 text-2xl font-black tracking-[-.04em]">
        保存したラバー
      </h3>
      <div className="mt-4 space-y-3">
        {favoriteRubbers.map(rubber => (
          <article
            className="flex items-center justify-between gap-3 border border-[#d7e0e7] bg-[#f8faf8] p-4"
            key={rubber.id}
          >
            <div>
              <span
                className={`inline-block px-1.5 py-0.5 text-[9px] font-black ${brandTint[rubber.brand]}`}
              >
                {rubber.brand}
              </span>
              <p className="mt-2 text-sm font-black">{rubber.name}</p>
              <DiscontinuedNotice rubber={rubber} />
              <p className="mt-1 text-[10px] text-[#68788a]">
                {formatPriceLabel(rubber.price)} / {rubber.hardness} /{" "}
                {rubber.type}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <button
                onClick={() => onInspect(rubber)}
                className="text-[10px] font-black text-[#0c477b] underline underline-offset-4"
                type="button"
              >
                詳細
              </button>
              <button
                onClick={() => onRemove(rubber.id)}
                aria-label={`${rubber.name}をお気に入りから削除`}
                className="text-[#6b7c8c] hover:text-[#d54a3e]"
                type="button"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
