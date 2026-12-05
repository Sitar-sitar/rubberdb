import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, Heart, X } from "lucide-react";
import { useRef } from "react";
import DiscontinuedNotice from "@/components/DiscontinuedNotice";
import MiniMeter from "@/components/MiniMeter";
import { brandTint } from "@/lib/brands";
import type { Rubber } from "@/lib/rubberData";
import type { DetailContext } from "@/types/detail";
import { sideHeading, verifiedLabel } from "@/utils/format";
import { formatPriceLabel } from "@/utils/price";

export default function RubberDetailModal({
  rubber,
  context,
  isFavorite,
  onToggleFavorite,
  onClose,
}: {
  rubber: Rubber;
  context: DetailContext;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClose: () => void;
}) {
  const isCatalog = context.kind === "catalog";
  // Radix は既定で Dialog.Trigger へフォーカスを戻すが、この画面は Trigger を使わず開閉するため、
  // 開いた時点のフォーカス位置（起点ボタン）を自前で覚えて戻す。
  const openerRef = useRef<HTMLElement | null>(
    typeof document === "undefined"
      ? null
      : (document.activeElement as HTMLElement | null)
  );
  const detailRows: Array<[string, string]> = [
    ["参考価格", formatPriceLabel(rubber.price)],
    ["原産国", rubber.country ?? "未確認"],
    ["硬度", rubber.hardness],
    ["ラバー種別", rubber.type],
    ["公式情報の確認日", verifiedLabel(rubber.verifiedAt)],
    ["公式説明の要約", rubber.officialNote],
  ];

  return (
    <Dialog.Root
      open
      onOpenChange={open => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-[#061d37]/60" />
        <Dialog.Content
          aria-modal="true"
          aria-describedby={undefined}
          onCloseAutoFocus={event => {
            event.preventDefault();
            openerRef.current?.focus();
          }}
          className="fixed inset-y-0 right-0 z-[70] h-full w-full max-w-[510px] overflow-y-auto border-l border-[#082a59] bg-[#fbfcfa] p-6 shadow-[-24px_0_60px_rgba(3,25,50,.28)] outline-none motion-safe:animate-[slideIn_.28s_ease-out] sm:p-8"
        >
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="font-mono text-[10px] font-black tracking-[.13em] text-[#1768db]">
                RUBBER DETAIL / VERIFIED {verifiedLabel(rubber.verifiedAt)}
              </p>
              <p className="mt-2 text-xs font-bold text-[#587088]">
                {context.kind === "catalog"
                  ? "検索カタログから詳細を確認しています"
                  : context.kind === "favorite"
                    ? "保存済みの候補を再確認しています"
                    : `${sideHeading(context.side)}で「${context.role}」を支える候補`}
              </p>
            </div>
            <Dialog.Close
              aria-label="詳細を閉じる"
              className="grid h-9 w-9 shrink-0 place-items-center border border-[#082a59] bg-white text-[#082a59] transition hover:bg-[#082a59] hover:text-white"
            >
              <X size={16} />
            </Dialog.Close>
          </div>
          <div className="mt-8 border-b border-[#d8e1e8] pb-7">
            <span
              className={`inline-block px-2 py-1 text-[9px] font-black tracking-[.08em] ${brandTint[rubber.brand]}`}
            >
              {rubber.brand}
            </span>
            <p className="mt-4 font-mono text-[9px] font-black tracking-[.1em] text-[#2f7650]">
              OFFICIAL CHECK / PRICE · TYPE · HARDNESS
            </p>
            <Dialog.Title className="mt-3 text-4xl font-black leading-[.95] tracking-[-.065em] text-[#082a59]">
              {rubber.name}
            </Dialog.Title>
            <DiscontinuedNotice rubber={rubber} />
            <p className="mt-3 text-sm leading-6 text-[#5d6f80]">
              {rubber.suitableFor}
            </p>
          </div>
          <div className="mt-7 grid grid-cols-3 gap-3">
            <MiniMeter value={rubber.speed} label="SPEED" />
            <MiniMeter value={rubber.spin} label="SPIN" />
            <MiniMeter value={rubber.control} label="EASY" />
          </div>
          <p className="mt-3 text-[10px] leading-5 text-[#718292]">
            性能メーターはメーカー間の表記差を補うための、サイト内比較用の目安です。
          </p>
          <div className="mt-7 border-y border-[#d8e1e8]">
            {detailRows.map(([label, value]) => (
              <div
                className="grid grid-cols-[120px_1fr] gap-4 border-b border-[#e4eaef] py-4 last:border-b-0"
                key={label}
              >
                <p className="font-mono text-[10px] font-black tracking-[.1em] text-[#607386]">
                  {label}
                </p>
                <p className="text-sm font-bold leading-6 text-[#102c4b]">
                  {value}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-7 border-l-4 border-[#c7fa42] bg-white p-5">
            <p className="font-mono text-[10px] font-black tracking-[.1em] text-[#315775]">
              {isCatalog ? "カタログでの確認ポイント" : "このセットでの役割"}
            </p>
            <p className="mt-2 text-sm font-black leading-6">
              {context.kind === "side"
                ? context.side === "fore"
                  ? "自分から得点につながる球質をつくるフォア面の候補です。"
                  : "台上・ブロック・次の一球を支えるバック面の候補です。"
                : context.kind === "catalog"
                  ? "気になるモデルの仕様・性能目安・参考価格を比べてから、お気に入りへ保存できます。"
                  : "あとから確認したい候補として保存されています。"}
            </p>
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <button
              onClick={onToggleFavorite}
              aria-pressed={isFavorite}
              className={`inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-black transition ${isFavorite ? "bg-[#082a59] text-white" : "bg-[#c7fa42] text-[#082a59] hover:bg-[#b9ed32]"}`}
              type="button"
            >
              <Heart size={14} fill={isFavorite ? "currentColor" : "none"} />{" "}
              {isFavorite ? "お気に入りから外す" : "お気に入りに保存"}
            </button>
            <a
              href={rubber.source}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#082a59] px-4 py-3 text-xs font-black text-white transition hover:bg-[#1768db]"
            >
              メーカー公式情報を確認 <ArrowUpRight size={14} />
            </a>
          </div>
          <Dialog.Close className="mt-3 w-full border border-[#082a59] bg-white px-4 py-3 text-xs font-black text-[#082a59] transition hover:bg-[#edf4fa]">
            {isCatalog ? "カタログへ戻る" : "セットへ戻る"}
          </Dialog.Close>
          <p className="mt-5 text-[10px] leading-5 text-[#708092]">
            価格・種別・硬度・公式説明はメーカー公式ページを確認して表示しています。購入前には最新の公式情報をご確認ください。
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
