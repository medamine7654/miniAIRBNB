import React from 'react';
import { useApp } from '../context/AppContext';

export const AppFooter: React.FC = () => {
  const { route, navigate, signInAsUser } = useApp();

  if (route === 'auth') {
    return (
      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-page-margin py-5 flex flex-wrap items-center justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Mini Airbnb · Tunisian Hospitality Marketplace
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Client · Propriétaire · Administrateur
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant mt-gutter-xl">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-page-margin py-6 flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {route === 'host-studio'
            ? 'Mini Airbnb · Host Backoffice · Prices in Tunisian Dinar (DT)'
            : route === 'admin'
              ? 'Mini Airbnb · Administrateur Backoffice · Platform Governance'
              : 'Mini Airbnb · Tunisian Hospitality Marketplace · Prices in Tunisian Dinar (DT)'}
        </p>

        <div className="flex flex-wrap items-center gap-gutter-lg">
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            Explore
          </button>
          <button
            type="button"
            onClick={() => signInAsUser('user-sara', 'host-studio')}
            className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            Host Studio
          </button>
          <button
            type="button"
            onClick={() => signInAsUser('user-nabil', 'admin')}
            className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            Admin Console
          </button>
          <button
            type="button"
            onClick={() => navigate('messages')}
            className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            Support
          </button>
        </div>
      </div>
    </footer>
  );
};
