'use client';

import { useState, type FormEvent, type MouseEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronLeft, Search, X } from 'lucide-react';
import { openCafe } from '@/components/map/cafeNavigation';
import { PlaceListSkeleton } from '@/components/map/MapPanelSkeleton';
import PlaceRow from '@/components/map/PlaceRow';
import Button from '@/components/shared/Button';
import StateMessage from '@/components/shared/StateMessage';
import { useMapPlaces } from '@/hooks/kakao-map/useMapPlaces';
import { useSearchCafes } from '@/hooks/kakao-map/useSearchCafes';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { APP_PATHS } from '@/lib/paths';
import { toBlankPin, toPin } from '@/utils/kakao-map/pin';
import { goBack, replacePath } from '@/utils/shared/navigation';

function SearchResults({ keyword }: { keyword: string }) {
  const { coords } = useCurrentLocation();
  const { cafes, isPending, isError, refetch } = useSearchCafes(
    keyword,
    coords,
  );
  const { allPlaces } = useMapPlaces();

  if (isPending) return <PlaceListSkeleton />;

  if (isError)
    return (
      <StateMessage
        title="검색하지 못했습니다"
        description="네트워크 연결을 확인하고 다시 시도해 주세요."
        onRetryAction={refetch}
      />
    );

  if (!cafes.length)
    return (
      <StateMessage
        title="찾는 카페가 없습니다"
        description="이름의 일부만 입력해 보세요. 카카오맵에 카페로 등록된 곳만 나옵니다."
      >
        <Button
          variant="line"
          text="지도로 돌아가기"
          onClick={() => replacePath(APP_PATHS.MAP)}
        />
      </StateMessage>
    );

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-[22px] pb-3">
      <p role="status" className="py-1.5 text-[15px] text-ink-muted">
        {coords ? '가까운 순으로 ' : ''}
        {cafes.length}곳
      </p>
      <ul>
        {cafes.map(cafe => {
          const saved = allPlaces.find(
            ({ place }) => place.placeId === cafe.placeId,
          );
          return (
            <PlaceRow
              key={cafe.placeId}
              pin={saved ? toPin(saved) : toBlankPin(cafe)}
              distance={cafe.distance}
              onClick={() => openCafe(cafe)}
            />
          );
        })}
      </ul>
    </div>
  );
}

/** 이름으로 찾기(/map/search). 검색어는 주소의 ?q=에 남아 결과에서 카페에 다녀와도 그대로입니다 */
export default function MapSearch() {
  const keyword = useSearchParams().get('q') ?? '';
  const [draft, setDraft] = useState(keyword);

  /* 뒤로 가기로 검색어가 바뀌면 입력칸도 맞춥니다 */
  const [previousKeyword, setPreviousKeyword] = useState(keyword);
  if (keyword !== previousKeyword) {
    setPreviousKeyword(keyword);
    setDraft(keyword);
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    replacePath(APP_PATHS.MAP_SEARCH(draft.trim()));
    /* 휴대폰의 자판이 결과를 가리지 않게 합니다 */
    event.currentTarget.querySelector('input')?.blur();
  };

  const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
    setDraft('');
    event.currentTarget.form?.querySelector('input')?.focus();
  };

  return (
    <div className="pointer-events-auto flex min-h-0 flex-1 flex-col bg-ground">
      <form
        role="search"
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-0.5 py-1.5 pr-4 pl-1.5"
      >
        <button
          type="button"
          aria-label="뒤로 가기"
          onClick={() => goBack(APP_PATHS.MAP)}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center"
        >
          <ChevronLeft aria-hidden strokeWidth={1.8} />
        </button>
        <div className="flex h-[50px] min-w-0 flex-1 items-center rounded-full bg-field px-1 text-ink-muted ring-1 ring-hair ring-inset focus-within:ring-2 focus-within:ring-cta">
          <button
            type="submit"
            aria-label="찾기"
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center"
          >
            <Search aria-hidden strokeWidth={1.8} className="size-5" />
          </button>
          <input
            type="text"
            aria-label="카페 이름"
            placeholder="카페 이름으로 찾기"
            enterKeyHint="search"
            autoComplete="off"
            autoFocus={!keyword}
            value={draft}
            onChange={({ target }) => setDraft(target.value)}
            className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted"
          />
          {draft && (
            <button
              type="button"
              aria-label="검색어 지우기"
              onClick={handleClear}
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center"
            >
              <X aria-hidden strokeWidth={1.8} className="size-5" />
            </button>
          )}
        </div>
      </form>
      {keyword && <SearchResults keyword={keyword} />}
    </div>
  );
}
