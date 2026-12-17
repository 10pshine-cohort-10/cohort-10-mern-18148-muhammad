import PlaceholderPage from '../components/common/PlaceholderPage';

export default function ProfilePage() {
  return (
    <PlaceholderPage
      title="Profile"
      description="Your account details will appear here (PR-15)."
      links={[{ to: '/', label: 'Back to notes' }]}
    />
  );
}
