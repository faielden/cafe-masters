'use client';

import { useState } from 'react';
import { notFound } from 'next/navigation';
import PackOpeningModal from '@/components/opening/PackOpeningModal';
import Button from '@/components/shared/Button';
import { useUIStore } from '@/stores/ui';
import { MATERIAL_LABELS } from '@/utils/shared/card';
import type { ICardFace } from '@/utils/shared/cardFace';
import {
  LABRADORITE_MATERIAL,
  MATERIAL_WEIGHTS,
  type DrawnMaterial,
} from '@/utils/shared/material';

const MATERIALS = [
  ...Object.keys(MATERIAL_WEIGHTS),
  LABRADORITE_MATERIAL,
] as DrawnMaterial[];

/** 한 줄, 두 줄, 넘침, 띄어쓰기 없음, 붙임표가 있는 영문 */
const PLACES = [
  { name: '달빛 커피바', address: '서울 성동구 없는길 1' },
  { name: '달빛로스터스 연남본점', address: '서울 마포구 없는길 1' },
  {
    name: '하루에 한 번만 문을 여는 아주 긴 이름의 카페 로스터리 본점',
    address: '경기 남양주시 없는길 2',
  },
  {
    name: '띄어쓰기없이끝까지이어지는카페이름입니다',
    address: '제주특별자치도 서귀포시 없는길 3',
  },
  {
    name: 'Moon-light Drawer Coffee Roasters',
    address: '세종특별자치시 없는로 4',
  },
];

/** 없는 재질의 면을 요청해 불러오기 실패를 만듭니다 */
const MISSING_MATERIAL = 'missing' as DrawnMaterial;

/** 개봉 창 시험 라우트. 저장 없이 뜯는 화면과 결과 화면을 봅니다. 배포 환경에서는 404입니다 */
export default function PackOpeningTestPage() {
  const isDarkTheme = useUIStore(state => state.isDarkTheme);
  const setIsDarkTheme = useUIStore(state => state.setIsDarkTheme);

  const [material, setMaterial] = useState<DrawnMaterial>('emerald');
  const [placeIndex, setPlaceIndex] = useState(1);
  const [isBroken, setIsBroken] = useState(false);

  const [card, setCard] = useState<ICardFace | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  if (process.env.NODE_ENV === 'production') notFound();

  const addLog = (entry: string) => setLog(prev => [...prev, entry]);

  const handleOpen = () => {
    setLog([]);
    setIsRevealed(false);
    setCard({
      ...PLACES[placeIndex],
      date: new Date().toISOString(),
      material: isBroken ? MISSING_MATERIAL : material,
    });
  };

  const handleReveal = () => {
    addLog('결과');
    setCard(prev => prev && { ...prev, material });
    setIsRevealed(true);
  };

  const handleClose = (entry: string) => {
    addLog(entry);
    setCard(null);
  };

  return (
    <div className="mx-auto flex max-w-[390px] flex-col gap-5 px-5 py-10">
      <h1 className="text-[21px] font-bold">개봉 창</h1>

      <label className="flex min-h-11 items-center gap-2">
        재질
        <select
          name="material"
          value={material}
          onChange={event => setMaterial(event.target.value as DrawnMaterial)}
          className="h-11 flex-1 border border-line bg-field px-2"
        >
          {MATERIALS.map(key => (
            <option key={key} value={key}>
              {MATERIAL_LABELS[key]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-2">
        이름
        <select
          name="place"
          value={placeIndex}
          onChange={event => setPlaceIndex(Number(event.target.value))}
          className="h-11 min-w-0 flex-1 border border-line bg-field px-2"
        >
          {PLACES.map(({ name }, index) => (
            <option key={name} value={index}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          name="broken"
          checked={isBroken}
          onChange={event => setIsBroken(event.target.checked)}
        />
        카드 면 불러오기 실패
      </label>
      <Button
        variant="line"
        text={`테마: ${isDarkTheme ? '다크' : '라이트'}`}
        onClick={setIsDarkTheme}
      />
      <Button text="개봉" onClick={handleOpen} />
      <p data-testid="log">{log.join(' → ')}</p>

      <PackOpeningModal
        card={card}
        isRevealed={isRevealed}
        onRevealAction={handleReveal}
        onCloseAction={() => handleClose('닫기')}
        onPlaceAction={() => handleClose('꽂기')}
        onRecordAction={() => handleClose('기록')}
      />
    </div>
  );
}
