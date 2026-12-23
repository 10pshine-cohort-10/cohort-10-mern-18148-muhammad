import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import PlaceholderPage from '../components/common/PlaceholderPage';
import { useAuth, useCurrentUser } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/getErrorMessage';

export default function DashboardPage() {
  const user = useCurrentUser();
  const { logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      toast.error(getErrorMessage(error));
      setLoggingOut(false);
    }
  };

  return (
    <PlaceholderPage
      title="My notes"
      description={`Welcome, ${user.name}. Your notes will be listed here (PR-13).`}
      links={[
        { to: '/notes/new', label: 'New note' },
        { to: '/profile', label: 'Profile' },
      ]}
    >
      {/* Temporary: PR-12 moves logout into the header. */}
      <Button
        variant="secondary"
        loading={loggingOut}
        onClick={handleLogout}
        className="self-start"
      >
        Log out
      </Button>
    </PlaceholderPage>
  );
}
