export default function LearnSection() {
  return (
    <section id="learn" className="mx-auto max-w-[1240px] px-5 py-20">
      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <div>
          <p className="font-mono text-[10px] font-black tracking-[.14em] text-[#1768db]">
            FOR YOUR TWO-SIDED SET
          </p>
          <h2 className="mt-4 text-4xl font-black tracking-[-.055em]">
            両面で選ぶ、
            <br />
            3つの基本。
          </h2>
        </div>
        <div className="grid gap-px border border-[#d7e0e7] bg-[#d7e0e7] md:grid-cols-3">
          <Tip
            no="01"
            title="役割を分ける"
            text="フォアで攻め、バックで安定させると、迷ったときの打ち方が決めやすくなります。"
          />
          <Tip
            no="02"
            title="予算は2枚で見る"
            text="ラバーは通常2枚使います。片面の価格だけでなく、合計も確認しましょう。"
          />
          <Tip
            no="03"
            title="最初は扱いやすさ"
            text="硬すぎず、ラリーが続くセットが上達への近道になります。"
          />
        </div>
      </div>
    </section>
  );
}

function Tip({ no, title, text }: { no: string; title: string; text: string }) {
  return (
    <article className="relative overflow-hidden bg-[#f8faf8] p-6">
      <span className="absolute left-0 top-0 h-full w-1 bg-[#c7fa42]" />
      <p className="font-mono text-[10px] font-black text-[#1768db]">{no}</p>
      <h3 className="mt-9 text-lg font-black tracking-[-.04em]">{title}</h3>
      <p className="mt-3 text-xs leading-6 text-[#68788a]">{text}</p>
    </article>
  );
}
