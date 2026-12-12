import { Outlet } from 'react-router-dom';
import Header from '../components/layout/Header.jsx';

/** The shell of every logged-in screen: header on top, the current page below. */
export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
