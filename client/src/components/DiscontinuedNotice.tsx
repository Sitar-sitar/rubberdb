import type { Rubber } from "@/lib/rubberData";

export default function DiscontinuedNotice({ rubber }: { rubber: Rubber }) {
  return rubber.discontinued === true ? (
    <div className="mt-2 text-xs font-bold">
      <p>廃番（生産終了を確認）</p>
      <p>購入前に在庫を確認してください</p>
    </div>
  ) : null;
}
