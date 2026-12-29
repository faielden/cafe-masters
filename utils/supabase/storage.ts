import { createServerSupabaseClient } from '@/utils/supabase/server';

export function getImageUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${process.env.NEXT_PUBLIC_STORAGE_BUCKET}/${path}`;
}

/**
 * 이 사용자가 올린 사진이면 Storage 안의 경로를 돌려줍니다
 * @description 새로 저장할 사진을 받아도 되는지 볼 때 씁니다. 지울 사진은 getDeletableImagePath로 봅니다.
 * @param url 저장할 사진 주소
 * @returns 본인 폴더의 파일이 아니면 null
 */
export function getOwnImagePath(url: string, userId: string): string | null {
  const root = getImageUrl('');
  return url.startsWith(`${root}collection/${userId}/`)
    ? url.slice(root.length)
    : null;
}

/** 업로드가 짓는 이름. 영문, 숫자, 하이픈뿐이라 주소의 이름과 Storage의 이름이 같은 글자입니다 */
const IMAGE_FILE_NAME = /^[\w-]+\.webp$/;

/**
 * 카드에서 뺀 사진 가운데 지울 수 있는 파일이면 Storage 안의 경로를 돌려줍니다
 * @description 본인 폴더의 파일과, 사용자별 폴더가 생기기 전에 `collection/` 바로 아래에 올린 파일입니다.
 * 옛 경로에는 사용자 ID가 없어 누가 올렸는지 여기서 알 수 없습니다. 남의 파일은 Storage 정책(owner_id)이 막습니다.
 * 그래서 새로 저장할 사진을 검사하는 데 쓰면 안 됩니다.
 * @param url DB에 저장돼 있던 사진 주소
 * @returns 그 외의 파일이거나 다른 주소면 null
 */
export function getDeletableImagePath(
  url: string,
  userId: string,
): string | null {
  if (!URL.canParse(url)) return null;

  /* 버킷 이름의 공백이 주소에 그대로 있든 %20이든 같게 봅니다. '..'도 여기서 풀립니다 */
  const { href } = new URL(url);
  const { href: root } = new URL(getImageUrl(''));
  if (!href.startsWith(root)) return null;

  const path = href.slice(root.length);
  const isDeletable = ['collection/', `collection/${userId}/`].some(
    folder =>
      path.startsWith(folder) &&
      IMAGE_FILE_NAME.test(path.slice(folder.length)),
  );
  return isDeletable ? path : null;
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
 * @description 반드시 사용자 권한의 클라이언트로 지웁니다. 남의 파일을 막는 것은 Storage 정책뿐이라,
 * 관리자 클라이언트로 지우면 옛 경로의 남의 사진까지 지워집니다.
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
