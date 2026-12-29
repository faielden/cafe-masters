import SignUpForm from '@/components/signup/SignUpForm';
import AuthShell from '@/components/shared/AuthShell';

export default function SignUpClient() {
  return (
    <AuthShell title="회원가입">
      <SignUpForm />
    </AuthShell>
  );
}
