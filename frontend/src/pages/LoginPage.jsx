import PlaceholderPage from '../components/common/PlaceholderPage.jsx';

export default function LoginPage() {
  return (
    <PlaceholderPage
      title="Log in"
      description="The login form is added in PR-11."
      links={[
        { to: '/signup', label: 'Create an account' },
        { to: '/', label: 'Dashboard' },
      ]}
    />
  );
}
