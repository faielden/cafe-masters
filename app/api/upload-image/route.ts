import { NextRequest, NextResponse } from 'next/server';
import { uploadImageToStorage } from '@/utils/supabase/storage';
import { createServerSupabaseClient } from '@/utils/supabase/server';
import { isAllowedImage } from '@/utils/shared/imageType';
import { CONSOLE_ERROR, TOAST_ERROR } from '@/utils/constants/messages';
import sharp from 'sharp';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const MAX_WIDTH = 800;
const WEBP_QUALITY = 75;
const MAX_OUTPUT_SIZE = 500 * 1024; // 500KB
/** 48MP 휴대폰 사진이 들어갑니다 */
const MAX_INPUT_PIXELS = 8192 * 8192;

/* 받는 형식을 여는 기능만 켭니다. 서버 프로세스 전체에 적용됩니다 */
sharp.block({ operation: ['VipsForeignLoad'] });
sharp.unblock({
  operation: ['VipsForeignLoadJpegBuffer', 'VipsForeignLoadPngBuffer', 'VipsForeignLoadWebpBuffer'],
});

/* rotate()는 사진에 적힌 촬영 방향(EXIF)대로 돌립니다. 없으면 세로로 찍은 사진이 누워서 저장됩니다 */
const compress = (buffer: Buffer, quality: number): Promise<Buffer> =>
  sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS })
    .rotate()
    .resize(MAX_WIDTH, null, {
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality, effort: 6 })
    .toBuffer();

/** 저장할 크기가 될 때까지 품질을 낮춰 가며 줄입니다 */
const optimizeImage = async (buffer: Buffer): Promise<Buffer> => {
  let quality = WEBP_QUALITY;
  let optimizedBuffer = await compress(buffer, quality);
  console.log(`✅ 1차 압축 완료: ${(optimizedBuffer.length / 1024).toFixed(2)} KB (품질: ${quality})`);

  while (optimizedBuffer.length > MAX_OUTPUT_SIZE && quality > 40) {
    quality -= 5;
    optimizedBuffer = await compress(buffer, quality);
    console.log(`🔄 재압축: ${(optimizedBuffer.length / 1024).toFixed(2)} KB (품질: ${quality})`);
  }

  console.log(`✨ 최종 압축 완료: ${(optimizedBuffer.length / 1024).toFixed(2)} KB`);
  return optimizedBuffer;
};

export async function POST(request: NextRequest) {
  try {
    /* 로그인한 사용자만 자기 폴더에 올릴 수 있습니다. 파일을 읽기 전에 막습니다 */
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 });

    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') return NextResponse.json({ error: '파일이 없습니다' }, { status: 400 });

    console.log('📤 업로드 정보:', {
      type: file.type,
      originalSize: `${(file.size / 1024).toFixed(2)} KB`
    });

    if (file.size > MAX_FILE_SIZE) return NextResponse.json({ error: TOAST_ERROR.UPLOAD_IMAGE_SIZE }, { status: 400 });

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!isAllowedImage(buffer)) return NextResponse.json({ error: TOAST_ERROR.UPLOAD_IMAGE_TYPE }, { status: 400 });

    const optimizedBuffer = await optimizeImage(buffer).catch(error => {
      console.error(CONSOLE_ERROR.UPLOAD_IMAGE, error);
      return null;
    });

    if (!optimizedBuffer) return NextResponse.json({ error: TOAST_ERROR.UPLOAD_IMAGE_UNREADABLE }, { status: 400 });

    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileName = `${timestamp}-${randomString}.webp`;

    const imageUrl = await uploadImageToStorage(optimizedBuffer, fileName, user.id);

    return NextResponse.json({ url: imageUrl }, { status: 200 });
  } catch (error) {
    console.error(CONSOLE_ERROR.UPLOAD_IMAGE, error);
    return NextResponse.json({ error: TOAST_ERROR.UPLOAD_IMAGE_FAILED }, { status: 500 });
  }
}
