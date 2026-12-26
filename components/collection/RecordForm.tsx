'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'react-toastify';
import CardFace from '@/components/collection/CardFace';
import PhotoField from '@/components/collection/PhotoField';
import Button from '@/components/shared/Button';
import CategoryPicker from '@/components/shared/CategoryPicker';
import { FieldError, FieldLabel } from '@/components/shared/Field';
import InputField from '@/components/shared/InputField';
import ScreenHeader from '@/components/shared/ScreenHeader';
import { StarsInput } from '@/components/shared/Stars';
import TextAreaField from '@/components/shared/TextAreaField';
import { useUpdateCollectionCafe } from '@/hooks/supabase/collection';
import { cn } from '@/lib/cn';
import { APP_PATHS, INTERNAL_PATHS } from '@/lib/paths';
import {
  collectionFormSchema,
  type CollectionFormData,
} from '@/schema/collection';
import { useRecordStore } from '@/stores/record';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import {
  CONSOLE_ERROR,
  TOAST_ERROR,
  TOAST_SUCCESS,
} from '@/utils/constants/messages';
import { goBack } from '@/utils/shared/navigation';

const COMMENT_MAX = 500;

export interface IRecordForm {
  card: ISupabaseCollectionCafe;
}

/**
 * 카드의 기록 입력
 * @description 별점만 필수입니다. 고른 별점과 사진은 위쪽 카드와 데스크톱의 오른쪽 카드에 바로 보입니다.
 * 사진은 저장을 누를 때만 올립니다.
 */
export default function RecordForm({ card }: IRecordForm) {
  const setDraft = useRecordStore(state => state.setDraft);
  const { updateCollectionCafe } = useUpdateCollectionCafe();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CollectionFormData>({
    resolver: zodResolver(collectionFormSchema),
    defaultValues: {
      ratings: card.ratings ?? 0,
      comment: card.comment ?? '',
      eaten_menus: card.eaten_menus ?? '',
      categories: card.categories ?? [],
      image: card.image,
    },
  });
  const [ratings, image] = useWatch({ control, name: ['ratings', 'image'] });

  /** 새로 고른 파일의 미리보기 주소 */
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const previewUrl = image instanceof File ? fileUrl : image;

  useEffect(
    () => () => {
      if (fileUrl) URL.revokeObjectURL(fileUrl);
    },
    [fileUrl],
  );

  useEffect(() => {
    setDraft({ cardId: card.id, ratings, image: previewUrl });
  }, [setDraft, card.id, ratings, previewUrl]);

  /* 남아 있으면 다음에 이 카드를 열 때 저장하지 않은 별점이 보입니다 */
  useEffect(() => () => setDraft(null), [setDraft]);

  /** 마지막으로 올린 파일. 기록 저장에 실패해 다시 누르면 같은 사진을 또 올리지 않습니다 */
  const [uploaded, setUploaded] = useState<{ file: File; url: string } | null>(
    null,
  );

  const uploadPhoto = async (file: File): Promise<string> => {
    if (uploaded?.file === file) return uploaded.url;

    const body = new FormData();
    body.append('file', file);
    const response = await fetch(INTERNAL_PATHS.API_UPLOAD_IMAGE, {
      method: 'POST',
      body,
    });
    if (!response.ok) throw new Error(await response.text());

    const { url } = await response.json();
    setUploaded({ file, url });
    return url;
  };

  const handleSave = async ({ image, ...record }: CollectionFormData) => {
    let imageUrl: string | null;
    try {
      imageUrl = image instanceof File ? await uploadPhoto(image) : image;
    } catch (error) {
      console.error(CONSOLE_ERROR.UPLOAD_IMAGE, error);
      toast.error(TOAST_ERROR.UPLOAD_IMAGE_FAILED);
      return;
    }

    try {
      await updateCollectionCafe({
        id: card.id,
        cafe: {
          ...record,
          ...(imageUrl !== card.image && { image: imageUrl }),
        },
      });
    } catch {
      /* 안내는 훅이 합니다. 입력한 내용은 그대로 남습니다 */
      return;
    }

    toast.success(TOAST_SUCCESS.EDIT_COLLECTION);
    /* 저장하는 동안 이미 다른 화면으로 나갔으면 한 번 더 뒤로 가지 않습니다 */
    if (window.location.pathname === APP_PATHS.COLLECTION_RECORD(card.id))
      goBack(APP_PATHS.COLLECTION_DETAIL(card.id));
  };

  return (
    <form
      noValidate
      aria-label={`${card.name} 기록`}
      onSubmit={handleSubmit(handleSave)}
      className="flex min-h-0 flex-1 flex-col"
    >
      <ScreenHeader
        title="기록"
        onBackAction={() => goBack(APP_PATHS.COLLECTION_DETAIL(card.id))}
      />

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pt-0.5 pb-6">
        <div className="flex shrink-0 items-center gap-4">
          <div className={cn('shrink-0', previewUrl ? 'w-[90px]' : 'w-[52px]')}>
            <CardFace
              card={{ ...card, ratings, image: previewUrl }}
              band="none"
            />
          </div>
          <p className="min-w-0 text-lg font-bold tracking-[-.015em]">
            {card.name}
          </p>
        </div>

        <div>
          <FieldLabel id="record-ratings" requirement="required">
            별점
          </FieldLabel>
          <Controller
            name="ratings"
            control={control}
            render={({ field }) => (
              <StarsInput
                ref={field.ref}
                value={field.value}
                onChangeAction={value => {
                  if (!isSubmitting) field.onChange(value);
                }}
                labelledBy="record-ratings"
                errorId={errors.ratings && 'record-ratings-error'}
                isInvalid={!!errors.ratings}
                isRequired
                className="-ml-1.5"
              />
            )}
          />
          <FieldError id="record-ratings-error">
            {errors.ratings?.message}
          </FieldError>
        </div>

        <Controller
          name="comment"
          control={control}
          render={({ field }) => (
            <TextAreaField
              {...field}
              label="코멘트"
              requirement="optional"
              maxCount={COMMENT_MAX}
              disabled={isSubmitting}
              isError={errors.comment?.message}
            />
          )}
        />

        <Controller
          name="eaten_menus"
          control={control}
          render={({ field }) => (
            <InputField
              {...field}
              label="먹은 메뉴"
              requirement="optional"
              disabled={isSubmitting}
              isError={errors.eaten_menus?.message}
            />
          )}
        />

        <div>
          <FieldLabel id="record-categories" requirement="optional">
            분위기
          </FieldLabel>
          <Controller
            name="categories"
            control={control}
            render={({ field }) => (
              <CategoryPicker
                labelledBy="record-categories"
                selectedCategories={field.value}
                setSelectedCategoriesAction={value => {
                  if (!isSubmitting) field.onChange(value);
                }}
              />
            )}
          />
        </div>

        <Controller
          name="image"
          control={control}
          render={({ field }) => (
            <PhotoField
              previewUrl={previewUrl}
              isPending={isSubmitting}
              onChangeAction={file => {
                setFileUrl(file && URL.createObjectURL(file));
                field.onChange(file);
              }}
            />
          )}
        />
      </div>

      <footer className="shrink-0 border-t border-line/60 bg-tabbar px-5 pt-3.5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <Button
          type="submit"
          text="저장"
          isPending={isSubmitting}
          pendingText="저장하는 중…"
        />
      </footer>
    </form>
  );
}
