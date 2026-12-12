import PlaceholderPage from '../components/common/PlaceholderPage.jsx';

export default function SignupPage() {
  return (
    <PlaceholderPage
      title="Sign up"
      description="The sign-up form is added in PR-11."
      links={[{ to: '/login', label: 'I already have an account' }]}
    />
  );
}
