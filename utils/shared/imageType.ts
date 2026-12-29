const JPEG = [0xff, 0xd8, 0xff];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
/* WebP는 'RIFF', 파일 크기(4바이트), 'WEBP' 순서로 시작합니다 */
const RIFF = [0x52, 0x49, 0x46, 0x46];
const WEBP = [0x57, 0x45, 0x42, 0x50];

const hasBytes = (file: Uint8Array, bytes: number[], start = 0): boolean =>
  bytes.every((byte, index) => file[start + index] === byte);

/**
 * 받는 사진(JPEG, PNG, WebP)인지 파일의 첫 바이트로 봅니다
 * @description 파일 이름과 file.type은 내용과 다를 수 있어 보지 않습니다.
 */
export const isAllowedImage = (file: Uint8Array): boolean =>
  hasBytes(file, JPEG) ||
  hasBytes(file, PNG) ||
  (hasBytes(file, RIFF) && hasBytes(file, WEBP, 8));
