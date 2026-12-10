export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const ROLES = {
  ADMIN: 'R1',
  DOCTOR: 'R2',
  PATIENT: 'R3',
  RECEPTIONIST: 'R4',
};

export const POSITION = {
  BACHELOR: 'POS1',
  DOCTOR: 'POS2',
  MASTER: 'POS3',
  PHD: 'POS4',
};

export const GENDER = {
  MALE: 'M',
  FEMALE: 'F',
  OTHER: 'O',
};

export const STATUS = {
  PENDING: 'S1',
  CONFIRMED: 'S2',
  COMPLETED: 'S3',
  CANCELLED: 'S4',
  ADMIN_CANCELLED: 'S6',
  EXPIRED: 'S7',
  WAITING_ADMIN_RESCHEDULE: 'S8',
  WAITING_PATIENT_CONFIRMATION: 'S9',
};

export const PAYMENT_STATUS = {
  PENDING: 'P_PENDING',
  PAID: 'P_PAID',
  FAILED: 'P_FAILED',
  REFUNDED: 'P_REFUNDED',
};

export const TIME_SLOTS = {
  T1: '08:00 - 09:00',
  T2: '09:00 - 10:00',
  T3: '10:00 - 11:00',
  T4: '11:00 - 12:00',
  T5: '13:00 - 14:00',
  T6: '14:00 - 15:00',
  T7: '15:00 - 16:00',
  T8: '16:00 - 17:00',
  T9: '18:00 - 19:00',
  T10: '19:00 - 20:00',
  T11: '20:00 - 21:00',
};

export const ROUTES = {
  PUBLIC: {
    HOME: '/',
    LOGIN: '/login',
    REGISTER: '/register',
    DOCTORS: '/doctors',
    DOCTOR_DETAIL: '/doctors/:id',
    CLINICS: '/clinics',
    CLINIC_DETAIL: '/clinics/:id',
    SPECIALTIES: '/specialties',
    SPECIALTY_DETAIL: '/specialties/:id',
    BOOKING: '/booking',
    NOT_FOUND: '/404',
    UNAUTHORIZED: '/unauthorized',
    SERVER_ERROR: '/500',
  },
  PATIENT: {
    DASHBOARD: '/patient/dashboard',
    APPOINTMENTS: '/patient/appointments',
    PROFILE: '/patient/profile',
    BILLING: '/patient/billing',
    ACCOUNT: '/patient/account',
  },
  DOCTOR: {
    DASHBOARD: '/doctor/dashboard',
    SCHEDULE: '/doctor/dashboard/schedule',
    APPOINTMENTS: '/doctor/dashboard/appointments',
    PATIENTS: '/doctor/patients',
    REVIEWS: '/doctor/reviews',
    PROFILE: '/doctor/profile',
  },
  RECEPTION: {
    DASHBOARD: '/reception/dashboard',
    CLINIC: '/reception/clinic',
    DOCTORS: '/reception/doctors',
    SCHEDULES: '/reception/schedules',
    BOOKINGS: '/reception/bookings',
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    DOCTORS: '/admin/doctors',
    CLINICS: '/admin/clinics',
    SPECIALTIES: '/admin/specialties',
    BOOKINGS: '/admin/bookings',
    ALLCODES: '/admin/allcodes',
  },
};

export const LOCAL_STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  USER_INFO: 'userInfo',
};

export const STATUS_STYLES = {
  S1: { badge: 'bg-yellow-100 text-yellow-700', label: 'text-yellow-600 bg-yellow-50' },
  S2: { badge: 'bg-green-100 text-green-700', label: 'text-green-600 bg-green-50' },
  S3: { badge: 'bg-blue-100 text-blue-700', label: 'text-blue-600 bg-blue-50' },
  S4: { badge: 'bg-gray-100 text-gray-700', label: 'text-gray-600 bg-gray-50' },
  S6: { badge: 'bg-red-100 text-red-700', label: 'text-red-600 bg-red-50' },
  S7: { badge: 'bg-orange-100 text-orange-700', label: 'text-orange-600 bg-orange-50' },
  S8: { badge: 'bg-purple-100 text-purple-700', label: 'text-purple-600 bg-purple-50' },
  S9: { badge: 'bg-pink-100 text-pink-700', label: 'text-pink-600 bg-pink-50' },
};

export const getStatusStyle = (statusId, variant = 'badge') =>
  STATUS_STYLES[statusId]?.[variant] || 'bg-gray-100 text-gray-700';

export const PAYMENT_STATUS_STYLES = {
  P_PENDING: { badge: 'bg-yellow-100 text-yellow-700', label: 'text-yellow-600 bg-yellow-50' },
  P_PAID: { badge: 'bg-green-100 text-green-700', label: 'text-green-600 bg-green-50' },
  P_FAILED: { badge: 'bg-red-100 text-red-700', label: 'text-red-600 bg-red-50' },
  P_REFUNDED: { badge: 'bg-purple-100 text-purple-700', label: 'text-purple-600 bg-purple-50' },
  P_REFUND_PENDING: { badge: 'bg-orange-100 text-orange-700', label: 'text-orange-600 bg-orange-50' },
  P_CANCELLED: { badge: 'bg-gray-100 text-gray-700', label: 'text-gray-600 bg-gray-50' },
};

export const getPaymentStatusStyle = (paymentStatus, variant = 'badge') =>
  PAYMENT_STATUS_STYLES[paymentStatus]?.[variant] || 'bg-gray-100 text-gray-700';
