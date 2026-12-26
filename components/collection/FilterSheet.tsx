'use client';

import { useId, useState, type ReactNode } from 'react';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import Chip from '@/components/shared/Chip';
import { useFilterStore } from '@/stores';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import { MATERIAL_LABELS } from '@/utils/shared/card';
import {
  EMPTY_FILTER,
  filterCards,
  formatRatingOption,
  getFilterOptions,
  hasFilter,
} from '@/utils/shared/collectionView';

export interface IFilterSheet {
  isOpen: boolean;
  onCloseAction: () => void;
  /** 전체 컬렉션 */
  cards: ISupabaseCollectionCafe[];
}

const toggle = <T,>(values: T[], value: T): T[] =>
  values.includes(value)
    ? values.filter(item => item !== value)
    : [...values, value];

/** 필터 창. 고른 값은 '○장 보기'를 눌러야 목록에 적용됩니다 */
export default function FilterSheet({
  isOpen,
  onCloseAction,
  cards,
}: IFilterSheet) {
  const filter = useFilterStore(state => state.collectionFilter);
  const setFilter = useFilterStore(state => state.setCollectionFilter);

  /* 열 때마다 목록에 적용된 필터에서 시작합니다 */
  const [draft, setDraft] = useState(filter);
  const [wasOpen, setWasOpen] = useState(false);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    setDraft(filter);
  }

  const options = getFilterOptions(cards);
  const count = filterCards(cards, draft).length;

  const handleApply = () => {
    setFilter(draft);
    onCloseAction();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onCloseAction={onCloseAction}
      title="필터"
      action={{
        text: '모두 지우기',
        onClick: () => setDraft(EMPTY_FILTER),
        isDisabled: !hasFilter(draft),
      }}
      footer={
        <Button
          text={`${count}장 보기`}
          disabled={!count}
          onClick={handleApply}
        />
      }
    >
      <FilterGroup title="재질">
        {options.materials.map(({ value, count }) => (
          <Chip
            key={value}
            swatch={value}
            count={count}
            isOn={draft.materials.includes(value)}
            onClick={() =>
              setDraft({ ...draft, materials: toggle(draft.materials, value) })
            }
          >
            {MATERIAL_LABELS[value]}
          </Chip>
        ))}
      </FilterGroup>

      <FilterGroup title="지역">
        {options.regions.map(({ value, count }) => (
          <Chip
            key={value}
            count={count}
            isOn={draft.regions.includes(value)}
            onClick={() =>
              setDraft({ ...draft, regions: toggle(draft.regions, value) })
            }
          >
            {value}
          </Chip>
        ))}
      </FilterGroup>

      <FilterGroup title="별점">
        {options.ratings.map(({ value, count }) => (
          <Chip
            key={value}
            count={count}
            isOn={draft.ratings.includes(value)}
            onClick={() =>
              setDraft({ ...draft, ratings: toggle(draft.ratings, value) })
            }
          >
            {formatRatingOption(value)}
          </Chip>
        ))}
      </FilterGroup>
    </BottomSheet>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const titleId = useId();

  return (
    <div role="group" aria-labelledby={titleId}>
      <h3 id={titleId} className="pt-2.5 pb-2 text-[15px] font-[650]">
        {title}
      </h3>
      <div className="flex flex-wrap gap-2 pb-2">{children}</div>
    </div>
  );
}
