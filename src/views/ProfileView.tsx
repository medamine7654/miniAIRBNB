import React, { useEffect, useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';

export const ProfileView: React.FC = () => {
  const {
    currentUser,
    properties,
    favoriteIds,
    updateUserProfile,
    signInAsUser,
    signOut,
    navigate,
  } = useApp();

  const [firstName, setFirstName] = useState(currentUser.firstName);
  const [lastName, setLastName] = useState(currentUser.lastName);
  const [email, setEmail] = useState(currentUser.email);
  const [phone, setPhone] = useState(currentUser.phone);
  const [bio, setBio] = useState(currentUser.bio);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setFirstName(currentUser.firstName);
    setLastName(currentUser.lastName);
    setEmail(currentUser.email);
    setPhone(currentUser.phone);
    setBio(currentUser.bio);
    setSavedFlag(false);
  }, [currentUser.id]);

  const savedProperties = useMemo(
    () => properties.filter((p) => favoriteIds.includes(p.id)),
    [properties, favoriteIds],
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      firstName: firstName.trim() || currentUser.firstName,
      lastName: lastName.trim() || currentUser.lastName,
      email: email.trim() || currentUser.email,
      phone: phone.trim() || currentUser.phone,
      bio,
    });
    setSavedFlag(true);
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Top Identity Card */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-wrap items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-gutter-lg">
          <SafeImage
            src={currentUser.avatarUrl}
            alt={currentUser.fullName}
            fallbackText={currentUser.initials}
            className="w-20 h-20 rounded-full object-cover border border-light-outline-variant shrink-0"
          />
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-md text-light-on-surface">
                {currentUser.fullName}
              </h1>
              <span className="px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                {currentUser.role}
              </span>
              {currentUser.verifiedId && (
                <span className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">
                  Verified ID
                </span>
              )}
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {currentUser.city}, Tunisia · Member since {currentUser.memberSince} ·{' '}
              {currentUser.completedStays} completed stays
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => signInAsUser('user-sara', 'host-studio')}
            className="inline-flex items-center gap-gutter-sm px-4 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:border-light-primary transition-colors duration-state-change cursor-pointer whitespace-nowrap"
          >
            <span
              className="material-symbols-outlined text-title-md text-light-primary"
              aria-hidden="true"
            >
              home_work
            </span>
            <span>Switch to Host Studio</span>
          </button>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-gutter-sm px-4 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-label text-label-md hover:border-light-error hover:text-light-error transition-colors duration-state-change cursor-pointer whitespace-nowrap"
          >
            Sign Out
          </button>
        </div>
      </section>

      {/* Two-Column Settings Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left 7 Cols: Personal Info Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-gutter-md"
        >
          <h2 className="font-headline text-headline-sm text-light-on-surface">Personal details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">First name</span>
              <input
                type="text"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  setSavedFlag(false);
                }}
                className="w-full px-3.5 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Last name</span>
              <input
                type="text"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  setSavedFlag(false);
                }}
                className="w-full px-3.5 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSavedFlag(false);
                }}
                className="w-full px-3.5 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Phone number</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setSavedFlag(false);
                }}
                className="w-full px-3.5 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Bio</span>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => {
                setBio(e.target.value);
                setSavedFlag(false);
              }}
              className="w-full p-3.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            />
          </label>

          <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
            {savedFlag ? (
              <span className="font-label text-label-md text-success">
                Profile changes saved
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="ml-auto px-5 py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>

        {/* Right 5 Cols: Notifications & Saved Stays */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Notification preferences
            </h2>
            <label className="flex items-center justify-between gap-gutter-sm py-2 border-b border-light-outline-variant cursor-pointer">
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  Booking confirmations
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Alert when a host confirms or declines
                </p>
              </div>
              <input
                type="checkbox"
                checked={currentUser.notifyConfirmations}
                onChange={(e) => updateUserProfile({ notifyConfirmations: e.target.checked })}
                className="w-5 h-5 rounded-sm text-light-primary border-light-outline-variant focus:ring-light-primary"
              />
            </label>
            <label className="flex items-center justify-between gap-gutter-sm py-2 cursor-pointer">
              <div>
                <p className="font-title text-title-md text-light-on-surface">Direct messages</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Email & push alerts for host replies
                </p>
              </div>
              <input
                type="checkbox"
                checked={currentUser.notifyMessages}
                onChange={(e) => updateUserProfile({ notifyMessages: e.target.checked })}
                className="w-5 h-5 rounded-sm text-light-primary border-light-outline-variant focus:ring-light-primary"
              />
            </label>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Saved favorites
              </h2>
              <button
                type="button"
                onClick={() => navigate('explore')}
                className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>

            {savedProperties.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Tap the heart icon on any stay in Explore to save it here.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                {savedProperties.map((prop) => (
                  <button
                    key={prop.id}
                    type="button"
                    onClick={() => navigate('property-detail', prop.id)}
                    className="flex items-center gap-gutter-sm p-2.5 rounded-sm border border-light-outline-variant hover:border-light-primary transition-colors duration-state-change text-left cursor-pointer"
                  >
                    <SafeImage
                      src={prop.images[0]}
                      alt={prop.title}
                      className="w-16 h-12 rounded-sm object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-title text-title-md text-light-on-surface truncate">
                        {prop.title}
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {prop.pricePerNight} DT / night · {prop.city}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
