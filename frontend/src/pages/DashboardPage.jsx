import PlaceholderPage from '../components/common/PlaceholderPage.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <PlaceholderPage
      title="My notes"
      description={`Welcome, ${user.name}. Your notes will be listed here (PR-13).`}
    />
  );
}
