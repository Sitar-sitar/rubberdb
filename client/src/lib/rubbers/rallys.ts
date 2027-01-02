import type { RubberEntry } from "@/types/rubber";

const verifiedAt1 = "2027-01-02";

const rubbers: RubberEntry[] = [
  {
    id: "redmonkey",
    name: "REDMONKEY",
    type: "裏ソフト",
    price: 3980,
    hardness: "硬",
    country: "日本",
    speed: 5,
    spin: 4,
    control: 3,
    styles: ["counter", "spin"],
    suitableFor: "打ち負けないハードスポンジでカウンターやラリーを制したい人",
    source: "https://rallys-store.com/products/redmonkey",
    officialNote: "日本製テンション／硬度50°±2／公式直販価格",
    verifiedAt: verifiedAt1,
  },
  {
    id: "redmonkey-spin",
    name: "REDMONKEY Spin",
    type: "裏ソフト",
    price: 3980,
    hardness: "中硬",
    country: "日本",
    speed: 4,
    spin: 5,
    control: 4,
    styles: ["spin", "control"],
    suitableFor: "弧線と球持ちを重視し、高いコスパで回転をかけたい人",
    source: "https://rallys-store.com/products/redmonkey-spin-tanpin-lp",
    officialNote: "日本製テンション／硬度46°／公式直販価格",
    verifiedAt: verifiedAt1,
  },
  {
    id: "bluefox",
    name: "BLUEFOX",
    type: "裏ソフト",
    price: 3980,
    hardness: "軟",
    country: "日本",
    speed: 3,
    spin: 4,
    control: 5,
    styles: ["control", "beginner"],
    suitableFor: "柔らかな打球感と扱いやすさを重視する初中級者",
    source: "https://rallys-store.com/products/bluefox-tanpin",
    officialNote: "日本製テンション／硬度42°±2／公式直販価格",
    verifiedAt: verifiedAt1,
  },
];

export default rubbers;
