import React, { useEffect, useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';

export const HostStudioView: React.FC = () => {
  const {
    properties,
    bookings,
    categories,
    equipmentTags,
    updateProperty,
    createProperty,
    toggleBlockedDay,
    navigate,
  } = useApp();

  const [editingPropertyId, setEditingPropertyId] = useState<string>('prop-hammamet');
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const activeProperty = useMemo(
    () => properties.find((p) => p.id === editingPropertyId) ?? properties[0],
    [properties, editingPropertyId],
  );

  const [title, setTitle] = useState(activeProperty.detailTitle);
  const [city, setCity] = useState(activeProperty.city);
  const [category, setCategory] = useState(activeProperty.category);
  const [pricePerNight, setPricePerNight] = useState<number>(activeProperty.pricePerNight);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>(activeProperty.equipmentIds);
  const [description, setDescription] = useState(activeProperty.description);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isCreatingNew && activeProperty) {
      setTitle(activeProperty.detailTitle);
      setCity(activeProperty.city);
      setCategory(activeProperty.category);
      setPricePerNight(activeProperty.pricePerNight);
      setSelectedEquipment(activeProperty.equipmentIds);
      setDescription(activeProperty.description);
      setSavedNotice(null);
    }
  }, [activeProperty, isCreatingNew]);

  const confirmedBookingsForProperty = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.propertyId === activeProperty.id &&
          b.status === 'CONFIRMED' &&
          b.checkInDayOct !== undefined &&
          b.checkOutDayOct !== undefined,
      ),
    [bookings, activeProperty.id],
  );

  const confirmedDaysSet = useMemo(() => {
    const set = new Set<number>();
    for (const b of confirmedBookingsForProperty) {
      const start = b.checkInDayOct ?? 0;
      const end = b.checkOutDayOct ?? 0;
      for (let d = start; d <= end; d++) {
        set.add(d);
      }
    }
    return set;
  }, [confirmedBookingsForProperty]);

  const toggleEquipmentId = (id: string) => {
    setSelectedEquipment((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleStartNewListing = () => {
    setIsCreatingNew(true);
    setTitle('Mediterranean Terrace Suite');
    setCity('Hammamet');
    setCategory(categories[0]?.name ?? 'Apartment');
    setPricePerNight(180);
    setSelectedEquipment(['wifi', 'ac', 'sea', 'kitchen']);
    setDescription('Sunlit coastal residence with panoramic terrace and dedicated workspace.');
    setSavedNotice(null);
  };

  const handleSaveListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCreatingNew) {
      const created = createProperty({
        title: title.trim() || 'New Tunisian Stay',
        city,
        category,
        pricePerNight: Math.max(40, Number(pricePerNight) || 150),
        equipmentIds: selectedEquipment,
        description,
        beds: 2,
        guestsMax: 4,
      });
      setIsCreatingNew(false);
      setEditingPropertyId(created.id);
      setSavedNotice(`Published "${created.title}" to Explore`);
      return;
    }

    updateProperty(activeProperty.id, {
      detailTitle: title.trim() || activeProperty.detailTitle,
      title: title.trim() || activeProperty.title,
      city,
      category,
      pricePerNight: Math.max(40, Number(pricePerNight) || activeProperty.pricePerNight),
      equipmentIds: selectedEquipment,
      description,
    });
    setSavedNotice('Listing details updated');
  };

  const featuredConfirmed = confirmedBookingsForProperty[0];

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Host Listing & Availability Studio
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage your property details, nightly rates, equipment, and anti-overlap availability
            calendar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            aria-label="Select property to manage"
            value={isCreatingNew ? 'new' : activeProperty.id}
            onChange={(e) => {
              if (e.target.value === 'new') {
                handleStartNewListing();
              } else {
                setIsCreatingNew(false);
                setEditingPropertyId(e.target.value);
              }
            }}
            className="px-3.5 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
          >
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleStartNewListing}
            className="inline-flex items-center gap-gutter-sm px-4 py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>New Property Listing</span>
          </button>
        </div>
      </section>

      {/* Two-Column Studio: Left Listing Editor, Right Availability Calendar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left 6 Cols: Property Editor */}
        <form
          onSubmit={handleSaveListing}
          className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-sm pb-4 border-b border-light-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <SafeImage
                src={activeProperty.images[0]}
                alt={activeProperty.title}
                className="w-16 h-12 rounded-sm object-cover shrink-0"
              />
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  {isCreatingNew ? 'New Property Draft' : activeProperty.title}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {isCreatingNew
                    ? 'Ready to publish to marketplace'
                    : `Published · ${activeProperty.reviewCount} reviews · ${activeProperty.rating.toFixed(2)} ★`}
                </p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full font-label text-label-md ${
                isCreatingNew
                  ? 'bg-warning-container text-on-warning-container'
                  : 'bg-success-container text-on-success-container'
              }`}
            >
              {isCreatingNew ? 'DRAFT' : 'ACTIVE'}
            </span>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Listing title</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">City</span>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <option value="Hammamet">Hammamet</option>
                <option value="Sidi Bou Said">Sidi Bou Said</option>
                <option value="Tunis">Tunis</option>
                <option value="Djerba">Djerba</option>
                <option value="Sousse">Sousse</option>
                <option value="La Marsa">La Marsa</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Nightly rate (DT)
              </span>
              <input
                type="number"
                min={30}
                max={2000}
                value={pricePerNight}
                onChange={(e) => setPricePerNight(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <span className="font-label text-label-md text-light-on-surface">
              Equipment & amenities
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              {equipmentTags.slice(0, 6).map((tag) => {
                const checked = selectedEquipment.includes(tag.id);
                return (
                  <label
                    key={tag.id}
                    className="flex items-center gap-2 p-2.5 rounded-sm border border-light-outline-variant cursor-pointer hover:border-light-primary transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleEquipmentId(tag.id)}
                      className="rounded-sm text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-body text-body-md">{tag.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant">
            {savedNotice ? (
              <span className="font-label text-label-md text-success">{savedNotice}</span>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-gutter-sm">
              {isCreatingNew && (
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(false)}
                  className="px-4 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap"
              >
                {isCreatingNew ? 'Publish Listing' : 'Save Listing'}
              </button>
            </div>
          </div>
        </form>

        {/* Right 6 Cols: Availability Calendar Studio */}
        <div className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              October 2026 Availability
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Click open dates to block or unblock. Confirmed stays are locked against overlap.
            </p>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-gutter-md">
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-on-surface">
              <span className="w-3 h-3 rounded-sm bg-success-container border border-light-outline-variant" />
              Confirmed ({featuredConfirmed ? featuredConfirmed.guestName.split(' ')[0] : 'Guest'})
            </span>
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-on-surface">
              <span className="w-3 h-3 rounded-sm bg-light-surface-container-high border border-light-outline-variant" />
              Blocked by Host
            </span>
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-on-surface">
              <span className="w-3 h-3 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant" />
              Available ({activeProperty.pricePerNight} DT)
            </span>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <span
                key={d}
                className="font-label text-label-md text-light-on-surface-variant py-1"
              >
                {d}
              </span>
            ))}

            {/* Oct 1, 2026 is a Thursday -> 3 blank slots */}
            <span />
            <span />
            <span />

            {Array.from({ length: 31 }, (_, idx) => idx + 1).map((day) => {
              const isConfirmed = confirmedDaysSet.has(day);
              const isBlocked = activeProperty.blockedDaysOct2026.includes(day);

              if (isConfirmed) {
                return (
                  <span
                    key={day}
                    title={`Oct ${day}: Confirmed booking (locked)`}
                    className="p-2.5 rounded-sm border border-light-outline-variant bg-success-container font-mono text-mono-sm text-on-success-container tabular-nums"
                  >
                    {day}
                  </span>
                );
              }

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleBlockedDay(activeProperty.id, day)}
                  aria-pressed={isBlocked}
                  title={
                    isBlocked
                      ? `Oct ${day}: Blocked by host (click to unblock)`
                      : `Oct ${day}: Available (click to block)`
                  }
                  className={`p-2.5 rounded-sm border border-light-outline-variant font-mono text-mono-sm tabular-nums transition-colors cursor-pointer ${
                    isBlocked
                      ? 'bg-light-surface-container-high text-light-on-surface-variant'
                      : 'bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {featuredConfirmed && (
            <div className="p-3.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  {featuredConfirmed.checkInLabel.replace(', 2026', '')} –{' '}
                  {featuredConfirmed.checkOutLabel.replace(', 2026', '')} ·{' '}
                  {featuredConfirmed.guestName}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {featuredConfirmed.nights} nights × {featuredConfirmed.nightlyRate} DT · Payout{' '}
                  {featuredConfirmed.nights * featuredConfirmed.nightlyRate} DT · CONFIRMED
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('bookings')}
                className="px-3 py-1.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface hover:border-light-primary cursor-pointer"
              >
                Manage
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
