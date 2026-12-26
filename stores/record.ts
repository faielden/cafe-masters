import { create } from 'zustand';

/** 기록 입력에서 고르는 중인 값. 아직 저장하지 않았습니다 */
export interface IRecordDraft {
  cardId: number;
  /** 0이면 아직 고르지 않은 상태입니다 */
  ratings: number;
  /** 저장된 사진의 주소 또는 새로 고른 파일의 미리보기 주소 */
  image: string | null;
}

export interface IRecordStore {
  draft: IRecordDraft | null;
  setDraft: (draft: IRecordDraft | null) => void;
}

/**
 * 기록 입력(왼쪽 칸)과 큰 카드(오른쪽 칸)가 함께 보는 값
 * @description 저장하지 않습니다. 입력을 마치거나 나가면 비웁니다.
 */
export const useRecordStore = create<IRecordStore>()(set => ({
  draft: null,

  setDraft: draft => set({ draft }),
}));
