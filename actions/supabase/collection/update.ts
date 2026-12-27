'use server';

import { createServerSupabaseClient } from '@/utils/supabase/server';
import {
  collectionRecordSchema,
  type CollectionRecord,
} from '@/schema/collection';
import { CONSOLE_ERROR } from '@/utils/constants/messages';
import {
  deleteImageFromStorage,
  getDeletableImagePath,
  getOwnImagePath,
} from '@/utils/supabase/storage';

/**
 * 카드의 기록 수정
 * @description 별점, 코멘트, 먹은 메뉴, 분위기, 사진만 저장합니다. 사진을 바꾸거나 지우면 옛 파일도 지웁니다.
 * @param cafe 바꿀 기록. 넣지 않은 항목은 그대로 둡니다
 * @param id 카드 ID
 */
export async function updateCollectionCafe(
  cafe: CollectionRecord,
  id: number,
): Promise<boolean> {
  if (!id) throw new Error('기록을 저장할 카드 ID가 유효하지 않습니다.');

  const record = collectionRecordSchema.safeParse(cafe);
  if (!record.success)
    throw new Error(`저장할 기록이 유효하지 않습니다: ${record.error.message}`);

  const { ratings, comment, eaten_menus, categories, image } = record.data;

  const supabase = await createServerSupabaseClient();
  const user = await supabase.auth.getUser();

  if (!user?.data?.user) throw new Error('로그인이 필요합니다.');

  const user_id = user.data.user.id;
  if (image && !getOwnImagePath(image, user_id))
    throw new Error('본인이 올린 사진만 저장할 수 있습니다.');

  /* 저장한 후에는 옛 사진의 주소를 알 수 없으므로 먼저 읽습니다 */
  let previousImage: string | null = null;

  if (image !== undefined) {
    const { data, error: selectError } = await supabase
      .from('collection')
      .select('image')
      .eq('id', id)
      .eq('user_id', user_id)
      .single();

    if (selectError)
      throw new Error(`카드를 불러오지 못했습니다: ${selectError.message}`);

    previousImage = data.image;
  }

  const { data: updated, error } = await supabase
    .from('collection')
    .update({
      ratings,
      comment,
      eaten_menus,
      categories: categories && JSON.stringify(categories),
      image,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', user_id)
    .select('id');

  if (error) throw new Error(`기록 저장에 실패했습니다: ${error.message}`);
  /* 카드가 없어도 오류는 나지 않습니다 */
  if (!updated.length)
    throw new Error('기록 저장에 실패했습니다: 카드가 없습니다.');

  /* 기록은 이미 저장됐으므로 옛 파일을 지우지 못해도 실패로 보지 않습니다 */
  const previousPath =
    previousImage && getDeletableImagePath(previousImage, user_id);
  /* 주소의 표기만 다르고 같은 파일이면 방금 저장한 사진입니다 */
  const isKept =
    !!image && getDeletableImagePath(image, user_id) === previousPath;

  if (previousPath && !isKept)
    await deleteImageFromStorage(previousPath).catch(deleteError =>
      console.error(CONSOLE_ERROR.DELETE_IMAGE, deleteError),
    );

  return true;
}
