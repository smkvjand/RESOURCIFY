export type PageRoute =
  | "home"
  | "discover"
  | "resource"
  | "share"
  | "requests"
  | "matches"
  | "transfers"
  | "impact"
  | "profile";

export type ResourceCategory =
  | "Education & Books"
  | "Computers & IT"
  | "Furniture"
  | "Office Supplies"
  | "Event Materials";

export type ResourceCondition = "New" | "Like New" | "Good" | "Fair";

export type ResourceStatus = "Available" | "Reserved" | "Transferred";

export interface ResourceItem {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  quantity: number;
  unitLabel: string;
  condition: ResourceCondition;
  city: string;
  pickupArea: string;
  pickupNote: string;
  availabilityLabel: string;
  availabilityHours: string;
  availableFrom: string;
  status: ResourceStatus;
  orgName: string;
  orgInitials: string;
  orgCity: string;
  orgHandovers: number;
  orgVerified: boolean;
  orgRole: string;
  collectionRequirements: string;
  images: string[];
  createdAt: string;
  aiSuggested?: boolean;
}

export interface ResourceRequest {
  id: string;
  title: string;
  category: ResourceCategory;
  quantityNeeded: number;
  city: string;
  urgency: "Immediate" | "This Month" | "Flexible";
  requestedBy: string;
  notes: string;
  linkedResourceId?: string;
  status: "Open" | "Matched" | "Fulfilled";
  createdAt: string;
}

export interface MatchItem {
  id: string;
  resourceId: string;
  resourceTitle: string;
  requestId: string;
  requestTitle: string;
  counterpartyOrg: string;
  counterpartyCity: string;
  quantity: number;
  compatibilityNote: string;
  status: "Pending" | "Approved" | "Declined";
  image: string;
  createdAt: string;
}

export interface TransferItem {
  id: string;
  resourceTitle: string;
  resourceId: string;
  fromOrg: string;
  toOrg: string;
  city: string;
  quantity: number;
  scheduledDate: string;
  status: "Scheduled" | "Ready for Pickup" | "In Transit" | "Completed";
  handoverCode: string;
  notes: string;
}

export interface OrgMessage {
  id: string;
  resourceId: string;
  orgName: string;
  subject: string;
  body: string;
  sentAt: string;
}

export interface OrgProfile {
  shortName: string;
  fullName: string;
  initials: string;
  orgType: string;
  city: string;
  email: string;
  phone: string;
  address: string;
  verified: boolean;
  completedHandovers: number;
  unitsRedistributed: number;
}
