import { Metadata } from 'next';
import SignInClient from '@/components/signin/SignInClient';

export const metadata: Metadata = {
  title: '로그인',
  description: '로그인 페이지입니다.',
  alternates: {
    canonical: 'https://www.cafe-masters.com/signin'
  },
};

export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return <SignInClient hasSocialError={error === 'social'} />;
}