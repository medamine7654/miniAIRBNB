import React, { useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { AccountStatus, UserRole } from '../types';

const ROLE_BADGE: Record<UserRole, string> = {
  Client: 'bg-light-secondary-container text-light-on-secondary-container',
  Propriétaire: 'bg-accent-container text-on-accent-container',
  Administrateur: 'bg-light-primary text-light-on-primary',
};

const STATUS_BADGE: Record<AccountStatus, string> = {
  ACTIVE: 'bg-success-container text-on-success-container',
  PENDING: 'bg-warning-container text-on-warning-container',
  SUSPENDED: 'bg-light-error-container text-light-on-error-container',
};

export const AdminConsoleView: React.FC = () => {
  const {
    users,
    categories,
    equipmentTags,
    updateUserStatus,
    addCategory,
    addEquipmentTag,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'users' | 'taxonomy'>('users');
  const [userSearch, setUserSearch] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [newEquipmentName, setNewEquipmentName] = useState('');
  const [showEquipmentForm, setShowEquipmentForm] = useState(false);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q),
    );
  }, [users, userSearch]);

  const activeUserCount = useMemo(
    () => users.filter((u) => u.status === 'ACTIVE').length,
    [users],
  );

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    addCategory(newCategoryName);
    setNewCategoryName('');
    setShowCategoryForm(false);
  };

  const handleAddEquipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEquipmentName.trim()) return;
    addEquipmentTag(newEquipmentName);
    setNewEquipmentName('');
    setShowEquipmentForm(false);
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Admin Console</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage property categories, approved equipment tags, and platform user moderation.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Admin sections"
          className="inline-flex p-1 rounded-sm bg-light-surface-container border border-light-outline-variant gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'users'}
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-sm font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'users'
                ? 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            User Accounts ({users.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'taxonomy'}
            onClick={() => setActiveTab('taxonomy')}
            className={`px-4 py-2 rounded-sm font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'taxonomy'
                ? 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Categories & Equipment
          </button>
        </div>
      </section>

      {/* Top Summary Metrics */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Active Users
          </span>
          <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
            {144 + activeUserCount}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            112 Clients · 36 Propriétaires
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Property Categories
          </span>
          <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
            {categories.length}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant truncate">
            {categories.map((c) => c.name).join(', ')}
          </span>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Equipment Tags
          </span>
          <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
            {equipmentTags.length}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Wi-Fi, AC, Sea View, Pool & more
          </span>
        </div>
      </section>

      {activeTab === 'users' ? (
        /* Panel A: User Moderation Table */
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
          <div className="p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              User accounts & moderation
            </h2>
            <input
              type="search"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Filter by name or role"
              className="w-full sm:w-64 px-3.5 py-2 rounded-sm bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-5 py-3 font-label text-label-md text-light-on-surface-variant">
                    User
                  </th>
                  <th className="px-5 py-3 font-label text-label-md text-light-on-surface-variant">
                    Role
                  </th>
                  <th className="px-5 py-3 font-label text-label-md text-light-on-surface-variant">
                    City
                  </th>
                  <th className="px-5 py-3 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                  <th className="px-5 py-3 font-label text-label-md text-light-on-surface-variant text-right">
                    Moderation
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-light-surface-container-low/40">
                    <td className="px-5 py-4 flex items-center gap-gutter-sm">
                      <SafeImage
                        src={user.avatarUrl}
                        alt={user.fullName}
                        fallbackText={user.initials}
                        className="w-9 h-9 rounded-full object-cover shrink-0"
                      />
                      <div>
                        <p className="font-title text-title-md text-light-on-surface">
                          {user.fullName}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {user.email}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full font-label text-label-md whitespace-nowrap ${
                          ROLE_BADGE[user.role]
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-body text-body-md text-light-on-surface whitespace-nowrap">
                      {user.city}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full font-label text-label-md whitespace-nowrap ${
                          STATUS_BADGE[user.status]
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      {user.status === 'PENDING' ? (
                        <button
                          type="button"
                          onClick={() => updateUserStatus(user.id, 'ACTIVE', true)}
                          className="px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
                        >
                          Verify ID
                        </button>
                      ) : user.status === 'ACTIVE' ? (
                        <button
                          type="button"
                          onClick={() => updateUserStatus(user.id, 'SUSPENDED')}
                          className="px-3 py-1.5 rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-md hover:opacity-90 cursor-pointer"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateUserStatus(user.id, 'ACTIVE')}
                          className="px-3 py-1.5 rounded-sm bg-success-container text-on-success-container font-label text-label-md hover:opacity-90 cursor-pointer"
                        >
                          Reactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        /* Panel B: Categories & Equipment Management */
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Property categories
              </h2>
              <button
                type="button"
                onClick={() => setShowCategoryForm((prev) => !prev)}
                className="px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer whitespace-nowrap"
              >
                Add Category
              </button>
            </div>

            {showCategoryForm && (
              <form onSubmit={handleAddCategory} className="flex items-center gap-gutter-sm">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g. Riad or Eco-Lodge"
                  className="flex-1 px-3 py-2 rounded-sm bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer"
                >
                  Save
                </button>
              </form>
            )}

            <ul className="divide-y divide-light-outline-variant">
              {categories.map((cat) => (
                <li key={cat.id} className="py-3 flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface">{cat.name}</span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {cat.listingsCount} listings
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Approved equipment
              </h2>
              <button
                type="button"
                onClick={() => setShowEquipmentForm((prev) => !prev)}
                className="px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer whitespace-nowrap"
              >
                Add Equipment
              </button>
            </div>

            {showEquipmentForm && (
              <form onSubmit={handleAddEquipment} className="flex items-center gap-gutter-sm">
                <input
                  type="text"
                  value={newEquipmentName}
                  onChange={(e) => setNewEquipmentName(e.target.value)}
                  placeholder="e.g. Rooftop Jacuzzi"
                  className="flex-1 px-3 py-2 rounded-sm bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer"
                >
                  Save
                </button>
              </form>
            )}

            <div className="flex flex-wrap gap-gutter-sm">
              {equipmentTags.map((tag) => (
                <span
                  key={tag.id}
                  className="px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface"
                >
                  {tag.label}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
