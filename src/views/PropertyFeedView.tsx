import React, { useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';

const DATE_PRESETS = [
  { id: 'oct12', label: 'Oct 12 – Oct 17 (5 nights)', startDay: 12, nights: 5 },
  { id: 'oct19', label: 'Oct 19 – Oct 24 (5 nights)', startDay: 19, nights: 5 },
  { id: 'oct25', label: 'Oct 25 – Oct 29 (4 nights)', startDay: 25, nights: 4 },
  { id: 'nov04', label: 'Nov 04 – Nov 07 (3 nights)', startDay: 4, nights: 3 },
];

export const PropertyFeedView: React.FC = () => {
  const {
    properties,
    categories,
    favoriteIds,
    toggleFavorite,
    navigate,
  } = useApp();

  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedDatePreset, setSelectedDatePreset] = useState<string>('oct12');
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeEquipment, setActiveEquipment] = useState<string[]>([]);

  const cities = useMemo(() => {
    const unique = Array.from(new Set(properties.map((p) => p.city)));
    return unique;
  }, [properties]);

  const toggleEquipment = (eqId: string) => {
    setActiveEquipment((prev) =>
      prev.includes(eqId) ? prev.filter((id) => id !== eqId) : [...prev, eqId],
    );
  };

  const resetFilters = () => {
    setSelectedCity('all');
    setMaxPrice(500);
    setActiveCategory('all');
    setActiveEquipment([]);
  };

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      if (p.status !== 'ACTIVE') return false;
      const matchCity = selectedCity === 'all' || p.city === selectedCity;
      const matchCat = activeCategory === 'all' || p.category === activeCategory;
      const matchPrice = p.pricePerNight <= maxPrice;
      const matchEq = activeEquipment.every((eq) => p.equipmentIds.includes(eq));
      return matchCity && matchCat && matchPrice && matchEq;
    });
  }, [properties, selectedCity, activeCategory, maxPrice, activeEquipment]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Search & Filter Bar */}
      <section
        aria-label="Search stays"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              Find your next Tunisian stay
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Verified homes from local hosts across Hammamet, Sidi Bou Said, Tunis, and Djerba.
            </p>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {filteredProperties.length}{' '}
            {filteredProperties.length === 1 ? 'available stay' : 'available stays'}
          </span>
        </div>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-gutter-md items-end"
        >
          <label className="lg:col-span-4 flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">City</span>
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-title-lg text-light-on-surface-variant absolute left-3 pointer-events-none"
              >
                location_on
              </span>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              >
                <option value="all">All cities</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="lg:col-span-3 flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Check-in – Check-out
            </span>
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-title-lg text-light-on-surface-variant absolute left-3 pointer-events-none"
              >
                calendar_today
              </span>
              <select
                value={selectedDatePreset}
                onChange={(e) => setSelectedDatePreset(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                {DATE_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="lg:col-span-3 flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Max price / night
            </span>
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-title-lg text-light-on-surface-variant absolute left-3 pointer-events-none"
              >
                payments
              </span>
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              >
                <option value={500}>Up to 500 DT</option>
                <option value={250}>Up to 250 DT</option>
                <option value={180}>Up to 180 DT</option>
              </select>
            </div>
          </label>

          <div className="lg:col-span-2">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-4 py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                search
              </span>
              <span>Search</span>
            </button>
          </div>
        </form>

        {/* Category & Equipment Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-2 border-t border-light-outline-variant">
          <div
            className="flex flex-wrap items-center gap-gutter-sm"
            role="group"
            aria-label="Category filters"
          >
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              aria-pressed={activeCategory === 'all'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                activeCategory === 'all'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => {
              const selected = activeCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.name)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          <div
            className="flex flex-wrap items-center gap-gutter-sm"
            role="group"
            aria-label="Equipment filters"
          >
            {[
              { id: 'wifi', label: 'Wi-Fi', icon: 'wifi' },
              { id: 'ac', label: 'Air Conditioning', icon: 'ac_unit' },
              { id: 'sea', label: 'Sea View', icon: 'beach_access' },
            ].map((eq) => {
              const active = activeEquipment.includes(eq.id);
              return (
                <button
                  key={eq.id}
                  type="button"
                  onClick={() => toggleEquipment(eq.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-label text-label-md transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                      : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-body-md text-light-primary"
                    aria-hidden="true"
                  >
                    {eq.icon}
                  </span>
                  <span>{eq.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Property Cards Grid */}
      {filteredProperties.length === 0 ? (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-12 flex flex-col items-center justify-center text-center gap-gutter-sm">
          <span
            className="material-symbols-outlined text-4xl text-light-on-surface-variant"
            aria-hidden="true"
          >
            search_off
          </span>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            No stays match these filters
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            Try raising your maximum nightly rate or clearing one of the equipment filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            Reset All Filters
          </button>
        </section>
      ) : (
        <section
          aria-label="Available properties"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"
        >
          {filteredProperties.map((property) => {
            const isFav = favoriteIds.includes(property.id);
            return (
              <article
                key={property.id}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-3 flex flex-col gap-gutter-sm hover:border-light-primary transition-colors duration-state-change"
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => navigate('property-detail', property.id)}
                    className="block w-full overflow-hidden rounded-sm cursor-pointer text-left"
                  >
                    <SafeImage
                      src={property.images[0]}
                      alt={property.title}
                      className="w-full aspect-[4/3] object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(property.id)}
                    aria-label={`Save ${property.title} to favorites`}
                    aria-pressed={isFav}
                    className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface hover:border-light-primary transition-colors duration-state-change cursor-pointer"
                  >
                    <span
                      className={`material-symbols-outlined text-title-lg ${
                        isFav ? 'material-symbols-filled text-light-error' : ''
                      }`}
                      aria-hidden="true"
                    >
                      favorite
                    </span>
                  </button>
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface">
                    {property.category}
                  </span>
                </div>

                <div className="px-1 pt-1 flex-1 flex flex-col justify-between gap-gutter-sm">
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div>
                      <button
                        type="button"
                        onClick={() => navigate('property-detail', property.id)}
                        className="text-left hover:text-light-primary transition-colors duration-state-change cursor-pointer"
                      >
                        <h2 className="font-title text-title-md text-light-on-surface">
                          {property.title}
                        </h2>
                      </button>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {property.city} · Hosted by {property.hostShort} ·{' '}
                        {property.category === 'Studio'
                          ? 'Studio'
                          : `${property.beds} ${property.beds === 1 ? 'bed' : 'beds'}`}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface shrink-0 tabular-nums">
                      <span
                        className="material-symbols-outlined material-symbols-filled text-body-md text-accent"
                        aria-hidden="true"
                      >
                        star
                      </span>
                      {property.rating.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                    <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      {property.pricePerNight} DT{' '}
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        / night
                      </span>
                    </p>
                    <span
                      className={
                        property.id === 'prop-hammamet'
                          ? 'font-label text-label-md text-light-primary'
                          : 'font-body text-body-sm text-light-on-surface-variant'
                      }
                    >
                      {property.highlight}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
