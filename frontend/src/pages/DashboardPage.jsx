import PlaceholderPage from '../components/common/PlaceholderPage.jsx';

export default function DashboardPage() {
  return (
    <PlaceholderPage
      title="My notes"
      description="Your notes will be listed here (PR-13)."
      links={[
        { to: '/notes/new', label: 'New note' },
        { to: '/profile', label: 'Profile' },
        { to: '/login', label: 'Log in' },
      ]}
    />
  );
}
