'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import CategoryPicker from '@/components/shared/CategoryPicker';
import { FieldError } from '@/components/shared/Field';
import { useCreateRecommendationCafe } from '@/hooks/supabase/recommendation';
import { useOverlay } from '@/hooks/ui/useOverlay';
import {
  recommendationFormSchema,
  type RecommendationFormData,
} from '@/schema/recommendation';
import type { IPlace } from '@/types/shared/place';
import { TOAST_SUCCESS } from '@/utils/constants/messages';

/** 추천에 추가할 카페의 분위기를 고르는 창(?overlay=recommend). 관리자만 씁니다 */
export default function RecommendSheet({ place }: { place: IPlace }) {
  const { overlay, closeOverlay } = useOverlay();
  const { createRecommendationCafe } = useCreateRecommendationCafe();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RecommendationFormData>({
    resolver: zodResolver(recommendationFormSchema),
    defaultValues: { categories: [] },
  });

  const handleClose = () => {
    reset();
    closeOverlay();
  };

  const submit = handleSubmit(async ({ categories }) => {
    const { placeId, name, address, coordX, coordY } = place;
    try {
      await createRecommendationCafe({
        id: Number(placeId),
        name,
        address,
        coordX,
        coordY,
        categories: JSON.stringify(categories),
      });
      toast.success(TOAST_SUCCESS.CREATE_RECOMMENDATION);
      handleClose();
    } catch {
      /* 실패 안내는 훅이 합니다. 고른 분위기는 남겨 다시 누를 수 있습니다 */
    }
  });

  return (
    <BottomSheet
      isOpen={overlay === 'recommend'}
      onCloseAction={handleClose}
      title="추천에 추가"
      footer={
        <Button
          text="추천하기"
          pendingText="추천하는 중…"
          isPending={isSubmitting}
          onClick={submit}
        />
      }
    >
      <p className="pb-4 text-base text-ink-muted">
        {place.name}의 분위기를 골라 주세요.
      </p>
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
      <FieldError id="recommend-error">
        {errors.categories && '분위기를 하나 이상 골라 주세요'}
      </FieldError>
    </BottomSheet>
  );
}
