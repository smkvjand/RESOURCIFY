export type UserRole = "provider" | "seeker" | "both";

export type VerificationStatus = "unverified" | "pending" | "verified";

export type ResourceCategory =
  | "Education and Books"
  | "Computers and Electronics"
  | "Furniture"
  | "Office Supplies"
  | "Sports Equipment"
  | "Event Materials"
  | "Household Essentials";

export type ResourceCondition = "New" | "Like New" | "Good" | "Fair";

export type ResourceStatus = "available" | "reserved" | "transferred" | "removed";

export type RequestStatus = "requested" | "approved" | "rejected" | "cancelled";

export type TransferStatus =
  | "requested"
  | "approved"
  | "scheduled"
  | "completed"
  | "cancelled";

export type AppRoute =
  | "landing"
  | "auth"
  | "dashboard"
  | "discover"
  | "resource"
  | "create-resource"
  | "create-request"
  | "matches"
  | "requests"
  | "transfers"
  | "impact"
  | "profile"
  | "admin";

export interface UserProfileRecord {
  uid: string;
  name: string;
  role: UserRole;
  organisationId: string;
  createdAt: string;
}

export interface UserPrivateRecord {
  email: string;
  phone?: string;
  emailNotifications: boolean;
  updatedAt: string;
}

export interface OrganisationRecord {
  id: string;
  name: string;
  type:
    | "NGO"
    | "School"
    | "College"
    | "Business"
    | "Charity"
    | "Community organisation"
    | "Other";
  city: string;
  state: string;
  verificationStatus: VerificationStatus;
  description: string;
  ownerUid: string;
  isSample: boolean;
  createdAt: string;
}

export interface ResourceRecord {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  quantity: number;
  condition: ResourceCondition;
  imageUrl: string;
  organisationId: string;
  organisationName: string;
  organisationVerified: boolean;
  city: string;
  state: string;
  approxLocation: string;
  collectionRequirements: string;
  availableFrom: string;
  availableUntil: string;
  status: ResourceStatus;
  createdBy: string;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceRequestRecord {
  id: string;
  resourceId: string;
  resourceTitle: string;
  requesterOrganisationId: string;
  requesterOrgName: string;
  providerOrganisationId: string;
  providerOrgName: string;
  quantity: number;
  message: string;
  status: RequestStatus;
  createdBy: string;
  providerOwnerUid: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceNeedRecord {
  id: string;
  organisationId: string;
  organisationName: string;
  title: string;
  category: ResourceCategory;
  quantity: number;
  city: string;
  state: string;
  requiredBy: string;
  description: string;
  status: "open" | "matched" | "fulfilled" | "cancelled";
  createdBy: string;
  isSample: boolean;
  createdAt: string;
}

export interface TransferRecord {
  id: string;
  resourceId: string;
  resourceTitle: string;
  requestId: string;
  providerOrganisationId: string;
  providerOrgName: string;
  recipientOrganisationId: string;
  recipientOrgName: string;
  providerOwnerUid: string;
  recipientOwnerUid: string;
  quantity: number;
  status: TransferStatus;
  scheduledDate: string;
  handoverCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReportRecord {
  id: string;
  resourceId: string;
  reporterUid: string;
  reason: string;
  status: "open" | "reviewed" | "resolved";
  createdAt: string;
}

export interface SearchFilters {
  query?: string;
  category?: string;
  city?: string;
  condition?: string;
  availability?: "all" | "available" | "reserved";
  sort?: "newest" | "quantity" | "title";
  page?: number;
  pageSize?: number;
}
