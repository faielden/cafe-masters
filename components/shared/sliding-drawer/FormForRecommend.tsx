'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useUIStore } from '@/stores';
import { useCreateRecommendationCafe } from '@/hooks/supabase/recommendation/useCreateRecommendationCafe';
import {
  recommendationFormSchema,
  RecommendationFormData,
} from '@/schema/recommendation';
import { RecommendationRowInsert } from '@/actions/supabase/recommendation';
import { TOAST_SUCCESS, TOAST_ERROR } from '@/utils/constants/messages';
import { toast } from 'react-toastify';
import CategoryPicker from '@/components/shared/CategoryPicker';
import Button from '@/components/shared/Button';

export interface IFormForRecommend {
  /** 추천할 카페. id는 장소 ID입니다 */
  cafe: Omit<RecommendationRowInsert, 'categories'>;
  onCloseAction: () => void;
}

export default function FormForRecommend({
  cafe,
  onCloseAction,
}: IFormForRecommend) {
  const isDarkTheme = useUIStore(state => state.isDarkTheme);

  const { createRecommendationCafe } = useCreateRecommendationCafe();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RecommendationFormData>({
    resolver: zodResolver(recommendationFormSchema),
    defaultValues: {
      categories: [],
    },
  });

  const onFormSubmit = async (data: RecommendationFormData) => {
    try {
      await createRecommendationCafe({
        ...cafe,
        categories: JSON.stringify(data.categories),
      });
      toast.success(TOAST_SUCCESS.CREATE_RECOMMENDATION);
      onCloseAction();
    } catch {
      toast.error(TOAST_ERROR.CREATE_RECOMMENDATION);
    }
  };

  const errorStyle = 'text-red-500 text-sm mt-1 block';

  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      className="flex flex-col gap-4 p-2"
    >
      <div className="flex items-center justify-between">
        <p className="text-2xl font-semibold">
          {cafe.name}
        </p>
        <Button
          type="button"
          aria-label="추천 취소 버튼"
          text="Back"
          onClick={onCloseAction}
        />
      </div>

      {/* 카페 정보 표시 */}
      <div
        className={`rounded-lg p-3 ${isDarkTheme ? 'bg-case-dark' : 'bg-case'}`}
      >
        <p
          className={`text-sm ${isDarkTheme ? 'text-gray-400' : 'text-gray-600'}`}
        >
          {cafe.address}
        </p>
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
        {errors.categories && (
          <span className={errorStyle}>{errors.categories.message}</span>
        )}
      </div>

      {/* 제출 버튼 */}
      <Button
        type="submit"
        aria-label="추천 완료 버튼"
        disabled={isSubmitting}
        text={isSubmitting ? '추천 중...' : '추천 완료'}
      />
    </form>
  );
}
