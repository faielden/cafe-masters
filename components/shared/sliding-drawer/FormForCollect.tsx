'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useUIStore } from '@/stores';
import { collectionFormSchema, CollectionFormData } from '@/schema/collection';
import { useUpdateCollectionCafe } from '@/hooks/supabase/collection/useUpdateCollectionCafe';
import { CONSOLE_ERROR, TOAST_ERROR, TOAST_SUCCESS } from '@/utils/constants/messages';
import { toast } from 'react-toastify';
import InputField from '@/components/shared/InputField';
import CategoryPicker from '@/components/shared/CategoryPicker';
import { StarsInput } from '@/components/shared/Stars';
import FileUploadField from '@/components/shared/sliding-drawer/FileUploadField';
import Button from '@/components/shared/Button';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';

export interface IFormForCollect {
  card: ISupabaseCollectionCafe;
  onCloseAction: () => void;
}

/**
 * 수집한 카드의 기록·별점·사진 수정 폼
 * @description 새 수집은 폼 없이 1탭으로 합니다(CollectButton). 이 폼은 컬렉션 상세의 수정에서만 열립니다.
 */
export default function FormForCollect({
  card,
  onCloseAction,
}: IFormForCollect) {
  const isDarkTheme = useUIStore(state => state.isDarkTheme);

  const { updateCollectionCafe } = useUpdateCollectionCafe();

  const [isUploading, setIsUploading] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CollectionFormData>({
    resolver: zodResolver(collectionFormSchema),
    defaultValues: {
      rating: card.ratings || 0,
      categories: card.categories || [],
      comment: card.comment || '',
      eaten_menus: card.eaten_menus || '',
      pros: '',
      cons: '',
      customImage: undefined,
    },
  });

  // 이미지 업로드 핸들러
  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || TOAST_ERROR.UPLOAD_IMAGE_FAILED);
      }

      const { url } = await response.json();
      return url;
    } catch (error) {
      console.error(CONSOLE_ERROR.UPLOAD_IMAGE, error);
      toast.error(
        error instanceof Error
          ? error.message
          : TOAST_ERROR.UPLOAD_IMAGE_FAILED,
      );
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  // 수정 핸들러
  const onFormSubmit = async (data: CollectionFormData) => {
    // 커스텀 이미지 업로드 처리
    let uploadedImageUrl: string | null = null;
    if (data.customImage) {
      uploadedImageUrl = await uploadImage(data.customImage);
      if (!uploadedImageUrl) return; // 업로드 실패시 중단
    }

    const updateData = {
      ratings: data.rating,
      categories: JSON.stringify(data.categories),
      comment: data.comment,
      eaten_menus: data.eaten_menus,
      // 새로 올리지 않으면 기존 사진을 유지합니다
      image: uploadedImageUrl ?? card.image,
    };

    try {
      await updateCollectionCafe({ id: card.id, cafe: updateData });
      toast.success(TOAST_SUCCESS.EDIT_COLLECTION);
      onCloseAction();
    } catch (error) {
      console.error(CONSOLE_ERROR.EDIT_COLLECTION_CAFE, error);
      toast.error(
        error instanceof Error
          ? error.message
          : TOAST_ERROR.EDIT_COLLECTION,
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      className="flex flex-col gap-4 p-2"
    >
      <div className="flex items-center justify-between">
        <p className="text-2xl font-semibold">
          {card.name}
        </p>
        <Button
          type="button"
          aria-label="카드 수정 취소 버튼"
          text="Back"
          onClick={onCloseAction}
        />
      </div>

      {/* 별점 선택 */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">별점 매기기</span>
          <Controller
            name="rating"
            control={control}
            render={({ field }) => (
              <StarsInput
                ariaLabel="별점"
                value={field.value}
                onChangeAction={field.onChange}
              />
            )}
          />
        </div>
        {errors.rating && (
          <span className="mt-1 block text-sm text-red-500">
            {errors.rating.message}
          </span>
        )}
      </div>

      {/* 이미지 업로드 섹션 */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold">커스텀 이미지</span>
          <p
            className={`text-xs ${isDarkTheme ? 'text-white' : 'text-text-primary'}`}
          >
            사용하고 싶은 이미지가 있다면 업로드 해주세요
          </p>
        </div>

        <Controller
          name="customImage"
          control={control}
          render={() => (
            <FileUploadField
              onFileSelectAction={file =>
                setValue('customImage', file || undefined)
              }
              disabled={isSubmitting || isUploading}
            />
          )}
        />
      </div>

      {/* 카테고리 선택 */}
      <div className="flex flex-col gap-2">
        <Controller
          name="categories"
          control={control}
          render={({ field }) => (
            <CategoryPicker
              selectedCategories={field.value}
              setSelectedCategoriesAction={field.onChange}
            />
          )}
        />
      </div>

      {/* 코멘트 입력 */}
      <Controller
        name="comment"
        control={control}
        render={({ field }) => (
          <InputField
            {...field}
            id="comment"
            type="text"
            label="코멘트"
            dataTestId="comment-input"
            placeholder="*코멘트"
            disabled={isSubmitting}
            isError={errors.comment?.message}
          />
        )}
      />

      {/* 먹은 메뉴 입력 */}
      <Controller
        name="eaten_menus"
        control={control}
        render={({ field }) => (
          <InputField
            {...field}
            id="eaten_menus"
            type="text"
            label="먹은 메뉴"
            dataTestId="eaten-menus-input"
            placeholder="*먹은 메뉴"
            disabled={isSubmitting}
            isError={errors.eaten_menus?.message}
          />
        )}
      />

      {/* 제출 버튼 */}
      <Button
        type="submit"
        aria-label="카드 수정 완료 버튼"
        dataTestId="button-submit-collect"
        disabled={isSubmitting || isUploading}
        text={
          isUploading
            ? '이미지 업로드 중...'
            : isSubmitting
              ? '수정 중...'
              : '완료'
        }
      />
    </form>
  );
}
