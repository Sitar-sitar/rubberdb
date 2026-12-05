import { useEffect, useState } from "react";
import {
  loadFavoriteRubberIds,
  loadFavoriteSets,
  saveFavoriteRubberIds,
  saveFavoriteSets,
} from "@/lib/favoritesStorage";
import type { SavedSet } from "@/types/favorites";
import { pruneFavorites } from "@/utils/favorites";

/**
 * お気に入りの状態と localStorage への永続化。
 * カタログに無い ID を指す保存データは読み込み時に取り除く（修正設計書 2026-10-01 BUG-03）。
 */
export function useFavorites(catalogIds: ReadonlySet<string>) {
  const [initial] = useState(() =>
    pruneFavorites(loadFavoriteRubberIds(), loadFavoriteSets(), catalogIds)
  );
  const [rubberIds, setRubberIds] = useState<string[]>(initial.rubberIds);
  const [sets, setSets] = useState<SavedSet[]>(initial.sets);

  useEffect(() => {
    saveFavoriteRubberIds(rubberIds);
  }, [rubberIds]);
  useEffect(() => {
    saveFavoriteSets(sets);
  }, [sets]);

  const toggleRubber = (id: string) =>
    setRubberIds(current =>
      current.includes(id)
        ? current.filter(item => item !== id)
        : [id, ...current]
    );
  /** 同じ id があれば削除、なければ先頭に追加する。 */
  const toggleSet = (set: SavedSet) =>
    setSets(current =>
      current.some(saved => saved.id === set.id)
        ? current.filter(saved => saved.id !== set.id)
        : [set, ...current]
    );
  const removeSet = (id: string) =>
    setSets(current => current.filter(item => item.id !== id));

  return { rubberIds, sets, toggleRubber, toggleSet, removeSet };
}
