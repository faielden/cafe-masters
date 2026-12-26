import { Metadata } from 'next';
import OnBoardingClient from '@/components/onboarding/OnBoardingClient';

export const metadata: Metadata = {
  title: '이름표 만들기',
  description: '닉네임과 캐릭터를 골라 이름표를 만듭니다.',
  alternates: {
    canonical: 'https://www.cafe-masters.com/onboarding/profile-setup'
  },
};

export default function OnBoardingPage() {
  return <OnBoardingClient />;
}