import { createServerSupabaseClient } from '@/utils/supabase/server';

export function getImageUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${process.env.NEXT_PUBLIC_STORAGE_BUCKET}/${path}`;
}

/**
 * 이 사용자가 올린 사진이면 Storage 안의 경로를 돌려줍니다
 * @param url DB에 저장된 사진 주소
 * @returns 본인 폴더의 파일이 아니면 null
 */
export function getOwnImagePath(url: string, userId: string): string | null {
  const root = getImageUrl('');
  return url.startsWith(`${root}collection/${userId}/`)
    ? url.slice(root.length)
    : null;
}

/** Supabase Storage 이미지 업로드
 * @description 사용자별 폴더(`collection/{userId}/`)에만 올립니다. Storage 정책이 이 폴더를 본인에게만 열어 둡니다.
 * @param file - 업로드할 파일 (Buffer 형태)
 * @param fileName - 저장할 파일명 (UUID 등 고유값 권장)
 * @param userId - 로그인한 사용자 ID
 * @returns 업로드된 이미지의 Public URL */
export async function uploadImageToStorage(
  file: Buffer,
  fileName: string,
  userId: string,
): Promise<string> {
  const supabase = await createServerSupabaseClient();
  const bucket = process.env.NEXT_PUBLIC_STORAGE_BUCKET;

  if (!bucket) throw new Error('스토리지 버킷이 설정되지 않았습니다.');

  const filePath = `collection/${userId}/${fileName}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      contentType: 'image/webp',
      upsert: false,
    });

  if (error) throw new Error(`이미지 업로드 실패: ${error.message}`);

  return getImageUrl(filePath);
}

/** Supabase Storage에서 이미지 삭제
 * @param filePath - 삭제할 파일 경로 (예: collection/{userId}/abc-123.webp)
 */
export async function deleteImageFromStorage(filePath: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  const bucket = process.env.NEXT_PUBLIC_STORAGE_BUCKET;

  if (!bucket) throw new Error('스토리지 버킷이 설정되지 않았습니다.');

  const { data, error } = await supabase.storage.from(bucket).remove([filePath]);

  if (error) throw new Error(`이미지 삭제 실패: ${error.message}`);
  /* 지울 권한이 없거나 파일이 없으면 오류 없이 빈 목록이 옵니다 */
  if (!data.length) throw new Error('이미지 삭제 실패: 지운 파일이 없습니다');
}
