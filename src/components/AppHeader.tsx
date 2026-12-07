import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { SafeImage } from './SafeImage';

export const AppHeader: React.FC = () => {
  const {
    route,
    navigate,
    currentUser,
    isSignedIn,
    unreadMessagesCount,
    notifications,
    markAllNotificationsRead,
    properties,
    selectedPropertyId,
    favoriteIds,
    toggleFavorite,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const unreadNotifCount = notifications.filter((n) => n.unread).length;
  const activeProperty = properties.find((p) => p.id === selectedPropertyId) ?? properties[0];
  const isBackofficeView =
    route === 'host-studio' ||
    route === 'admin' ||
    currentUser.role === 'Propriétaire' ||
    currentUser.role === 'Administrateur';

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (route === 'auth') {
    return (
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-page-margin h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="flex items-center gap-gutter-sm shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-light-primary rounded-sm"
          >
            <span className="w-9 h-9 rounded-sm bg-light-primary text-light-on-primary inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                villa
              </span>
            </span>
            <span className="font-headline text-title-lg text-light-on-surface whitespace-nowrap">
              Mini Airbnb
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('explore')}
            className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap cursor-pointer"
          >
            Browse stays without signing in
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-page-margin h-16 flex items-center justify-between gap-4 sm:gap-gutter-lg">
        {/* Left Brand or Contextual Back */}
        {route === 'property-detail' ? (
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="inline-flex items-center gap-gutter-sm text-light-on-surface hover:text-light-primary transition-colors duration-state-change shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
            <span className="font-label text-label-lg whitespace-nowrap">
              Back to {activeProperty?.city ?? 'Tunisian'} stays
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="flex items-center gap-gutter-sm shrink-0 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-sm bg-light-primary text-light-on-primary inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                villa
              </span>
            </span>
            <span className="font-headline text-title-lg text-light-on-surface whitespace-nowrap">
              Mini Airbnb
            </span>
          </button>
        )}

        {/* Primary Navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('explore')}
            aria-current={route === 'explore' || route === 'property-detail' ? 'page' : undefined}
            className={`px-3.5 py-2 rounded-sm font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
              route === 'explore' || route === 'property-detail'
                ? 'bg-light-secondary-container text-light-on-secondary-container'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`}
          >
            Explore
          </button>

          {isBackofficeView && (
            <button
              type="button"
              onClick={() => navigate('host-studio')}
              aria-current={route === 'host-studio' ? 'page' : undefined}
              className={`px-3.5 py-2 rounded-sm font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
                route === 'host-studio'
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              Host Studio
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('bookings')}
            aria-current={route === 'bookings' ? 'page' : undefined}
            className={`px-3.5 py-2 rounded-sm font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
              route === 'bookings'
                ? 'bg-light-secondary-container text-light-on-secondary-container'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`}
          >
            Bookings
          </button>

          {isBackofficeView ? (
            <button
              type="button"
              onClick={() => navigate('admin')}
              aria-current={route === 'admin' ? 'page' : undefined}
              className={`px-3.5 py-2 rounded-sm font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
                route === 'admin'
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              Admin Console
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('messages')}
              aria-current={route === 'messages' ? 'page' : undefined}
              className={`px-3.5 py-2 rounded-sm font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change inline-flex items-center gap-1.5 cursor-pointer ${
                route === 'messages'
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              <span>Messages</span>
              {unreadMessagesCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md tabular-nums">
                  {unreadMessagesCount}
                </span>
              )}
            </button>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-gutter-sm sm:gap-gutter-md shrink-0">
          {route === 'property-detail' && activeProperty && (
            <button
              type="button"
              onClick={() => toggleFavorite(activeProperty.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:border-light-primary transition-colors duration-state-change cursor-pointer whitespace-nowrap"
            >
              <span
                className={`material-symbols-outlined text-title-md ${
                  favoriteIds.includes(activeProperty.id)
                    ? 'material-symbols-filled text-light-error'
                    : ''
                }`}
                aria-hidden="true"
              >
                favorite
              </span>
              <span>{favoriteIds.includes(activeProperty.id) ? 'Saved' : 'Save'}</span>
            </button>
          )}

          {route !== 'property-detail' &&
            route !== 'host-studio' &&
            route !== 'admin' && (
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label={`Notifications (${unreadNotifCount} unread)`}
                  aria-expanded={notifOpen}
                  className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    notifications
                  </span>
                  {unreadNotifCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-light-primary border border-light-surface-container-lowest" />
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-light-surface-container-lowest border border-light-outline-variant rounded shadow-lg z-40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between">
                      <span className="font-title text-title-md text-light-on-surface">
                        Notifications
                      </span>
                      {unreadNotifCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="divide-y divide-light-outline-variant max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            navigate(n.targetRoute);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-light-surface-container-low transition-colors cursor-pointer ${
                            n.unread ? 'bg-light-surface-container-low/60' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-label text-label-md text-light-on-surface">
                              {n.title}
                            </span>
                            <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">
                              {n.timeLabel}
                            </span>
                          </div>
                          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                            {n.detail}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

          {isSignedIn ? (
            <button
              type="button"
              onClick={() => navigate('profile')}
              aria-current={route === 'profile' ? 'page' : undefined}
              className={`flex items-center gap-gutter-sm pl-2 pr-3 py-1.5 rounded-full border transition-colors duration-state-change cursor-pointer ${
                route === 'profile'
                  ? 'bg-light-secondary-container border-light-primary'
                  : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary'
              }`}
            >
              {currentUser.role === 'Administrateur' ? (
                <span className="w-7 h-7 rounded-full bg-light-surface-container-lowest inline-flex items-center justify-center text-light-primary">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    shield_person
                  </span>
                </span>
              ) : (
                <SafeImage
                  src={currentUser.avatarUrl}
                  alt={currentUser.firstName}
                  fallbackText={currentUser.initials}
                  className="w-7 h-7 rounded-full object-cover"
                />
              )}
              <div className="flex flex-col text-left">
                <span
                  className={`font-label text-label-md leading-tight whitespace-nowrap ${
                    route === 'profile'
                      ? 'text-light-on-secondary-container'
                      : 'text-light-on-surface'
                  }`}
                >
                  {currentUser.role === 'Client' ? currentUser.firstName : currentUser.fullName}
                </span>
                {route !== 'property-detail' && (
                  <span
                    className={`font-body text-body-sm leading-tight whitespace-nowrap ${
                      route === 'profile'
                        ? 'text-light-on-secondary-container'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {currentUser.role}
                  </span>
                )}
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="md:hidden border-t border-light-outline-variant px-4 py-2 flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => navigate('explore')}
          className={`px-3 py-1.5 rounded-sm font-label text-label-md whitespace-nowrap ${
            route === 'explore' || route === 'property-detail'
              ? 'bg-light-secondary-container text-light-on-secondary-container'
              : 'text-light-on-surface-variant'
          }`}
        >
          Explore
        </button>
        <button
          type="button"
          onClick={() => navigate('bookings')}
          className={`px-3 py-1.5 rounded-sm font-label text-label-md whitespace-nowrap ${
            route === 'bookings'
              ? 'bg-light-secondary-container text-light-on-secondary-container'
              : 'text-light-on-surface-variant'
          }`}
        >
          Bookings
        </button>
        <button
          type="button"
          onClick={() => navigate('messages')}
          className={`px-3 py-1.5 rounded-sm font-label text-label-md whitespace-nowrap ${
            route === 'messages'
              ? 'bg-light-secondary-container text-light-on-secondary-container'
              : 'text-light-on-surface-variant'
          }`}
        >
          Messages ({unreadMessagesCount})
        </button>
        <button
          type="button"
          onClick={() => navigate('host-studio')}
          className={`px-3 py-1.5 rounded-sm font-label text-label-md whitespace-nowrap ${
            route === 'host-studio'
              ? 'bg-light-secondary-container text-light-on-secondary-container'
              : 'text-light-on-surface-variant'
          }`}
        >
          Host Studio
        </button>
        <button
          type="button"
          onClick={() => navigate('admin')}
          className={`px-3 py-1.5 rounded-sm font-label text-label-md whitespace-nowrap ${
            route === 'admin'
              ? 'bg-light-secondary-container text-light-on-secondary-container'
              : 'text-light-on-surface-variant'
          }`}
        >
          Admin
        </button>
      </div>
    </header>
  );
};
