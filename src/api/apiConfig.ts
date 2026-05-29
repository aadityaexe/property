// API Configuration - Centralized endpoint management
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api';
const API_VERSION = 'v1';
const BASE_API = `${BASE_URL}/${API_VERSION}`;

export const API_ENDPOINTS = {
  // Auth Endpoints
  AUTH: {
    LOGIN: `${BASE_API}/auth/login`,
    REGISTER: `${BASE_API}/auth/register`,
    LOGOUT: `${BASE_API}/auth/logout`,
    REFRESH_TOKEN: `${BASE_API}/auth/refresh`,
    VERIFY_EMAIL: `${BASE_API}/auth/verify-email`,
    RESEND_EMAIL: `${BASE_API}/auth/resend-email`,
    PASSWORD_RESET: `${BASE_API}/auth/password-reset`,
    PASSWORD_RESET_CONFIRM: `${BASE_API}/auth/password-reset-confirm`,
    PASSWORD_CHANGE: `${BASE_API}/auth/password-change`,
    GET_PROFILE: `${BASE_API}/auth/me`,
    UPDATE_PROFILE: `${BASE_API}/auth/me`,
  },

  // Renter Endpoints
  RENTER: {
    GET_PROFILE: `${BASE_API}/renter/profile`,
    UPDATE_PROFILE: `${BASE_API}/renter/profile`,
    GET_CARS: `${BASE_API}/renter/cars`,
    GET_CAR_DETAIL: (id: string) => `${BASE_API}/renter/cars/${id}`,
    GET_BOOKINGS: `${BASE_API}/renter/bookings`,
    GET_BOOKING_DETAIL: (id: string) => `${BASE_API}/renter/bookings/${id}`,
    CREATE_BOOKING: `${BASE_API}/renter/bookings`,
    CANCEL_BOOKING: (id: string) => `${BASE_API}/renter/bookings/${id}/cancel`,
    COMPLETE_BOOKING: (id: string) => `${BASE_API}/renter/bookings/${id}/complete`,
    REVIEW_BOOKING: `${BASE_API}/renter/reviews`,
    GET_SAVED_CARS: `${BASE_API}/renter/saved-cars`,
    SAVE_CAR: `${BASE_API}/renter/saved-cars`,
    REMOVE_SAVED_CAR: (carId: string) => `${BASE_API}/renter/saved-cars/${carId}`,
    UPLOAD_PROFILE_IMAGE: `${BASE_API}/renter/upload-profile`,
    GET_DASHBOARD_STATS: `${BASE_API}/renter/dashboard`,
  },

  // Search & Filter
  SEARCH: {
    CARS: `${BASE_API}/search/cars`,
    FILTER_CARS: `${BASE_API}/search/cars/filter`,
  },

  // Agent Endpoints
  AGENT: {
    PROFILE: `${BASE_API}/agent/profile`,
    UPLOAD_IMAGE: `${BASE_API}/agent/upload-image`,
    DASHBOARD_STATS: `${BASE_API}/agent/dashboard`,
    LISTINGS: `${BASE_API}/agent/listings`,
    LISTING_DETAIL: `${BASE_API}/agent/listings/:id`,
    INQUIRIES: `${BASE_API}/agent/inquiries`,
    INQUIRY_DETAIL: `${BASE_API}/agent/inquiries/:id`,
    COMMISSIONS: `${BASE_API}/agent/commissions`,
    PERFORMANCE_METRICS: `${BASE_API}/agent/performance`,
    COMMISSION_PAYOUT: `${BASE_API}/agent/payouts`,
    PAYOUT_HISTORY: `${BASE_API}/agent/payouts/history`,
  },

  // Verification Endpoints
  VERIFICATION: {
    GET_REQUEST: `${BASE_API}/verification/request`,
    SUBMIT_REQUEST: `${BASE_API}/verification/request`,
    GET_REQUEST_DETAIL: `${BASE_API}/verification/request/:id`,
    UPLOAD_DOCUMENT: `${BASE_API}/verification/documents`,
    GET_DOCUMENTS: `${BASE_API}/verification/documents`,
    DELETE_DOCUMENT: `${BASE_API}/verification/documents/:id`,
    GET_KYC: `${BASE_API}/verification/kyc`,
    UPDATE_KYC: `${BASE_API}/verification/kyc`,
    GET_BACKGROUND_CHECK: `${BASE_API}/verification/background-check`,
    GET_VERIFICATION_BADGES: `${BASE_API}/verification/badges`,
    GET_VERIFICATION_STATS: `${BASE_API}/verification/stats`,
    GET_TIMELINE: `${BASE_API}/verification/timeline/:id`,
  },

  // Government Services Endpoints
  GOVT_SERVICES: {
    GET_SERVICES: `${BASE_API}/govt-services/services`,
    CREATE_REQUEST: `${BASE_API}/govt-services/requests`,
    GET_REQUESTS: `${BASE_API}/govt-services/requests`,
    GET_REQUEST_DETAIL: `${BASE_API}/govt-services/requests/:id`,
    UPDATE_REQUEST: `${BASE_API}/govt-services/requests/:id`,
    GET_RTA_REGISTRATION: `${BASE_API}/govt-services/rta-registration/:id`,
    GET_PROPERTY_TAX: `${BASE_API}/govt-services/property-tax/:id`,
    GET_MUTATION: `${BASE_API}/govt-services/mutation/:id`,
    GET_LICENSE_VERIFICATION: `${BASE_API}/govt-services/license-verification/:id`,
    GET_TDS_COMPLIANCE: `${BASE_API}/govt-services/tds-compliance/:id`,
    UPLOAD_DOCUMENT: `${BASE_API}/govt-services/documents`,
    GET_TIMELINE: `${BASE_API}/govt-services/timeline/:id`,
    MAKE_PAYMENT: `${BASE_API}/govt-services/payment`,
    GET_STATS: `${BASE_API}/govt-services/stats`,
    GET_CATEGORIES: `${BASE_API}/govt-services/categories`,
  },

  // Surveyor Endpoints
  SURVEYOR: {
    GET_PROFILE: `${BASE_API}/surveyor/profile`,
    UPDATE_PROFILE: `${BASE_API}/surveyor/profile`,
    UPLOAD_IMAGE: `${BASE_API}/surveyor/upload-image`,
    GET_TASKS: `${BASE_API}/surveyor/tasks`,
    GET_TASK_DETAIL: `${BASE_API}/surveyor/tasks/:id`,
    ACCEPT_TASK: `${BASE_API}/surveyor/tasks/:id/accept`,
    REJECT_TASK: `${BASE_API}/surveyor/tasks/:id/reject`,
    COMPLETE_TASK: `${BASE_API}/surveyor/tasks/:id/complete`,
    UPLOAD_DOCUMENT: `${BASE_API}/surveyor/documents`,
    GET_EARNINGS: `${BASE_API}/surveyor/earnings`,
    GET_PERFORMANCE: `${BASE_API}/surveyor/performance`,
    GET_REVIEWS: `${BASE_API}/surveyor/reviews`,
    REQUEST_PAYOUT: `${BASE_API}/surveyor/payout-request`,
    GET_PAYOUT_HISTORY: `${BASE_API}/surveyor/payout-history`,
    SET_AVAILABILITY: `${BASE_API}/surveyor/availability`,
    GET_DASHBOARD: `${BASE_API}/surveyor/dashboard`,
  },

  // Admin Endpoints
  ADMIN: {
    GET_DASHBOARD_METRICS: `${BASE_API}/admin/dashboard/metrics`,
    GET_USERS: `${BASE_API}/admin/users`,
    GET_USER_DETAIL: `${BASE_API}/admin/users/:id`,
    SUSPEND_USER: `${BASE_API}/admin/users/:id/suspend`,
    UNSUSPEND_USER: `${BASE_API}/admin/users/:id/unsuspend`,
    BAN_USER: `${BASE_API}/admin/users/:id/ban`,
    GET_LISTINGS: `${BASE_API}/admin/listings`,
    APPROVE_LISTING: `${BASE_API}/admin/listings/:id/approve`,
    REJECT_LISTING: `${BASE_API}/admin/listings/:id/reject`,
    FLAG_LISTING: `${BASE_API}/admin/listings/:id/flag`,
    GET_TRANSACTIONS: `${BASE_API}/admin/transactions`,
    GET_DISPUTES: `${BASE_API}/admin/disputes`,
    RESOLVE_DISPUTE: `${BASE_API}/admin/disputes/:id/resolve`,
    GET_SUPPORT_TICKETS: `${BASE_API}/admin/support-tickets`,
    GET_TICKET_DETAIL: `${BASE_API}/admin/support-tickets/:id`,
    UPDATE_TICKET: `${BASE_API}/admin/support-tickets/:id`,
    GET_REPORTS: `${BASE_API}/admin/reports`,
    GENERATE_REPORT: `${BASE_API}/admin/reports/generate`,
    GET_SYSTEM_ACTIVITY: `${BASE_API}/admin/system-activity`,
    GET_AUDIT_LOGS: `${BASE_API}/admin/audit-logs`,
    GET_TEAM_MEMBERS: `${BASE_API}/admin/team/members`,
    GET_ADMIN_STATS: `${BASE_API}/admin/stats`,
    MANAGE_SETTINGS: `${BASE_API}/admin/settings`,
  },

  // CRM Endpoints
  CRM: {
    GET_CONTACTS: `${BASE_API}/crm/contacts`,
    CREATE_CONTACT: `${BASE_API}/crm/contacts`,
    GET_CONTACT_DETAIL: `${BASE_API}/crm/contacts/:id`,
    UPDATE_CONTACT: `${BASE_API}/crm/contacts/:id`,
    DELETE_CONTACT: `${BASE_API}/crm/contacts/:id`,
    GET_DEALS: `${BASE_API}/crm/deals`,
    CREATE_DEAL: `${BASE_API}/crm/deals`,
    UPDATE_DEAL: `${BASE_API}/crm/deals/:id`,
    DELETE_DEAL: `${BASE_API}/crm/deals/:id`,
    GET_ACTIVITIES: `${BASE_API}/crm/activities`,
    CREATE_ACTIVITY: `${BASE_API}/crm/activities`,
    COMPLETE_ACTIVITY: `${BASE_API}/crm/activities/:id/complete`,
    GET_PIPELINE: `${BASE_API}/crm/pipeline`,
    GET_CRM_STATS: `${BASE_API}/crm/stats`,
    GET_LEAD_SCORE: `${BASE_API}/crm/leads/score/:id`,
    LOG_CALL: `${BASE_API}/crm/calls`,
    GET_EMAIL_LOGS: `${BASE_API}/crm/emails`,
    GET_EMAIL_TEMPLATES: `${BASE_API}/crm/email-templates`,
  },

  // Chat Endpoints
  CHAT: {
    GET_CONVERSATIONS: `${BASE_API}/chat/conversations`,
    CREATE_CONVERSATION: `${BASE_API}/chat/conversations`,
    GET_CONVERSATION_DETAIL: `${BASE_API}/chat/conversations/:id`,
    UPDATE_CONVERSATION: `${BASE_API}/chat/conversations/:id`,
    DELETE_CONVERSATION: `${BASE_API}/chat/conversations/:id`,
    GET_MESSAGES: `${BASE_API}/chat/conversations/:id/messages`,
    SEND_MESSAGE: `${BASE_API}/chat/messages`,
    EDIT_MESSAGE: `${BASE_API}/chat/messages/:id`,
    DELETE_MESSAGE: `${BASE_API}/chat/messages/:id`,
    REACT_MESSAGE: `${BASE_API}/chat/messages/:id/react`,
    REPLY_MESSAGE: `${BASE_API}/chat/messages/:id/reply`,
    GET_USER_STATUS: `${BASE_API}/chat/users/:id/status`,
    UPDATE_USER_STATUS: `${BASE_API}/chat/users/status`,
    BLOCK_USER: `${BASE_API}/chat/users/:id/block`,
    UNBLOCK_USER: `${BASE_API}/chat/users/:id/unblock`,
    GET_CHAT_NOTIFICATIONS: `${BASE_API}/chat/notifications`,
    MARK_NOTIFICATION_READ: `${BASE_API}/chat/notifications/:id/read`,
    SEARCH_MESSAGES: `${BASE_API}/chat/search`,
    START_VOICE_CALL: `${BASE_API}/chat/calls/voice`,
    START_VIDEO_CALL: `${BASE_API}/chat/calls/video`,
    END_CALL: `${BASE_API}/chat/calls/:id/end`,
    GET_CHAT_STATS: `${BASE_API}/chat/stats`,
  },

  // Documents Endpoints
  DOCUMENTS: {
    GET_DOCUMENTS: `${BASE_API}/documents/documents`,
    UPLOAD_DOCUMENT: `${BASE_API}/documents/upload`,
    GET_DOCUMENT_DETAIL: `${BASE_API}/documents/documents/:id`,
    UPDATE_DOCUMENT: `${BASE_API}/documents/documents/:id`,
    DELETE_DOCUMENT: `${BASE_API}/documents/documents/:id`,
    DOWNLOAD_DOCUMENT: `${BASE_API}/documents/documents/:id/download`,
    SHARE_DOCUMENT: `${BASE_API}/documents/documents/:id/share`,
    GET_DOCUMENT_VERSIONS: `${BASE_API}/documents/documents/:id/versions`,
    GET_FOLDERS: `${BASE_API}/documents/folders`,
    CREATE_FOLDER: `${BASE_API}/documents/folders`,
    UPDATE_FOLDER: `${BASE_API}/documents/folders/:id`,
    DELETE_FOLDER: `${BASE_API}/documents/folders/:id`,
    ADD_COMMENT: `${BASE_API}/documents/documents/:id/comments`,
    GET_COMMENTS: `${BASE_API}/documents/documents/:id/comments`,
    DELETE_COMMENT: `${BASE_API}/documents/:documentId/comments/:commentId`,
    SIGN_DOCUMENT: `${BASE_API}/documents/documents/:id/sign`,
    GET_SIGNATURES: `${BASE_API}/documents/documents/:id/signatures`,
    EXTRACT_OCR: `${BASE_API}/documents/ocr`,
    SEARCH_DOCUMENTS: `${BASE_API}/documents/search`,
    GET_DOCUMENT_STATS: `${BASE_API}/documents/stats`,
    GET_AUDIT_LOG: `${BASE_API}/documents/documents/:id/audit`,
  },

  // Legal Endpoints
  LEGAL: {
    GET_AGREEMENTS: `${BASE_API}/legal/agreements`,
    CREATE_AGREEMENT: `${BASE_API}/legal/agreements`,
    GET_AGREEMENT_DETAIL: `${BASE_API}/legal/agreements/:id`,
    UPDATE_AGREEMENT: `${BASE_API}/legal/agreements/:id`,
    DELETE_AGREEMENT: `${BASE_API}/legal/agreements/:id`,
    SIGN_AGREEMENT: `${BASE_API}/legal/agreements/:id/sign`,
    GET_SIGNATURES: `${BASE_API}/legal/agreements/:id/signatures`,
    CREATE_AMENDMENT: `${BASE_API}/legal/agreements/:id/amendments`,
    GET_AMENDMENTS: `${BASE_API}/legal/agreements/:id/amendments`,
    GET_TEMPLATES: `${BASE_API}/legal/templates`,
    CREATE_FROM_TEMPLATE: `${BASE_API}/legal/agreements/from-template`,
    GET_DISCLAIMERS: `${BASE_API}/legal/disclaimers`,
    ACCEPT_DISCLAIMER: `${BASE_API}/legal/disclaimers/:id/accept`,
    GET_COMPLIANCE_CHECKLIST: `${BASE_API}/legal/compliance`,
    UPDATE_COMPLIANCE_ITEM: `${BASE_API}/legal/compliance/:id/items/:itemId`,
    GET_LEGAL_REVIEW: `${BASE_API}/legal/agreements/:id/review`,
    REQUEST_LEGAL_REVIEW: `${BASE_API}/legal/agreements/:id/request-review`,
    GET_LEGAL_NOTICES: `${BASE_API}/legal/notices`,
    CREATE_LEGAL_NOTICE: `${BASE_API}/legal/notices`,
    ACKNOWLEDGE_NOTICE: `${BASE_API}/legal/notices/:id/acknowledge`,
    GET_LEGAL_AUDIT: `${BASE_API}/legal/agreements/:id/audit`,
    GET_LEGAL_STATS: `${BASE_API}/legal/stats`,
  },
};

export const getApiUrl = (endpoint: string, ...params: string[]): string => {
  let url = endpoint;
  params.forEach((param) => {
    url = url.replace(/{.*?}/, param);
  });
  return url;
};

export default API_ENDPOINTS;
