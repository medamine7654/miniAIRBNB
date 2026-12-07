import React, { useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { BookingStatus } from '../types';

const STATUS_BADGE_CLASS: Record<BookingStatus, string> = {
  CONFIRMED: 'bg-success-container text-on-success-container',
  PENDING: 'bg-warning-container text-on-warning-container',
  CANCELLED: 'bg-light-error-container text-light-on-error-container',
};

export const BookingsManagerView: React.FC = () => {
  const {
    bookings,
    currentUser,
    cancelBooking,
    updateBookingStatus,
    publishReview,
    openThreadForHost,
    navigate,
  } = useApp();

  const [perspective, setPerspective] = useState<'client' | 'host'>(
    currentUser.role === 'Propriétaire' ? 'host' : 'client',
  );
  const [reviewOpenBookingId, setReviewOpenBookingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>(
    'Bright apartment, spotless terrace, and Sara made check-in effortless.',
  );

  const clientBookings = useMemo(
    () => bookings.filter((b) => b.guestId === currentUser.id || b.guestId === 'user-ahmed'),
    [bookings, currentUser.id],
  );

  const hostRequests = useMemo(
    () =>
      bookings.filter(
        (b) => b.hostId === 'user-sara' && b.id !== 'bk-4821',
      ),
    [bookings],
  );

  const latestConfirmed = useMemo(
    () => clientBookings.find((b) => b.status === 'CONFIRMED'),
    [clientBookings],
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header & Role View Switcher */}
      <section className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Trips & Bookings Manager
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Track reservation statuses (PENDING, CONFIRMED, CANCELLED), review completed stays, or
            manage incoming host requests.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Booking perspective"
          className="inline-flex p-1 rounded-sm bg-light-surface-container border border-light-outline-variant gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={perspective === 'client'}
            onClick={() => setPerspective('client')}
            className={`px-4 py-2 rounded-sm font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
              perspective === 'client'
                ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            My Trips (Client)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={perspective === 'host'}
            onClick={() => setPerspective('host')}
            className={`px-4 py-2 rounded-sm font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
              perspective === 'host'
                ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Host Requests (Propriétaire)
          </button>
        </div>
      </section>

      {/* Confirmation Alert Banner */}
      {latestConfirmed && perspective === 'client' && (
        <section
          aria-label="Recent booking alert"
          className="bg-success-container text-on-success-container border border-light-outline-variant rounded p-4 flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
              check_circle
            </span>
            <div>
              <p className="font-title text-title-md">
                Booking confirmed by {latestConfirmed.hostName}
              </p>
              <p className="font-body text-body-sm">
                Your {latestConfirmed.nights}-night stay at {latestConfirmed.propertyTitle} (
                {latestConfirmed.checkInLabel} – {latestConfirmed.checkOutLabel}) is CONFIRMED.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openThreadForHost(latestConfirmed.propertyId)}
            className="px-3.5 py-2 rounded-sm bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:border-light-primary border border-light-outline-variant shrink-0 cursor-pointer"
          >
            Open Chat
          </button>
        </section>
      )}

      {/* Panel 1: Client Trips */}
      {perspective === 'client' ? (
        <section className="flex flex-col gap-gutter-md">
          {clientBookings.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-10 text-center flex flex-col items-center gap-gutter-sm">
              <p className="font-headline text-headline-sm text-light-on-surface">
                No trips booked yet
              </p>
              <button
                type="button"
                onClick={() => navigate('explore')}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer"
              >
                Explore Tunisian Stays
              </button>
            </div>
          ) : (
            clientBookings.map((booking) => {
              const hostFirst = booking.hostName.split(' ')[0];
              const isReviewOpen = reviewOpenBookingId === booking.id;
              return (
                <React.Fragment key={booking.id}>
                  <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-center">
                    <SafeImage
                      src={booking.imageUrl}
                      alt={booking.propertyTitle}
                      className="md:col-span-3 w-full aspect-[4/3] object-cover rounded-sm"
                    />
                    <div className="md:col-span-6 flex flex-col gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        <span
                          className={`px-2.5 py-1 rounded-full font-label text-label-md ${STATUS_BADGE_CLASS[booking.status]}`}
                        >
                          {booking.status}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          Booking {booking.code}
                        </span>
                      </div>
                      <h2 className="font-headline text-title-lg text-light-on-surface">
                        {booking.propertyTitle}
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {booking.city} · Hosted by {booking.hostName} · {booking.checkInLabel} –{' '}
                        {booking.checkOutLabel} ({booking.nights} nights)
                      </p>
                      <p
                        className={`font-mono text-mono-md tabular-nums ${
                          booking.status === 'CANCELLED'
                            ? 'text-light-on-surface-variant'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {booking.nightlyRate} DT / night ·{' '}
                        {booking.status === 'CANCELLED'
                          ? 'Refunded'
                          : booking.status === 'CONFIRMED'
                            ? `Total paid: ${booking.totalPrice} DT`
                            : `Total: ${booking.totalPrice} DT`}
                      </p>
                    </div>

                    <div className="md:col-span-3 flex flex-col gap-gutter-sm items-end">
                      {booking.status === 'CONFIRMED' && (
                        <>
                          <button
                            type="button"
                            disabled={booking.reviewSubmitted}
                            onClick={() =>
                              setReviewOpenBookingId(isReviewOpen ? null : booking.id)
                            }
                            className={`w-full inline-flex items-center justify-center gap-gutter-sm px-4 py-2.5 rounded-sm font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                              booking.reviewSubmitted
                                ? 'bg-success-container text-on-success-container cursor-default'
                                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                            }`}
                          >
                            <span
                              className="material-symbols-outlined text-title-md"
                              aria-hidden="true"
                            >
                              {booking.reviewSubmitted ? 'check_circle' : 'rate_review'}
                            </span>
                            <span>
                              {booking.reviewSubmitted ? 'Review Published' : 'Leave a Review'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openThreadForHost(booking.propertyId)}
                            className="w-full inline-flex items-center justify-center gap-gutter-sm px-4 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:border-light-primary cursor-pointer"
                          >
                            Message {hostFirst}
                          </button>
                        </>
                      )}

                      {booking.status === 'PENDING' && (
                        <>
                          <button
                            type="button"
                            onClick={() => openThreadForHost(booking.propertyId)}
                            className="w-full inline-flex items-center justify-center gap-gutter-sm px-4 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:border-light-primary cursor-pointer"
                          >
                            Message {hostFirst}
                          </button>
                          <button
                            type="button"
                            onClick={() => cancelBooking(booking.id)}
                            className="w-full inline-flex items-center justify-center px-4 py-2 rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-md hover:opacity-90 cursor-pointer"
                          >
                            Cancel Request
                          </button>
                        </>
                      )}

                      {booking.status === 'CANCELLED' && (
                        <button
                          type="button"
                          onClick={() => navigate('property-detail', booking.propertyId)}
                          className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:border-light-primary cursor-pointer"
                        >
                          View Listing
                        </button>
                      )}
                    </div>
                  </article>

                  {/* Post-Stay Review Drawer */}
                  {isReviewOpen && (
                    <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-5 flex flex-col gap-gutter-md">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-headline text-title-lg text-light-on-surface">
                          Rate your stay at {booking.propertyTitle}
                        </h3>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setReviewRating(star)}
                                aria-label={`Rate ${star} stars`}
                                className="cursor-pointer"
                              >
                                <span
                                  className={`material-symbols-outlined text-title-lg ${
                                    star <= reviewRating
                                      ? 'material-symbols-filled text-accent'
                                      : 'text-light-outline'
                                  }`}
                                >
                                  star
                                </span>
                              </button>
                            ))}
                          </div>
                          <span className="font-mono text-mono-sm text-accent tabular-nums">
                            {reviewRating} / 5 Stars
                          </span>
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder={`Share how your stay with ${hostFirst} went...`}
                        className="w-full p-3 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                      <div className="flex items-center justify-end gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => setReviewOpenBookingId(null)}
                          className="px-4 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            publishReview(
                              booking.id,
                              booking.propertyId,
                              reviewRating,
                              reviewComment,
                            );
                            setReviewOpenBookingId(null);
                          }}
                          className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
                        >
                          Publish Review
                        </button>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })
          )}
        </section>
      ) : (
        /* Panel 2: Host Requests */
        <section className="flex flex-col gap-gutter-md">
          {hostRequests.map((req) => (
            <article
              key={req.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-center"
            >
              <div className="md:col-span-3 flex items-center gap-gutter-sm">
                <SafeImage
                  src={req.guestAvatar}
                  alt={req.guestName}
                  fallbackText="AM"
                  className="w-12 h-12 rounded-full object-cover border border-light-outline-variant shrink-0"
                />
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface">
                    {req.guestName}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Verified Client
                  </p>
                </div>
              </div>

              <div className="md:col-span-5 flex flex-col gap-gutter-xs">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span
                    className={`px-2.5 py-1 rounded-full font-label text-label-md ${STATUS_BADGE_CLASS[req.status]}`}
                  >
                    {req.status}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {req.checkInLabel} – {req.checkOutLabel} ({req.nights} nights)
                  </span>
                </div>
                <p className="font-title text-title-md text-light-on-surface">
                  {req.propertyTitle} · {req.nightlyRate * req.nights} DT payout
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {req.arrivalNote ?? 'No calendar overlap detected · 2 guests arriving 15:00'}
                </p>
              </div>

              <div className="md:col-span-4 flex flex-wrap items-center justify-end gap-gutter-sm">
                {req.status === 'PENDING' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(req.id, 'CONFIRMED')}
                      className="px-4 py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                    >
                      Accept Request
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(req.id, 'CANCELLED')}
                      className="px-4 py-2.5 rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-lg hover:opacity-90 cursor-pointer whitespace-nowrap"
                    >
                      Decline
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate('host-studio')}
                    className="px-4 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:border-light-primary cursor-pointer"
                  >
                    View Calendar
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
};
