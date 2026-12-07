import React from 'react';
import { AppFooter } from './components/AppFooter';
import { AppHeader } from './components/AppHeader';
import { AppProvider, useApp } from './context/AppContext';
import { AdminConsoleView } from './views/AdminConsoleView';
import { AuthView } from './views/AuthView';
import { BookingsManagerView } from './views/BookingsManagerView';
import { HostStudioView } from './views/HostStudioView';
import { MessagesInboxView } from './views/MessagesInboxView';
import { ProfileView } from './views/ProfileView';
import { PropertyDetailView } from './views/PropertyDetailView';
import { PropertyFeedView } from './views/PropertyFeedView';

const AppShell: React.FC = () => {
  const { route } = useApp();

  const renderView = () => {
    switch (route) {
      case 'explore':
        return <PropertyFeedView />;
      case 'property-detail':
        return <PropertyDetailView />;
      case 'bookings':
        return <BookingsManagerView />;
      case 'messages':
        return <MessagesInboxView />;
      case 'host-studio':
        return <HostStudioView />;
      case 'admin':
        return <AdminConsoleView />;
      case 'profile':
        return <ProfileView />;
      case 'auth':
        return <AuthView />;
      default:
        return <PropertyFeedView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      <AppHeader />
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-page-margin py-gutter-xl flex flex-col">
        {renderView()}
      </main>
      <AppFooter />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
