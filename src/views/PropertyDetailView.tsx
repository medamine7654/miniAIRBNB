import React, { useEffect, useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';

export const PropertyDetailView: React.FC = () => {
  const {
    properties,
    selectedPropertyId,
    equipmentTags,
    isDateRangeAvailable,
    createBooking,
    openThreadForHost,
    navigate,
  } = useApp();

  const property = useMemo(
    () => properties.find((p) => p.id === selectedPropertyId) ?? properties[0],
    [properties, selectedPropertyId],
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [checkInDay, setCheckInDay] = useState<number>(19);
  const [nights, setNights] = useState<number>(5);
  const [guests, setGuests] = useState<number>(2);
  const [bookingSentCode, setBookingSentCode] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  useEffect(() => {
    setActiveImageIdx(0);
    setBookingSentCode(null);
    setBookingError(null);
    // Pick a clean default date that is available for this property
    const candidateDays = [19, 25, 12, 1, 14];
    const firstAvailable = candidateDays.find(
      (d) => isDateRangeAvailable(property.id, d, 5).available,
    );
    setCheckInDay(firstAvailable ?? 19);
  }, [property.id]);

  const checkOutDay = checkInDay + nights;
  const checkInLabel = `Oct ${String(checkInDay).padStart(2, '0')}, 2026`;
  const checkOutLabel = `Oct ${String(checkOutDay).padStart(2, '0')}, 2026`;

  const availability = useMemo(
    () => isDateRangeAvailable(property.id, checkInDay, nights),
    [isDateRangeAvailable, property.id, checkInDay, nights],
  );

  const subtotal = property.pricePerNight * nights;
  const total = subtotal + property.cleaningFee;

  const propertyEquipment = useMemo(
    () => equipmentTags.filter((tag) => property.equipmentIds.includes(tag.id)),
    [equipmentTags, property.equipmentIds],
  );

  const handleRequestBooking = () => {
    setBookingError(null);
    const result = createBooking({
      propertyId: property.id,
      checkInDayOct: checkInDay,
      nights,
      guests,
    });
    if (!result.ok) {
      setBookingError(result.error ?? 'Selected dates are unavailable.');
      return;
    }
    setBookingSentCode(result.booking?.code ?? 'PENDING');
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Title & Meta */}
      <section className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
              {property.category} · {property.city}
            </span>
            <span className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface tabular-nums">
              <span
                className="material-symbols-outlined material-symbols-filled text-body-md text-accent"
                aria-hidden="true"
              >
                star
              </span>
              {property.rating.toFixed(2)} ({property.reviewCount} reviews)
            </span>
          </div>
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            {property.detailTitle}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {property.detailSummary}
          </p>
        </div>
      </section>

      {/* Image Gallery (3-Photo Editorial Grid) */}
      <section aria-label="Property gallery" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
        <div className="lg:col-span-8">
          <SafeImage
            src={property.images[activeImageIdx] ?? property.images[0]}
            alt={property.detailTitle}
            className="w-full h-[320px] sm:h-[420px] object-cover rounded border border-light-outline-variant"
          />
        </div>
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 gap-gutter-md">
          {[1, 2].map((idx) => {
            const thumbSrc = property.images[idx] ?? property.images[0];
            const isActive = activeImageIdx === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={`text-left rounded overflow-hidden border transition-colors duration-state-change cursor-pointer ${
                  isActive
                    ? 'border-light-primary ring-2 ring-light-primary'
                    : 'border-light-outline-variant hover:border-light-primary'
                }`}
              >
                <SafeImage
                  src={thumbSrc}
                  alt={`${property.title} view ${idx + 1}`}
                  className="w-full h-[140px] sm:h-[202px] object-cover"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-Column Details + Sticky Booking Widget */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left 7 Columns: Host, Description, Amenities, Reviews */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-xl">
          {/* Host Card & Message Host Action */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <SafeImage
                src={property.hostAvatar}
                alt={property.hostName}
                fallbackText={property.hostInitials}
                className="w-14 h-14 rounded-full object-cover border border-light-outline-variant shrink-0"
              />
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Hosted by {property.hostName}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Propriétaire · Verified Host · Responds within 15 min
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openThreadForHost(property.id)}
              className="inline-flex items-center justify-center gap-gutter-sm px-4 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:border-light-primary hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer whitespace-nowrap"
            >
              <span
                className="material-symbols-outlined text-title-lg text-light-primary"
                aria-hidden="true"
              >
                chat_bubble
              </span>
              <span>Message {property.hostShort}</span>
            </button>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              About this stay
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              {property.description}
            </p>
          </div>

          {/* Amenities */}
          <div className="flex flex-col gap-gutter-md pt-4 border-t border-light-outline-variant">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Included equipment & amenities
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              {propertyEquipment.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-gutter-sm text-light-on-surface"
                >
                  <span
                    className="material-symbols-outlined text-title-lg text-light-primary"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="font-body text-body-md">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Post-Stay Reviews */}
          <div className="flex flex-col gap-gutter-md pt-4 border-t border-light-outline-variant">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Guest reviews ({property.reviewCount})
              </h2>
              <span className="inline-flex items-center gap-1 font-label text-label-lg text-light-on-surface tabular-nums">
                <span
                  className="material-symbols-outlined material-symbols-filled text-title-md text-accent"
                  aria-hidden="true"
                >
                  star
                </span>
                {property.rating.toFixed(2)} average
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              {property.reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {rev.authorName}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {rev.dateLabel}
                      </p>
                    </div>
                    <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {rev.rating.toFixed(1)} ★
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {rev.comment}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Date-Range Booking Widget */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-gutter-md">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-mono text-headline-md text-light-on-surface tabular-nums">
                {property.pricePerNight} DT{' '}
                <span className="font-body text-body-md text-light-on-surface-variant">
                  / night
                </span>
              </p>
              <span
                className={`px-2.5 py-1 rounded-full font-label text-label-md whitespace-nowrap ${
                  availability.available
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-light-error-container text-light-on-error-container'
                }`}
              >
                {availability.available ? 'Dates Available' : 'Dates Conflict'}
              </span>
            </div>

            {/* Date & Guest Inputs */}
            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1 p-3 rounded-sm border border-light-outline-variant bg-light-surface-container-low">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Check-in
                </span>
                <select
                  value={checkInDay}
                  onChange={(e) => {
                    setCheckInDay(Number(e.target.value));
                    setBookingSentCode(null);
                    setBookingError(null);
                  }}
                  className="bg-transparent border-0 p-0 font-mono text-mono-md text-light-on-surface focus:ring-0 focus:outline-none cursor-pointer"
                >
                  {[1, 5, 7, 12, 18, 19, 21, 24, 25].map((day) => (
                    <option key={day} value={day}>
                      Oct {String(day).padStart(2, '0')}, 2026
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex flex-col gap-1 p-3 rounded-sm border border-light-outline-variant bg-light-surface-container-low">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Check-out
                </span>
                <span className="font-mono text-mono-md text-light-on-surface">{checkOutLabel}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Nights</span>
                <select
                  value={nights}
                  onChange={(e) => {
                    setNights(Number(e.target.value));
                    setBookingSentCode(null);
                  }}
                  className="w-full px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <option value={3}>3 nights</option>
                  <option value={4}>4 nights</option>
                  <option value={5}>5 nights</option>
                  <option value={7}>7 nights</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">Guests</span>
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  {Array.from({ length: property.guestsMax }, (_, i) => i + 1).map((g) => (
                    <option key={g} value={g}>
                      {g} {g === 1 ? 'guest' : 'guests'}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Anti-Overlap Calendar Check Notice */}
            <div
              className={`p-3 rounded-sm border flex items-start gap-gutter-sm ${
                availability.available
                  ? 'bg-light-surface-container-low border-light-outline-variant'
                  : 'bg-light-error-container border-light-error text-light-on-error-container'
              }`}
            >
              <span
                className={`material-symbols-outlined text-title-lg shrink-0 ${
                  availability.available ? 'text-light-primary' : 'text-light-error'
                }`}
                aria-hidden="true"
              >
                {availability.available ? 'event_available' : 'event_busy'}
              </span>
              <p className="font-body text-body-sm">
                {availability.available
                  ? `Anti-overlap verified: no conflicting bookings between ${checkInLabel} and ${checkOutLabel}.`
                  : availability.conflictReason}
              </p>
            </div>

            {/* Auto-Calculated Price Breakdown */}
            <div className="flex flex-col gap-gutter-sm pt-2 border-t border-light-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  {property.pricePerNight} DT × {nights} nights
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {subtotal} DT
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Cleaning & service fee
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {property.cleaningFee} DT
                </span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                <span className="font-title text-title-md text-light-on-surface">Total</span>
                <span className="font-mono text-title-lg text-light-on-surface tabular-nums">
                  {total} DT
                </span>
              </div>
            </div>

            {/* Primary CTA */}
            <button
              type="button"
              disabled={!availability.available}
              onClick={handleRequestBooking}
              className={`w-full inline-flex items-center justify-center gap-gutter-sm px-5 py-3 rounded-sm font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                availability.available
                  ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                  : 'bg-light-surface-container-high text-light-on-surface-variant cursor-not-allowed'
              }`}
            >
              <span>Request Booking · {total} DT</span>
            </button>

            {bookingError && (
              <div className="p-3 rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-md">
                {bookingError}
              </div>
            )}

            {bookingSentCode && (
              <div className="p-3 rounded-sm bg-warning-container text-on-warning-container flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md">
                  Booking {bookingSentCode} sent to {property.hostShort} (PENDING)
                </span>
                <button
                  type="button"
                  onClick={() => navigate('bookings')}
                  className="font-label text-label-md underline cursor-pointer"
                >
                  View in Bookings
                </button>
              </div>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
};
