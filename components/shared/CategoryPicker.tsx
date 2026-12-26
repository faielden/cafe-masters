'use client';

import Chip from '@/components/shared/Chip';
import type { ICategorySelector } from '@/types/shared/form';
import { CATEGORIES } from '@/utils/constants/categories';

export interface ICategoryPicker extends ICategorySelector {
  /** 라벨(FieldLabel)의 id. 없으면 '분위기'로 읽습니다 */
  labelledBy?: string;
}

/** 카페의 분위기 고르기. 여러 개를 고를 수 있습니다 */
export default function CategoryPicker({
  selectedCategories,
  setSelectedCategoriesAction,
  labelledBy,
}: ICategoryPicker) {
  const toggleCategory = (category: string) =>
    setSelectedCategoriesAction(
      selectedCategories.includes(category)
        ? selectedCategories.filter(selected => selected !== category)
        : [...selectedCategories, category],
    );

  return (
    <div
      role="group"
      aria-label={labelledBy ? undefined : '분위기'}
      aria-labelledby={labelledBy}
      className="flex flex-wrap gap-2"
    >
      {CATEGORIES.map(category => (
        <Chip
          key={category}
          isOn={selectedCategories.includes(category)}
          onClick={() => toggleCategory(category)}
        >
          {category}
        </Chip>
      ))}
    </div>
  );
}
