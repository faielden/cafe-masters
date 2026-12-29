'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { updateCollectionCafe } from '@/actions/supabase/collection';
import { INTERNAL_PATHS } from '@/lib/paths';
import { collectionCafeQuery } from '@/queries/supabase/collection';
import type { CollectionFormData, CollectionRecord } from '@/schema/collection';
import { useUserStore } from '@/stores';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import { CONSOLE_ERROR, TOAST_ERROR } from '@/utils/constants/messages';

export interface IUpdateCollectionCafeInput {
  /** 카드 ID */
  id: number;
  /** 바꿀 기록만 넣습니다. 새 사진은 파일로 넣으면 저장할 차례에 올립니다 */
  cafe: Partial<CollectionFormData>;
}

/** 사진을 올리지 못한 이유. 서버가 보낸 글은 이 가운데 하나일 때만 화면에 보여 줍니다 */
const UPLOAD_ERRORS: string[] = [
  TOAST_ERROR.UPLOAD_IMAGE_SIZE,
  TOAST_ERROR.UPLOAD_IMAGE_TYPE,
  TOAST_ERROR.UPLOAD_IMAGE_UNREADABLE,
  TOAST_ERROR.UPLOAD_IMAGE_FAILED,
];

/** 올린 사진의 주소. 저장에 실패해 다시 누르면 같은 파일을 또 올리지 않습니다 */
const uploadedUrls = new WeakMap<File, string>();

const uploadPhoto = async (file: File): Promise<string> => {
  const uploadedUrl = uploadedUrls.get(file);
  if (uploadedUrl) return uploadedUrl;

  const body = new FormData();
  body.append('file', file);
  const response = await fetch(INTERNAL_PATHS.API_UPLOAD_IMAGE, {
    method: 'POST',
    body,
  });
  const { url, error } = await response.json();
  if (!response.ok) throw new Error(error);

  uploadedUrls.set(file, url);
  return url;
};

/** 새 사진이 있으면 올린 주소로 바꿔 저장할 기록을 만듭니다 */
const toRecord = async ({
  image,
  ...record
}: IUpdateCollectionCafeInput['cafe']): Promise<CollectionRecord> => {
  if (image === undefined) return record;
  if (!(image instanceof File)) return { ...record, image };

  const url = await uploadPhoto(image).catch(error => {
    console.error(CONSOLE_ERROR.UPLOAD_IMAGE, error);
    throw new Error(
      UPLOAD_ERRORS.includes(error.message)
        ? error.message
        : TOAST_ERROR.UPLOAD_IMAGE_FAILED,
    );
  });
  return { ...record, image: url };
};

/** 저장했거나 저장하는 중인 기록을 목록에 반영합니다. 아직 올리지 않은 사진은 주소가 없어 뺍니다 */
export const applyRecord = (
  cards: ISupabaseCollectionCafe[],
  { id, cafe: { image, ...record } }: IUpdateCollectionCafeInput,
): ISupabaseCollectionCafe[] =>
  cards.map(card =>
    card.id === id
      ? {
          ...card,
          ...record,
          image:
            image === undefined || image instanceof File ? card.image : image,
        }
      : card,
  );

/**
 * 카드의 기록 저장 훅
 * @description 저장하는 동안의 값은 useCollectionCafes가 목록에 얹어 보여 줍니다. 실패하면 얹은 값만 빠지므로
 * 되돌리는 코드가 없습니다. 차례로 저장하므로(scope) 마지막에 누른 값이 남습니다. 사진도 그 차례에 올립니다.
 */
export function useUpdateCollectionCafe() {
  const queryClient = useQueryClient();

  const userId = useUserStore(state => state.session?.user?.id ?? '');

  const queryKey = collectionCafeQuery.all(userId);
  const mutationKey = collectionCafeQuery.update();

  /** 기다리는 저장이 실패한 항목을 모두 덮는지. 그러면 이번 실패는 화면에 남지 않습니다 */
  const isOverwritten = (failed: IUpdateCollectionCafeInput): boolean => {
    const waitingKeys = queryClient
      .getMutationCache()
      .findAll({ mutationKey, status: 'pending' })
      .map(({ state }) => state.variables as IUpdateCollectionCafeInput)
      .filter(input => input !== failed && input.id === failed.id)
      .flatMap(({ cafe }) => Object.keys(cafe));

    return Object.keys(failed.cafe).every(key => waitingKeys.includes(key));
  };

  const updateCollection = useMutation({
    mutationKey,
    scope: { id: mutationKey[0] },
    /* 기본값이면 오프라인에서 실패하지 않고 멈춰 있습니다. 바로 실패해야 안내할 수 있습니다 */
    networkMode: 'always',
    mutationFn: async ({ id, cafe }: IUpdateCollectionCafeInput) => {
      const record = await toRecord(cafe);
      await updateCollectionCafe(record, id);
      return record;
    },
    onSuccess: (record, { id }) =>
      queryClient.setQueryData<{ data: ISupabaseCollectionCafe[] }>(
        queryKey,
        saved =>
          saved && { data: applyRecord(saved.data, { id, cafe: record }) },
      ),
    onError: (error, input) => {
      console.error(CONSOLE_ERROR.EDIT_COLLECTION_CAFE, error);
      if (isOverwritten(input)) return;
      toast.error(
        UPLOAD_ERRORS.includes(error.message)
          ? error.message
          : TOAST_ERROR.EDIT_COLLECTION,
      );
    },
    /* 저장됐는데 응답만 잃었을 수 있으므로 실패했을 때도 다시 읽습니다. 기다리지는 않습니다 */
    onSettled: () => void queryClient.invalidateQueries({ queryKey }),
  });

  return { updateCollectionCafe: updateCollection.mutateAsync };
}
