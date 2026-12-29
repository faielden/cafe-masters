'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpDown, Check, ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useFilterStore } from '@/stores';
import type { TCollectionSort } from '@/stores/filter';
import { MATERIAL_LABELS } from '@/utils/shared/card';
import { formatRatingOption } from '@/utils/shared/collectionView';

export interface ICollectionToolbar {
  onOpenFilterAction: () => void;
}

/** 필터와 정렬 줄. 재질, 지역, 별점 중 무엇을 눌러도 같은 창이 열립니다 */
export default function CollectionToolbar({
  onOpenFilterAction,
}: ICollectionToolbar) {
  const filter = useFilterStore(state => state.collectionFilter);
  const setFilter = useFilterStore(state => state.setCollectionFilter);

  return (
    <div className="flex shrink-0 items-start gap-[7px] px-4 pb-1">
      <div className="flex min-w-0 flex-1 flex-wrap gap-x-[7px]">
        <FilterPill
          label="재질"
          names={filter.materials.map(material => MATERIAL_LABELS[material])}
          onOpenAction={onOpenFilterAction}
          onClearAction={() => setFilter({ ...filter, materials: [] })}
        />
        <FilterPill
          label="지역"
          names={filter.regions}
          onOpenAction={onOpenFilterAction}
          onClearAction={() => setFilter({ ...filter, regions: [] })}
        />
        <FilterPill
          label="별점"
          names={filter.ratings.map(formatRatingOption)}
          onOpenAction={onOpenFilterAction}
          onClearAction={() => setFilter({ ...filter, ratings: [] })}
        />
      </div>
      <SortMenu />
    </div>
  );
}

export interface IFilterPill {
  label: string;
  /** 고른 항목의 이름 */
  names: string[];
  onOpenAction: () => void;
  onClearAction: () => void;
}

/** 고르기 전에는 테두리, 고른 후에는 채운 버튼에 이름과 지우기가 나옵니다 */
function FilterPill({
  label,
  names,
  onOpenAction,
  onClearAction,
}: IFilterPill) {
  const openRef = useRef<HTMLButtonElement>(null);
  const isOn = names.length > 0;
  const [first, ...rest] = names;

  /* 지우기 버튼은 누르는 순간 사라지므로 초점을 옆으로 옮깁니다 */
  const handleClear = () => {
    onClearAction();
    openRef.current?.focus();
  };

  return (
    /* 보이는 높이는 38px이고 누르는 높이는 44px입니다 */
    <div className="flex h-11 min-w-0 items-center">
      <div
        className={cn(
          'flex h-[38px] min-w-0 items-center rounded-[10px] text-[14.5px] font-semibold',
          isOn ? 'bg-cta text-cta-ink' : 'ring-1 ring-hair ring-inset',
        )}
      >
        <button
          ref={openRef}
          type="button"
          aria-haspopup="dialog"
          aria-label={isOn ? `${label} 필터: ${names.join(', ')}` : undefined}
          onClick={onOpenAction}
          className={cn(
            'flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-[10px] pl-3',
            !isOn && 'pr-1.5',
          )}
        >
          <span className="truncate">
            {isOn ? first : label}
            {rest.length > 0 && ` 외 ${rest.length}`}
          </span>
          {!isOn && <ChevronDown aria-hidden className="size-[18px]" />}
        </button>
        {isOn && (
          <button
            type="button"
            aria-label={`${label} 필터 지우기`}
            onClick={handleClear}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px]"
          >
            <X aria-hidden className="size-[18px]" />
          </button>
        )}
      </div>
    </div>
  );
}

const SORT_OPTIONS: {
  value: TCollectionSort;
  label: string;
  description?: string;
}[] = [
  { value: 'latest', label: '최신순' },
  { value: 'oldest', label: '오래된 순' },
  {
    value: 'grade',
    label: '등급 높은 순',
    description: '흑요석부터 운모까지, 그다음 아카이브와 미개봉',
  },
];

/** 버튼 아래에 펼쳐지는 정렬 메뉴 */
function SortMenu() {
  const sort = useFilterStore(state => state.collectionSort);
  const setSort = useFilterStore(state => state.setCollectionSort);

  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const currentRef = useRef<HTMLButtonElement>(null);

  /* 펼치면 고른 항목부터 읽습니다. 초점이 안에 있어야 Esc도 받습니다 */
  useEffect(() => {
    if (isOpen) currentRef.current?.focus();
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    toggleRef.current?.focus();
  };

  const handleSelect = (value: TCollectionSort) => {
    setSort(value);
    close();
  };

  /* 펼쳐 둔 동안 좌우 방향키가 뒤의 카드를 넘기지 않게 합니다 */
  const handleKeyDown = (event: KeyboardEvent) => {
    if (!isOpen) return;
    event.stopPropagation();
    if (event.key === 'Escape') close();
  };

  return (
    <div className="relative shrink-0" onKeyDown={handleKeyDown}>
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={isOpen}
        aria-label={`정렬: ${SORT_OPTIONS.find(({ value }) => value === sort)?.label}`}
        onClick={() => setIsOpen(prev => !prev)}
        className="flex h-11 cursor-pointer items-center gap-[3px] px-0.5 text-[14.5px] font-semibold"
      >
        {SORT_OPTIONS.find(({ value }) => value === sort)?.label}
        <ArrowUpDown aria-hidden className="size-4" />
      </button>

      {isOpen && (
        <>
          {/* 바깥을 누르면 접기만 하고, 뒤의 카드는 눌리지 않습니다 */}
          <div aria-hidden onClick={close} className="fixed inset-0 z-10" />
          <ul className="absolute top-[45px] -right-1 z-10 w-[262px] rounded-[14px] bg-panel p-1.5 shadow-[0_14px_40px_rgba(28,34,51,.32),0_0_0_1px_rgba(28,34,51,.08)]">
            {SORT_OPTIONS.map(({ value, label, description }) => (
              <li key={value}>
                <button
                  ref={value === sort ? currentRef : undefined}
                  type="button"
                  aria-current={value === sort || undefined}
                  onClick={() => handleSelect(value)}
                  className="flex min-h-[50px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-[9px] px-3 py-2 text-left font-semibold aria-[current=true]:bg-ground"
                >
                  <span>
                    {label}
                    {description && (
                      <span className="mt-px block text-[13.5px] leading-[1.4] font-medium text-ink-muted">
                        {description}
                      </span>
                    )}
                  </span>
                  {value === sort && (
                    <Check aria-hidden className="size-5 shrink-0" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
