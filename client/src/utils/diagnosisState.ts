/**
 * 診断画面の状態遷移（純粋関数）。
 * 「条件を変えたら保存セットの固定表示と比較候補の展開を解除する」などの連動をここに集約する。
 */
import type {
  Budget,
  Handedness,
  Level,
  Role,
  SavedSet,
  Side,
} from "@/types/favorites";
import type { DiagnosisMode } from "@/utils/recommend";
import type { PinnedSet } from "@/utils/favorites";

export type DiagnosisState = {
  handedness: Handedness;
  foreRole: Role;
  backRole: Role;
  level: Level;
  budget: Budget;
  mode: DiagnosisMode;
  fixedRubberId: string | null;
  fixedQuery: string;
  showAlternatives: boolean;
  pinnedSet: PinnedSet | null;
};

export const initialDiagnosisState: DiagnosisState = {
  handedness: "right",
  foreRole: "spin",
  backRole: "control",
  level: "beginner",
  budget: "standard",
  mode: "both",
  fixedRubberId: null,
  fixedQuery: "",
  showAlternatives: false,
  pinnedSet: null,
};

export type DiagnosisAction =
  | { type: "reset" }
  | { type: "changeMode"; mode: DiagnosisMode }
  | { type: "restoreSet"; saved: SavedSet }
  | { type: "setHandedness"; handedness: Handedness }
  | { type: "setRole"; side: Side; role: Role }
  | { type: "setLevel"; level: Level }
  | { type: "setBudget"; budget: Budget }
  | { type: "setFixedQuery"; query: string }
  | { type: "setFixedRubber"; rubberId: string | null }
  | { type: "clearPinned" }
  | { type: "toggleAlternatives" };

/** 条件を変えたときの共通処理：保存セットの固定表示と比較候補の展開を解除する。 */
function released(state: DiagnosisState): DiagnosisState {
  return { ...state, pinnedSet: null, showAlternatives: false };
}

export function diagnosisReducer(
  state: DiagnosisState,
  action: DiagnosisAction
): DiagnosisState {
  switch (action.type) {
    case "reset":
      return initialDiagnosisState;
    case "changeMode": {
      if (action.mode === state.mode) return state;
      const clearFixed = action.mode === "both" || state.mode === "both";
      return {
        ...released(state),
        mode: action.mode,
        fixedQuery: "",
        fixedRubberId: clearFixed ? null : state.fixedRubberId,
      };
    }
    case "restoreSet":
      return {
        ...state,
        mode: "both",
        fixedRubberId: null,
        fixedQuery: "",
        handedness: action.saved.handedness,
        foreRole: action.saved.foreRole,
        backRole: action.saved.backRole,
        level: action.saved.level,
        budget: action.saved.budget,
        showAlternatives: false,
        pinnedSet: {
          foreId: action.saved.foreId,
          backId: action.saved.backId,
        },
      };
    case "setHandedness":
      return { ...state, handedness: action.handedness };
    case "setRole":
      return {
        ...released(state),
        ...(action.side === "fore"
          ? { foreRole: action.role }
          : { backRole: action.role }),
      };
    case "setLevel":
      return { ...released(state), level: action.level };
    case "setBudget":
      return { ...released(state), budget: action.budget };
    case "setFixedQuery":
      return { ...state, fixedQuery: action.query };
    case "setFixedRubber":
      return { ...released(state), fixedRubberId: action.rubberId };
    case "clearPinned":
      return { ...state, pinnedSet: null };
    case "toggleAlternatives":
      return { ...state, showAlternatives: !state.showAlternatives };
  }
}
