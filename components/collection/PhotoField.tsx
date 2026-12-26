'use client';

import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import Image from 'next/image';
import { ImageIcon } from 'lucide-react';
import Button from '@/components/shared/Button';
import { FieldError, FieldLabel } from '@/components/shared/Field';
import { TOAST_ERROR } from '@/utils/constants/messages';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export interface IPhotoField {
  /** 저장된 사진 또는 새로 고른 사진의 주소. 없으면 null입니다 */
  previewUrl: string | null;
  /** 새로 고른 파일, 지웠으면 null */
  onChangeAction: (file: File | null) => void;
  /** 저장하는 중 */
  isPending: boolean;
}

/** 카드에 넣을 사진 고르기, 바꾸기, 지우기. 파일을 끌어다 놓을 수도 있습니다 */
export default function PhotoField({
  previewUrl,
  onChangeAction,
  isPending,
}: IPhotoField) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pickRef = useRef<HTMLButtonElement>(null);

  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file || isPending) return;
    if (file.size > MAX_FILE_SIZE)
      return setError(TOAST_ERROR.UPLOAD_IMAGE_SIZE);
    if (!ALLOWED_TYPES.includes(file.type))
      return setError(TOAST_ERROR.UPLOAD_IMAGE_TYPE);

    setError(null);
    onChangeAction(file);
  };

  const handleInputChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    handleFile(target.files?.[0]);
    /* 비워 두지 않으면 지운 후 같은 파일을 다시 고를 수 없습니다 */
    target.value = '';
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    handleFile(event.dataTransfer.files[0]);
  };

  const openPicker = () => {
    if (!isPending) inputRef.current?.click();
  };

  /* 지우기 버튼은 누르는 순간 사라지므로 초점을 고르기 버튼으로 옮깁니다 */
  const handleRemove = () => {
    setError(null);
    onChangeAction(null);
    pickRef.current?.focus();
  };

  return (
    <div onDragOver={event => event.preventDefault()} onDrop={handleDrop}>
      <FieldLabel requirement="optional">사진</FieldLabel>
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_TYPES.join()}
        aria-label="사진 파일"
        onChange={handleInputChange}
        className="hidden"
      />

      <button
        ref={pickRef}
        type="button"
        aria-describedby={error ? 'photo-error' : undefined}
        onClick={openPicker}
        className="flex w-full cursor-pointer items-center gap-3.5 rounded-[10px] bg-field p-3.5 text-left font-semibold ring-1 ring-hair ring-inset"
      >
        {previewUrl ? (
          <span className="relative h-14 w-[74px] shrink-0 overflow-hidden rounded-[7px]">
            <Image
              src={previewUrl}
              alt=""
              fill
              sizes="74px"
              className="object-cover"
            />
          </span>
        ) : (
          <ImageIcon
            aria-hidden
            strokeWidth={1.5}
            className="size-[30px] shrink-0 text-ink-muted"
          />
        )}
        <span>
          {previewUrl ? '사진을 넣었습니다' : '사진 고르기'}
          <span className="block text-sm font-medium text-ink-muted">
            {previewUrl
              ? '카드에 맞게 가운데를 잘라 보여 줍니다'
              : '카드 가운데에 들어갑니다. 2MB 이하'}
          </span>
        </span>
      </button>

      {previewUrl && (
        <div className="mt-[9px] flex gap-2">
          <Button
            variant="line"
            text="바꾸기"
            ariaLabel="사진 바꾸기"
            isPending={isPending}
            customClassName="h-11 text-[15.5px]"
            onClick={openPicker}
          />
          <Button
            variant="line"
            text="지우기"
            ariaLabel="사진 지우기"
            isPending={isPending}
            customClassName="h-11 text-[15.5px]"
            onClick={handleRemove}
          />
        </div>
      )}
      <FieldError id="photo-error">{error}</FieldError>
    </div>
  );
}
