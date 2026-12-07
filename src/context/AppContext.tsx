import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_CATEGORIES,
  INITIAL_EQUIPMENT,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROPERTIES,
  INITIAL_THREADS,
  INITIAL_USERS,
} from '../data/seed';
import {
  AccountStatus,
  AppNotification,
  AppRoute,
  Booking,
  BookingStatus,
  CategoryItem,
  EquipmentTag,
  MessageThread,
  Property,
  UserAccount,
  UserRole,
} from '../types';

interface NewBookingPayload {
  propertyId: string;
  checkInDayOct: number;
  nights: number;
  guests: number;
}

interface NewPropertyPayload {
  title: string;
  city: string;
  category: string;
  pricePerNight: number;
  equipmentIds: string[];
  description: string;
  beds: number;
  guestsMax: number;
}

interface AppContextValue {
  route: AppRoute;
  navigate: (next: AppRoute, propertyId?: string) => void;
  selectedPropertyId: string;
  setSelectedPropertyId: (id: string) => void;
  selectedThreadId: string;
  setSelectedThreadId: (id: string) => void;
  currentUser: UserAccount;
  isSignedIn: boolean;
  users: UserAccount[];
  properties: Property[];
  bookings: Booking[];
  threads: MessageThread[];
  categories: CategoryItem[];
  equipmentTags: EquipmentTag[];
  favoriteIds: string[];
  notifications: AppNotification[];
  unreadMessagesCount: number;
  toggleFavorite: (propertyId: string) => void;
  isDateRangeAvailable: (propertyId: string, checkInDayOct: number, nights: number) => {
    available: boolean;
    conflictReason?: string;
  };
  createBooking: (payload: NewBookingPayload) => { ok: boolean; booking?: Booking; error?: string };
  cancelBooking: (bookingId: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  publishReview: (bookingId: string, propertyId: string, rating: number, comment: string) => void;
  sendMessage: (threadId: string, text: string) => void;
  openThreadForHost: (propertyId: string) => void;
  markThreadRead: (threadId: string) => void;
  markAllNotificationsRead: () => void;
  updateProperty: (propertyId: string, patch: Partial<Property>) => void;
  createProperty: (payload: NewPropertyPayload) => Property;
  toggleBlockedDay: (propertyId: string, day: number) => void;
  updateUserProfile: (patch: Partial<UserAccount>) => void;
  updateUserStatus: (userId: string, status: AccountStatus, verifiedId?: boolean) => void;
  addCategory: (name: string) => void;
  addEquipmentTag: (label: string) => void;
  signInAsUser: (userId: string, destination?: AppRoute) => void;
  signInWithForm: (email: string, fullName?: string, role?: UserRole, isSignUp?: boolean) => void;
  signOut: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>('explore');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('prop-hammamet');
  const [selectedThreadId, setSelectedThreadId] = useState<string>('thread-sara');
  const [currentUserId, setCurrentUserId] = useState<string>('user-ahmed');
  const [isSignedIn, setIsSignedIn] = useState<boolean>(true);

  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [threads, setThreads] = useState<MessageThread[]>(INITIAL_THREADS);
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [equipmentTags, setEquipmentTags] = useState<EquipmentTag[]>(INITIAL_EQUIPMENT);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(['prop-hammamet']);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? users[0],
    [users, currentUserId],
  );

  const unreadMessagesCount = useMemo(
    () => threads.reduce((sum, t) => sum + t.unreadCount, 0),
    [threads],
  );

  const navigate = (next: AppRoute, propertyId?: string) => {
    if (propertyId) {
      setSelectedPropertyId(propertyId);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFavorite = (propertyId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(propertyId) ? prev.filter((id) => id !== propertyId) : [...prev, propertyId],
    );
  };

  const isDateRangeAvailable = (propertyId: string, checkInDayOct: number, nights: number) => {
    const property = properties.find((p) => p.id === propertyId);
    if (!property) {
      return { available: false, conflictReason: 'Property not found.' };
    }
    const checkOutDay = checkInDayOct + nights;
    const requestedDays: number[] = [];
    for (let d = checkInDayOct; d < checkOutDay; d++) {
      requestedDays.push(d);
    }

    const blockedConflict = requestedDays.find((d) => property.blockedDaysOct2026.includes(d));
    if (blockedConflict !== undefined) {
      return {
        available: false,
        conflictReason: `Oct ${blockedConflict}, 2026 is blocked by host.`,
      };
    }

    const confirmedBookings = bookings.filter(
      (b) =>
        b.propertyId === propertyId &&
        b.status === 'CONFIRMED' &&
        b.checkInDayOct !== undefined &&
        b.checkOutDayOct !== undefined,
    );

    for (const b of confirmedBookings) {
      const overlap = checkInDayOct < (b.checkOutDayOct ?? 0) && checkOutDay > (b.checkInDayOct ?? 0);
      if (overlap) {
        return {
          available: false,
          conflictReason: `Overlaps with confirmed booking ${b.code} (${b.checkInLabel} – ${b.checkOutLabel}).`,
        };
      }
    }

    return { available: true };
  };

  const createBooking = (payload: NewBookingPayload) => {
    const property = properties.find((p) => p.id === payload.propertyId);
    if (!property) {
      return { ok: false, error: 'Selected property could not be found.' };
    }
    const check = isDateRangeAvailable(payload.propertyId, payload.checkInDayOct, payload.nights);
    if (!check.available) {
      return { ok: false, error: check.conflictReason };
    }

    const checkOutDay = payload.checkInDayOct + payload.nights;
    const codeNumber = 4910 + bookings.length;
    const totalPrice = property.pricePerNight * payload.nights + property.cleaningFee;
    const newBooking: Booking = {
      id: `bk-${codeNumber}`,
      code: `#BK-${codeNumber}`,
      propertyId: property.id,
      propertyTitle: property.title,
      city: property.city,
      imageUrl: property.images[0],
      hostId: property.hostId,
      hostName: property.hostName,
      guestId: currentUser.id,
      guestName: currentUser.fullName,
      guestAvatar: currentUser.avatarUrl,
      checkInLabel: `Oct ${String(payload.checkInDayOct).padStart(2, '0')}, 2026`,
      checkOutLabel: `Oct ${String(checkOutDay).padStart(2, '0')}, 2026`,
      checkInDayOct: payload.checkInDayOct,
      checkOutDayOct: checkOutDay,
      nights: payload.nights,
      guests: payload.guests,
      nightlyRate: property.pricePerNight,
      cleaningFee: property.cleaningFee,
      totalPrice,
      status: 'PENDING',
      arrivalNote: `${payload.guests} guests arriving 15:00`,
    };

    setBookings((prev) => [newBooking, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Booking request sent (${newBooking.code})`,
        detail: `${property.title} · ${newBooking.checkInLabel} – ${newBooking.checkOutLabel} is PENDING.`,
        timeLabel: 'Just now',
        unread: true,
        targetRoute: 'bookings',
      },
      ...prev,
    ]);

    return { ok: true, booking: newBooking };
  };

  const cancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'CANCELLED' } : b)),
    );
  };

  const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)));
    if (target) {
      setThreads((prev) =>
        prev.map((t) =>
          t.propertyId === target.propertyId ? { ...t, bookingStatus: status } : t,
        ),
      );
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title:
            status === 'CONFIRMED'
              ? `Booking ${target.code} confirmed`
              : `Booking ${target.code} declined`,
          detail: `${target.propertyTitle} (${target.checkInLabel} – ${target.checkOutLabel})`,
          timeLabel: 'Just now',
          unread: true,
          targetRoute: 'bookings',
        },
        ...prev,
      ]);
    }
  };

  const publishReview = (bookingId: string, propertyId: string, rating: number, comment: string) => {
    const trimmed = comment.trim();
    if (!trimmed) return;
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, reviewSubmitted: true } : b)),
    );
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id !== propertyId) return p;
        const nextCount = p.reviewCount + 1;
        const nextRating = Number(((p.rating * p.reviewCount + rating) / nextCount).toFixed(2));
        return {
          ...p,
          reviewCount: nextCount,
          rating: nextRating,
          reviews: [
            {
              id: `rev-${Date.now()}`,
              authorName: `${currentUser.firstName} ${currentUser.lastName.charAt(0)}.`,
              dateLabel: 'October 2026',
              rating,
              comment: trimmed,
            },
            ...p.reviews,
          ],
        };
      }),
    );
  };

  const markThreadRead = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t)),
    );
  };

  const sendMessage = (threadId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadCount: 0,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderRole: currentUser.role === 'Propriétaire' ? 'host' : 'guest',
                  senderName: currentUser.firstName,
                  text: trimmed,
                  timestamp: `${hh}:${mm}`,
                },
              ],
            }
          : t,
      ),
    );
  };

  const openThreadForHost = (propertyId: string) => {
    const existing = threads.find((t) => t.propertyId === propertyId);
    if (existing) {
      setSelectedThreadId(existing.id);
      markThreadRead(existing.id);
      navigate('messages');
      return;
    }
    const property = properties.find((p) => p.id === propertyId);
    if (!property) {
      navigate('messages');
      return;
    }
    const newThread: MessageThread = {
      id: `thread-${property.id}`,
      propertyId: property.id,
      propertyTitle: property.title,
      hostId: property.hostId,
      hostName: property.hostName,
      hostAvatar: property.hostAvatar,
      hostInitials: property.hostInitials,
      dateRange: 'Oct 2026 inquiry',
      nightlyRate: property.pricePerNight,
      bookingStatus: 'PENDING',
      unreadCount: 0,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderRole: 'host',
          senderName: property.hostName,
          text: `Marhaba! Feel free to ask anything about ${property.title} in ${property.city}.`,
          timestamp: 'Today',
        },
      ],
    };
    setThreads((prev) => [newThread, ...prev]);
    setSelectedThreadId(newThread.id);
    navigate('messages');
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const updateProperty = (propertyId: string, patch: Partial<Property>) => {
    setProperties((prev) =>
      prev.map((p) => (p.id === propertyId ? { ...p, ...patch } : p)),
    );
  };

  const createProperty = (payload: NewPropertyPayload): Property => {
    const templateImg = properties[0]?.images ?? [];
    const newProp: Property = {
      id: `prop-${Date.now()}`,
      title: payload.title,
      detailTitle: payload.title,
      city: payload.city,
      address: `${payload.city}, Tunisia`,
      category: payload.category,
      hostId: currentUser.id,
      hostName: currentUser.fullName,
      hostShort: currentUser.firstName,
      hostAvatar: currentUser.avatarUrl,
      hostInitials: currentUser.initials,
      beds: payload.beds,
      guestsMax: payload.guestsMax,
      pricePerNight: payload.pricePerNight,
      cleaningFee: 35,
      rating: 5.0,
      reviewCount: 1,
      highlight: 'New listing',
      detailSummary: `${payload.city} · ${payload.beds} bedrooms · ${payload.guestsMax} guests`,
      description: payload.description,
      equipmentIds: payload.equipmentIds,
      images: templateImg,
      status: 'ACTIVE',
      blockedDaysOct2026: [],
      reviews: [
        {
          id: `rev-init-${Date.now()}`,
          authorName: 'Verified Inspector',
          dateLabel: 'October 2026',
          rating: 5.0,
          comment: 'Newly verified property ready for Tunisian travelers.',
        },
      ],
    };
    setProperties((prev) => [newProp, ...prev]);
    setCategories((prev) =>
      prev.map((c) =>
        c.name === payload.category ? { ...c, listingsCount: c.listingsCount + 1 } : c,
      ),
    );
    return newProp;
  };

  const toggleBlockedDay = (propertyId: string, day: number) => {
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id !== propertyId) return p;
        const exists = p.blockedDaysOct2026.includes(day);
        return {
          ...p,
          blockedDaysOct2026: exists
            ? p.blockedDaysOct2026.filter((d) => d !== day)
            : [...p.blockedDaysOct2026, day],
        };
      }),
    );
  };

  const updateUserProfile = (patch: Partial<UserAccount>) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== currentUser.id) return u;
        const firstName = patch.firstName ?? u.firstName;
        const lastName = patch.lastName ?? u.lastName;
        return {
          ...u,
          ...patch,
          fullName: `${firstName} ${lastName}`.trim(),
        };
      }),
    );
  };

  const updateUserStatus = (userId: string, status: AccountStatus, verifiedId?: boolean) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status, verifiedId: verifiedId !== undefined ? verifiedId : u.verifiedId }
          : u,
      ),
    );
  };

  const addCategory = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) return;
    setCategories((prev) => [
      ...prev,
      { id: `cat-${Date.now()}`, name: trimmed, listingsCount: 0 },
    ]);
  };

  const addEquipmentTag = (label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    if (equipmentTags.some((t) => t.label.toLowerCase() === trimmed.toLowerCase())) return;
    setEquipmentTags((prev) => [
      ...prev,
      { id: trimmed.toLowerCase().replace(/\s+/g, '-'), label: trimmed, icon: 'check_circle' },
    ]);
  };

  const signInAsUser = (userId: string, destination: AppRoute = 'explore') => {
    setCurrentUserId(userId);
    setIsSignedIn(true);
    navigate(destination);
  };

  const signInWithForm = (
    email: string,
    fullName?: string,
    role: UserRole = 'Client',
    isSignUp = false,
  ) => {
    const existing = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!isSignUp && existing) {
      setCurrentUserId(existing.id);
      setIsSignedIn(true);
      if (existing.role === 'Propriétaire') {
        navigate('host-studio');
      } else if (existing.role === 'Administrateur') {
        navigate('admin');
      } else {
        navigate('explore');
      }
      return;
    }

    const cleanName = (fullName || email.split('@')[0] || 'Guest User').trim();
    const parts = cleanName.split(/\s+/);
    const firstName = parts[0] || 'Guest';
    const lastName = parts.slice(1).join(' ') || 'Traveler';
    const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    const newUser: UserAccount = {
      id: `user-${Date.now()}`,
      firstName,
      lastName,
      fullName: cleanName,
      email: email.trim(),
      phone: '+216 20 000 000',
      city: 'Tunis',
      role,
      status: 'ACTIVE',
      verifiedId: false,
      memberSince: 'December 2026',
      completedStays: 0,
      bio: 'New Mini Airbnb community member.',
      initials,
      notifyConfirmations: true,
      notifyMessages: true,
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUserId(newUser.id);
    setIsSignedIn(true);
    navigate(role === 'Propriétaire' ? 'host-studio' : 'explore');
  };

  const signOut = () => {
    setIsSignedIn(false);
    navigate('auth');
  };

  const value: AppContextValue = {
    route,
    navigate,
    selectedPropertyId,
    setSelectedPropertyId,
    selectedThreadId,
    setSelectedThreadId,
    currentUser,
    isSignedIn,
    users,
    properties,
    bookings,
    threads,
    categories,
    equipmentTags,
    favoriteIds,
    notifications,
    unreadMessagesCount,
    toggleFavorite,
    isDateRangeAvailable,
    createBooking,
    cancelBooking,
    updateBookingStatus,
    publishReview,
    sendMessage,
    openThreadForHost,
    markThreadRead,
    markAllNotificationsRead,
    updateProperty,
    createProperty,
    toggleBlockedDay,
    updateUserProfile,
    updateUserStatus,
    addCategory,
    addEquipmentTag,
    signInAsUser,
    signInWithForm,
    signOut,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
