export type UserRole = 'Client' | 'Propriétaire' | 'Administrateur';
export type AccountStatus = 'ACTIVE' | 'PENDING' | 'SUSPENDED';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export type AppRoute =
  | 'explore'
  | 'property-detail'
  | 'bookings'
  | 'messages'
  | 'host-studio'
  | 'admin'
  | 'profile'
  | 'auth';

export interface UserAccount {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  role: UserRole;
  status: AccountStatus;
  verifiedId: boolean;
  memberSince: string;
  completedStays: number;
  bio: string;
  avatarUrl?: string;
  initials: string;
  notifyConfirmations: boolean;
  notifyMessages: boolean;
}

export interface ReviewItem {
  id: string;
  authorName: string;
  dateLabel: string;
  rating: number;
  comment: string;
}

export interface Property {
  id: string;
  title: string;
  detailTitle: string;
  city: string;
  address: string;
  category: string;
  hostId: string;
  hostName: string;
  hostShort: string;
  hostAvatar?: string;
  hostInitials: string;
  beds: number;
  guestsMax: number;
  pricePerNight: number;
  cleaningFee: number;
  rating: number;
  reviewCount: number;
  highlight: string;
  detailSummary: string;
  description: string;
  equipmentIds: string[];
  images: string[];
  status: 'ACTIVE' | 'DRAFT';
  blockedDaysOct2026: number[];
  reviews: ReviewItem[];
}

export interface Booking {
  id: string;
  code: string;
  propertyId: string;
  propertyTitle: string;
  city: string;
  imageUrl: string;
  hostId: string;
  hostName: string;
  guestId: string;
  guestName: string;
  guestAvatar?: string;
  checkInLabel: string;
  checkOutLabel: string;
  checkInDayOct?: number;
  checkOutDayOct?: number;
  nights: number;
  guests: number;
  nightlyRate: number;
  cleaningFee: number;
  totalPrice: number;
  status: BookingStatus;
  reviewSubmitted?: boolean;
  arrivalNote?: string;
}

export interface ChatMessage {
  id: string;
  senderRole: 'guest' | 'host';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface MessageThread {
  id: string;
  propertyId: string;
  propertyTitle: string;
  hostId: string;
  hostName: string;
  hostAvatar?: string;
  hostInitials: string;
  dateRange: string;
  nightlyRate: number;
  bookingStatus: BookingStatus;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface CategoryItem {
  id: string;
  name: string;
  listingsCount: number;
}

export interface EquipmentTag {
  id: string;
  label: string;
  icon: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  unread: boolean;
  targetRoute: AppRoute;
}
