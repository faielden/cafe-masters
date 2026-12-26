'use client';

import { useRef } from 'react';
import { ChevronLeft, Search, X } from 'lucide-react';
import { useFilterStore } from '@/stores';

export interface ICollectionSearchBar {
  onCloseAction: () => void;
}

/** 카드 이름으로 찾는 입력칸. 적는 대로 목록이 걸러집니다 */
export default function CollectionSearchBar({
  onCloseAction,
}: ICollectionSearchBar) {
  const keyword = useFilterStore(state => state.collectionKeyword);
  const setKeyword = useFilterStore(state => state.setCollectionKeyword);

  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = () => {
    setKeyword('');
    inputRef.current?.focus();
  };

  return (
    <div className="flex shrink-0 items-center gap-0.5 pt-1.5 pr-4 pb-2.5 pl-2">
      <button
        type="button"
        aria-label="찾기 닫기"
        onClick={onCloseAction}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center"
      >
        <ChevronLeft aria-hidden strokeWidth={1.8} />
      </button>
      <div className="relative min-w-0 flex-1">
        <Search
          aria-hidden
          strokeWidth={1.8}
          className="pointer-events-none absolute top-1/2 left-3.5 size-[21px] -translate-y-1/2 text-ink-muted"
        />
        {/* 카드를 보고 돌아왔을 때는 찾은 카드가 먼저 보이도록 키보드를 띄우지 않습니다 */}
        <input
          ref={inputRef}
          type="search"
          aria-label="카드 이름으로 찾기"
          placeholder="카드 이름으로 찾기"
          enterKeyHint="search"
          autoFocus={!keyword}
          value={keyword}
          onChange={event => setKeyword(event.target.value)}
          className="h-12 w-full appearance-none rounded-full bg-field pr-12 pl-[46px] text-base text-ink ring-[1.5px] ring-cta ring-inset placeholder:text-ink-muted focus:ring-2 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {keyword && (
          <button
            type="button"
            aria-label="검색어 지우기"
            onClick={handleClear}
            className="absolute top-0.5 right-1 flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-muted"
          >
            <X aria-hidden strokeWidth={1.8} className="size-[21px]" />
          </button>
        )}
      </div>
    </div>
  );
}
