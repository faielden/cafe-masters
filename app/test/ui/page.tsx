'use client';

import { useState, type ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { Search } from 'lucide-react';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import CafeCard, { type ICafeCard } from '@/components/shared/card/CafeCard';
import Pocket from '@/components/shared/card/Pocket';
import SealedPack from '@/components/shared/card/SealedPack';
import TiltCard from '@/components/shared/card/TiltCard';
import CategoryPicker from '@/components/shared/CategoryPicker';
import Chip from '@/components/shared/Chip';
import { ErrorBoundaryWrapper } from '@/components/shared/ErrorBoundaryWrapper';
import { FieldError, FieldLabel } from '@/components/shared/Field';
import InputField from '@/components/shared/InputField';
import ScreenHeader from '@/components/shared/ScreenHeader';
import Stars, { StarsInput } from '@/components/shared/Stars';
import StateMessage from '@/components/shared/StateMessage';
import TextAreaField from '@/components/shared/TextAreaField';
import { APP_PATHS, EXTERNAL_PATHS, IMAGE_PATHS } from '@/lib/paths';
import { useUIStore } from '@/stores/ui';
import {
  MATERIAL_LABELS,
  MATERIAL_ORDER,
  SEALED_MATERIAL,
  type MaterialKey,
} from '@/utils/shared/card';

const MATERIALS = MATERIAL_ORDER.filter(key => key !== SEALED_MATERIAL);

const CARD: ICafeCard = {
  name: '달빛로스터스 연남본점',
  date: '2026-12-25T03:00:00Z',
  address: '서울 마포구 없는길 1',
  material: 'emerald',
};

/** 이름과 주소가 길거나 특이한 카드 */
const EDGE_CARDS: ICafeCard[] = [
  { ...CARD, name: '구름' },
  {
    ...CARD,
    name: '아주아주긴이름을가진카페 이름이세줄까지가는지점 별관',
    address: '경기 남양주시 없는길 2',
    material: 'gold',
  },
  {
    ...CARD,
    name: '띄어쓰기없이끝까지이어지는카페이름입니다',
    address: '제주특별자치도 서귀포시 없는길 3',
    material: 'archive',
  },
  {
    ...CARD,
    name: 'Long English Coffee Roasters',
    address: '세종특별자치시 없는로 4',
    material: 'amber',
  },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10" aria-label={title}>
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

/** 버튼을 누르면 오류를 냅니다. ErrorFallback을 확인합니다 */
function BreakableView() {
  const [isBroken, setIsBroken] = useState(false);

  if (isBroken) throw new Error('시험용 오류');

  return <Button text="오류 내기" onClick={() => setIsBroken(true)} />;
}

/** 제목 줄, 버튼, 입력칸, 창처럼 여러 화면이 함께 쓰는 컴포넌트 */
function SharedComponents() {
  const [materials, setMaterials] = useState<MaterialKey[]>(['gold']);
  const [categories, setCategories] = useState<string[]>(['조용한']);
  const [comment, setComment] = useState('원두 향이 진하고 잔이 예뻐요.');
  const [ratings, setRatings] = useState(0);
  const [isPending, setIsPending] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [closeCount, setCloseCount] = useState(0);

  const toggleMaterial = (material: MaterialKey) =>
    setMaterials(prev =>
      prev.includes(material)
        ? prev.filter(item => item !== material)
        : [...prev, material],
    );

  const closeSheet = () => {
    setIsSheetOpen(false);
    setCloseCount(prev => prev + 1);
  };

  return (
    <div className="max-w-[390px]">
      <Section title="제목 줄">
        <ScreenHeader title="컬렉션" count={86}>
          <button
            type="button"
            aria-label="카드 이름으로 찾기"
            className="flex size-11 items-center justify-center"
          >
            <Search aria-hidden strokeWidth={1.8} />
          </button>
        </ScreenHeader>
        <ScreenHeader
          title="아주아주긴이름을가진카페 이름이한줄을넘는지점"
          onBackAction={() => {}}
        >
          <button type="button" className="h-11 px-2 font-semibold">
            수정
          </button>
        </ScreenHeader>
      </Section>

      <Section title="버튼">
        <div className="flex flex-col gap-2.5">
          <Button text="수집하기" />
          <Button variant="line" text="카페 이름으로 찾기" />
          <Button variant="ghost" text="비밀번호 재설정" />
          <Button
            variant="line"
            text="지도에서 보기 (링크)"
            href={APP_PATHS.MAP}
            dataTestId="link-button"
          />
          <Button
            variant="line"
            text="카카오맵에서 보기 (새 탭)"
            href={EXTERNAL_PATHS.KAKAO_MAP_PLACE('990000001')}
          />
          <Button text="누를 수 없음" disabled />
          <Button
            text="누르면 진행 중"
            pendingText="저장하는 중…"
            isPending={isPending}
            onClick={() => {
              setIsPending(true);
              setTimeout(() => setIsPending(false), 1500);
            }}
          />
        </div>
      </Section>

      <Section title="칩">
        <div className="flex flex-wrap gap-2">
          {MATERIAL_ORDER.map((material, index) => (
            <Chip
              key={material}
              swatch={material}
              count={index % 4 === 0 ? 0 : index * 3}
              isOn={materials.includes(material)}
              onClick={() => toggleMaterial(material)}
            >
              {MATERIAL_LABELS[material]}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="별점 보기와 입력">
        <Stars ratings={4} />
        <div className="mt-5">
          <FieldLabel id="test-ratings" requirement="required">
            별점
          </FieldLabel>
          <StarsInput
            value={ratings}
            onChangeAction={setRatings}
            labelledBy="test-ratings"
            isInvalid={ratings === 0}
            isRequired
            errorId="test-ratings-error"
          />
          <FieldError id="test-ratings-error">
            {ratings === 0 && '별점을 매기면 저장할 수 있습니다'}
          </FieldError>
        </div>
      </Section>

      <Section title="입력칸">
        <div className="flex flex-col gap-4">
          <InputField
            label="이메일"
            type="email"
            placeholder="이메일 주소"
            disabled={isPending}
          />
          <InputField
            label="새 비밀번호"
            type="password"
            placeholder="영문과 숫자 6자 이상"
            disabled={isPending}
          />
          <InputField
            label="닉네임"
            defaultValue="달빛"
            disabled={isPending}
            isError="이미 사용 중인 닉네임입니다"
          />
          <TextAreaField
            label="코멘트"
            requirement="optional"
            value={comment}
            maxCount={30}
            disabled={isPending}
            onChange={event => setComment(event.target.value)}
          />
        </div>
      </Section>

      <Section title="분위기">
        <FieldLabel id="test-categories" requirement="optional">
          분위기
        </FieldLabel>
        <CategoryPicker
          labelledBy="test-categories"
          selectedCategories={categories}
          setSelectedCategoriesAction={setCategories}
        />
      </Section>

      <Section title="창">
        <Button text="창 열기" onClick={() => setIsSheetOpen(true)} />
        <p data-testid="close-count">닫기 동작 {closeCount}회</p>
        <BottomSheet
          isOpen={isSheetOpen}
          onCloseAction={closeSheet}
          title="필터"
          action={{
            text: '모두 지우기',
            onClick: () => setCategories([]),
            isDisabled: categories.length === 0,
          }}
          footer={<Button text="28장 보기" onClick={closeSheet} />}
        >
          <CategoryPicker
            selectedCategories={categories}
            setSelectedCategoriesAction={setCategories}
          />
          <CategoryPicker
            selectedCategories={categories}
            setSelectedCategoriesAction={setCategories}
          />
        </BottomSheet>
      </Section>

      <Section title="안내 화면">
        <StateMessage
          title="찾는 카페가 없습니다"
          description="이름의 일부만 입력해 보세요. 카카오맵에 카페로 등록된 곳만 나옵니다"
        >
          <Button variant="line" text="지도로 돌아가기" />
        </StateMessage>
        <StateMessage
          title="카드를 불러오지 못했습니다"
          onRetryAction={() => {}}
        />
        <ErrorBoundaryWrapper
          featureName="시험"
          message="화면을 그리다가 문제가 생겼습니다"
        >
          <BreakableView />
        </ErrorBoundaryWrapper>
      </Section>
    </div>
  );
}

/** 카드와 공용 컴포넌트를 한 화면에서 확인하는 시험 라우트. 배포 환경에서는 404입니다 */
export default function UiTestPage() {
  const isDarkTheme = useUIStore(state => state.isDarkTheme);
  const setIsDarkTheme = useUIStore(state => state.setIsDarkTheme);
  const [ratings, setRatings] = useState(4);

  if (process.env.NODE_ENV === 'production') notFound();

  return (
    <main className="fixed inset-0 z-50 overflow-y-auto bg-ground px-4 pt-4 pb-20 text-ink">
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="h-11" onClick={setIsDarkTheme}>
          테마: {isDarkTheme ? '다크' : '라이트'}
        </button>
        <label className="flex h-11 items-center gap-2">
          별점 {ratings}
          <input
            type="range"
            min={0}
            max={5}
            value={ratings}
            onChange={event => setRatings(Number(event.target.value))}
          />
        </label>
      </div>

      <Section title="재질 8종 × 별점 6단계">
        <div className="grid grid-cols-[repeat(6,minmax(0,160px))] gap-2">
          {MATERIALS.map(material =>
            [0, 1, 2, 3, 4, 5].map(level => (
              <CafeCard
                key={`${material}-${level}`}
                {...CARD}
                name={MATERIAL_LABELS[material]}
                material={material}
                ratings={level}
                band="rating"
              />
            )),
          )}
        </div>
      </Section>

      <Section title="두 장씩 꽂힌 포켓">
        <div className="grid max-w-[358px] grid-cols-2 gap-2.5">
          <Pocket isEmpty>
            <p>
              다음 카드가
              <br />
              꽂힐 자리
            </p>
          </Pocket>
          <Pocket>
            <CafeCard {...CARD} ratings={ratings} />
          </Pocket>
          <Pocket isPicked>
            <CafeCard {...CARD} material="gold" ratings={ratings} />
          </Pocket>
          <Pocket>
            <CafeCard
              {...CARD}
              material="amber"
              ratings={ratings}
              image={IMAGE_PATHS.POLAROID_IMAGES.CAFE_5}
            />
          </Pocket>
        </div>
      </Section>

      <Section title="세 장씩 꽂힌 포켓">
        <div className="grid max-w-[358px] grid-cols-3 gap-[7px]">
          <Pocket className="rounded-[7px] p-[5px]">
            <SealedPack name={CARD.name} />
          </Pocket>
          {EDGE_CARDS.map(card => (
            <Pocket key={card.name} className="rounded-[7px] p-[5px]">
              <CafeCard {...card} ratings={ratings} band="rating" />
            </Pocket>
          ))}
          <Pocket className="rounded-[7px] p-[5px]">
            <CafeCard
              {...EDGE_CARDS[1]}
              ratings={ratings}
              band="rating"
              image={IMAGE_PATHS.POLAROID_IMAGES.CAFE_5}
            />
          </Pocket>
          <Pocket isEmpty className="rounded-[7px] p-[5px]" />
        </div>
      </Section>

      <Section title="긴 이름과 주소">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(156px,205px))] gap-3">
          {EDGE_CARDS.map(card => (
            <CafeCard key={card.name} {...card} />
          ))}
        </div>
      </Section>

      <Section title="아주 작은 카드">
        <div className="flex items-end gap-3">
          <div className="w-[66px]">
            <CafeCard {...CARD} ratings={ratings} band="date" />
          </div>
          <div className="w-[52px]">
            <CafeCard {...CARD} ratings={ratings} band="none" />
          </div>
          <div className="w-[90px]">
            <CafeCard
              {...CARD}
              ratings={ratings}
              band="none"
              image={IMAGE_PATHS.POLAROID_IMAGES.CAFE_5}
            />
          </div>
        </div>
      </Section>

      <Section title="미개봉 팩: 보통, 위치 없음, 200m 밖">
        <div className="grid max-w-[640px] grid-cols-3 gap-3">
          <Pocket className="rounded-[14px] px-[12%] py-5">
            <SealedPack />
          </Pocket>
          <Pocket className="rounded-[14px] px-[12%] py-5">
            <SealedPack isDimmed />
          </Pocket>
          <Pocket className="rounded-[14px] px-[12%] py-5">
            <SealedPack isAway />
          </Pocket>
        </div>
      </Section>

      <Section title="큰 카드: 반짝임, 기울기, 광원">
        <div className="w-[320px]">
          <TiltCard
            hasLight
            className="rounded-[22px] px-[34px] pt-[30px] pb-[38px]"
          >
            <CafeCard {...CARD} ratings={ratings} isAnimated />
          </TiltCard>
        </div>
      </Section>

      <SharedComponents />
    </main>
  );
}
