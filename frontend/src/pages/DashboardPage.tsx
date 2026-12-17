import PlaceholderPage from '../components/common/PlaceholderPage';
import { useCurrentUser } from '../hooks/useAuth';

export default function DashboardPage() {
  const user = useCurrentUser();

  return (
    <PlaceholderPage
      title="My notes"
      description={`Welcome, ${user.name}. Your notes will be listed here (PR-13).`}
    />
  );
}
