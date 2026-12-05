import { useReducer } from "react";
import {
  diagnosisReducer,
  initialDiagnosisState,
} from "@/utils/diagnosisState";

/** 診断条件と表示状態をまとめて持つ。遷移の中身は utils/diagnosisState.ts。 */
export function useDiagnosis() {
  return useReducer(diagnosisReducer, initialDiagnosisState);
}
