import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import {
  db,
  handleFirestoreError,
  OperationType,
} from "../firebase/client";
import type {
  OrganisationRecord,
  ReportRecord,
  ResourceNeedRecord,
  ResourceRecord,
  ResourceRequestRecord,
  SearchFilters,
  TransferRecord,
  UserPrivateRecord,
  UserProfileRecord,
  UserRole,
  VerificationStatus,
} from "../../types/domain";
import {
  SAMPLE_NEEDS,
  SAMPLE_ORGANISATIONS,
  SAMPLE_RESOURCES,
} from "../../data/resourcifySeed";

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === "string") return val;
  return new Date().toISOString();
}

export function cleanId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, "");
}

// Users & Organisations
export async function fetchUserBundle(uid: string): Promise<{
  profile: UserProfileRecord | null;
  privateInfo: UserPrivateRecord | null;
  organisation: OrganisationRecord | null;
}> {
  try {
    const profileSnap = await getDoc(doc(db, "users", uid));
    if (!profileSnap.exists()) {
      return { profile: null, privateInfo: null, organisation: null };
    }
    const pData = profileSnap.data();
    const profile: UserProfileRecord = {
      uid: pData.uid,
      name: pData.name,
      role: pData.role,
      organisationId: pData.organisationId,
      createdAt: tsToIso(pData.createdAt),
    };

    const [privSnap, orgSnap] = await Promise.all([
      getDoc(doc(db, "users", uid, "private", "info")),
      getDoc(doc(db, "organisations", profile.organisationId)),
    ]);

    const privateInfo: UserPrivateRecord | null = privSnap.exists()
      ? {
          email: privSnap.data().email,
          phone: privSnap.data().phone || "",
          emailNotifications: Boolean(privSnap.data().emailNotifications),
          updatedAt: tsToIso(privSnap.data().updatedAt),
        }
      : null;

    const organisation: OrganisationRecord | null = orgSnap.exists()
      ? {
          ...(orgSnap.data() as Omit<OrganisationRecord, "createdAt">),
          createdAt: tsToIso(orgSnap.data().createdAt),
        }
      : null;

    return { profile, privateInfo, organisation };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}`);
  }
}

export async function provisionUserAndOrg(input: {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  organisationName: string;
  organisationType: OrganisationRecord["type"];
  city: string;
  state: string;
}): Promise<{ profile: UserProfileRecord; organisation: OrganisationRecord }> {
  const orgId = cleanId("org");
  const nowIso = new Date().toISOString();
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, "organisations", orgId), {
      id: orgId,
      name: input.organisationName.trim().slice(0, 140),
      type: input.organisationType,
      city: input.city.trim().slice(0, 80),
      state: input.state.trim().slice(0, 80),
      verificationStatus: "pending",
      description: `${input.organisationName.trim()} (${input.organisationType}) in ${input.city}, ${input.state}.`,
      ownerUid: input.uid,
      isSample: false,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, "users", input.uid), {
      uid: input.uid,
      name: input.fullName.trim().slice(0, 120),
      role: input.role,
      organisationId: orgId,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, "users", input.uid, "private", "info"), {
      email: input.email.trim().slice(0, 200),
      emailNotifications: true,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      profile: {
        uid: input.uid,
        name: input.fullName.trim(),
        role: input.role,
        organisationId: orgId,
        createdAt: nowIso,
      },
      organisation: {
        id: orgId,
        name: input.organisationName.trim(),
        type: input.organisationType,
        city: input.city.trim(),
        state: input.state.trim(),
        verificationStatus: "pending",
        description: `${input.organisationName.trim()} (${input.organisationType}) in ${input.city}, ${input.state}.`,
        ownerUid: input.uid,
        isSample: false,
        createdAt: nowIso,
      },
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${input.uid}`);
  }
}

export async function updateOrganisationProfile(
  orgId: string,
  updates: {
    name: string;
    type: OrganisationRecord["type"];
    city: string;
    state: string;
    description: string;
  }
): Promise<void> {
  try {
    await updateDoc(doc(db, "organisations", orgId), {
      name: updates.name.trim().slice(0, 140),
      type: updates.type,
      city: updates.city.trim().slice(0, 80),
      state: updates.state.trim().slice(0, 80),
      description: updates.description.trim().slice(0, 600),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `organisations/${orgId}`);
  }
}

export async function updateUserPrivatePrefs(
  uid: string,
  updates: { phone: string; emailNotifications: boolean }
): Promise<void> {
  try {
    await updateDoc(doc(db, "users", uid, "private", "info"), {
      phone: updates.phone.trim().slice(0, 40),
      emailNotifications: updates.emailNotifications,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/private/info`);
  }
}

export async function updateUserRole(uid: string, role: UserRole): Promise<void> {
  try {
    await updateDoc(doc(db, "users", uid), { role });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

// Public Catalog Lists (bounded limits for quota efficiency)
export async function fetchPublicResources(): Promise<ResourceRecord[]> {
  try {
    const q = query(
      collection(db, "resources"),
      where("status", "in", ["available", "reserved", "transferred"]),
      orderBy("createdAt", "desc"),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<ResourceRecord, "createdAt" | "updatedAt">),
      createdAt: tsToIso(d.data().createdAt),
      updatedAt: tsToIso(d.data().updatedAt),
    }));
  } catch {
    // Fallback unordered query if composite index is still building
    try {
      const snap = await getDocs(
        query(collection(db, "resources"), where("status", "in", ["available", "reserved", "transferred"]), limit(60))
      );
      return snap.docs
        .map((d) => ({
          ...(d.data() as Omit<ResourceRecord, "createdAt" | "updatedAt">),
          createdAt: tsToIso(d.data().createdAt),
          updatedAt: tsToIso(d.data().updatedAt),
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } catch (inner) {
      handleFirestoreError(inner, OperationType.LIST, "resources");
    }
  }
}

export async function fetchPublicOrganisations(): Promise<OrganisationRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, "organisations"), limit(50)));
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<OrganisationRecord, "createdAt">),
      createdAt: tsToIso(d.data().createdAt),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "organisations");
  }
}

export async function fetchPublicNeeds(): Promise<ResourceNeedRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, "resourceNeeds"), limit(50)));
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<ResourceNeedRecord, "createdAt">),
      createdAt: tsToIso(d.data().createdAt),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "resourceNeeds");
  }
}

export function filterAndPaginateResources(
  items: ResourceRecord[],
  filters: SearchFilters
): { items: ResourceRecord[]; total: number; page: number; totalPages: number } {
  const q = (filters.query || "").trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (filters.category && filters.category !== "All" && item.category !== filters.category) return false;
    if (filters.city && filters.city !== "All" && item.city !== filters.city) return false;
    if (filters.condition && filters.condition !== "All" && item.condition !== filters.condition) return false;
    if (filters.availability === "available" && item.status !== "available") return false;
    if (filters.availability === "reserved" && item.status !== "reserved") return false;
    if (!q) return true;
    const text = `${item.title} ${item.description} ${item.category} ${item.organisationName} ${item.city} ${item.state}`.toLowerCase();
    return q.split(/\s+/).every((word) => text.includes(word));
  });

  const sorted = [...filtered].sort((a, b) => {
    if (filters.sort === "quantity") return b.quantity - a.quantity;
    if (filters.sort === "title") return a.title.localeCompare(b.title);
    return b.createdAt.localeCompare(a.createdAt);
  });

  const pageSize = filters.pageSize || 9;
  const page = Math.max(1, filters.page || 1);
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const clampedPage = Math.min(page, totalPages);
  const start = (clampedPage - 1) * pageSize;

  return {
    items: sorted.slice(start, start + pageSize),
    total: sorted.length,
    page: clampedPage,
    totalPages,
  };
}

// Create Resource
export async function createResourceListing(input: {
  title: string;
  description: string;
  category: ResourceRecord["category"];
  quantity: number;
  condition: ResourceRecord["condition"];
  imageUrl: string;
  city: string;
  state: string;
  approxLocation: string;
  collectionRequirements: string;
  availableFrom: string;
  availableUntil: string;
  organisation: OrganisationRecord;
  uid: string;
}): Promise<ResourceRecord> {
  const id = cleanId("res");
  const nowIso = new Date().toISOString();
  const payload = {
    id,
    title: input.title.trim().slice(0, 140),
    description: input.description.trim().slice(0, 1500),
    category: input.category,
    quantity: input.quantity,
    condition: input.condition,
    imageUrl: input.imageUrl.trim().slice(0, 1000),
    organisationId: input.organisation.id,
    organisationName: input.organisation.name,
    organisationVerified: input.organisation.verificationStatus === "verified",
    city: input.city.trim().slice(0, 80),
    state: input.state.trim().slice(0, 80),
    approxLocation: input.approxLocation.trim().slice(0, 140),
    collectionRequirements: input.collectionRequirements.trim().slice(0, 600),
    availableFrom: input.availableFrom,
    availableUntil: input.availableUntil,
    status: "available" as const,
    createdBy: input.uid,
    isSample: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, "resources", id), payload);
    return {
      ...payload,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `resources/${id}`);
  }
}

// Create Resource Need
export async function createResourceNeed(input: {
  title: string;
  category: ResourceNeedRecord["category"];
  quantity: number;
  city: string;
  state: string;
  requiredBy: string;
  description: string;
  organisation: OrganisationRecord;
  uid: string;
}): Promise<ResourceNeedRecord> {
  const id = cleanId("need");
  const nowIso = new Date().toISOString();
  const payload = {
    id,
    organisationId: input.organisation.id,
    organisationName: input.organisation.name,
    title: input.title.trim().slice(0, 140),
    category: input.category,
    quantity: input.quantity,
    city: input.city.trim().slice(0, 80),
    state: input.state.trim().slice(0, 80),
    requiredBy: input.requiredBy,
    description: input.description.trim().slice(0, 1000),
    status: "open" as const,
    createdBy: input.uid,
    isSample: false,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, "resourceNeeds", id), payload);
    return { ...payload, createdAt: nowIso };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `resourceNeeds/${id}`);
  }
}

// Direct Requests & Transfers
export async function fetchUserRequests(uid: string, isAdmin: boolean): Promise<ResourceRequestRecord[]> {
  try {
    if (isAdmin) {
      const snap = await getDocs(query(collection(db, "requests"), limit(60)));
      return snap.docs.map((d) => ({
        ...(d.data() as Omit<ResourceRequestRecord, "createdAt" | "updatedAt">),
        createdAt: tsToIso(d.data().createdAt),
        updatedAt: tsToIso(d.data().updatedAt),
      }));
    }
    const [outSnap, inSnap] = await Promise.all([
      getDocs(query(collection(db, "requests"), where("createdBy", "==", uid), limit(50))),
      getDocs(query(collection(db, "requests"), where("providerOwnerUid", "==", uid), limit(50))),
    ]);
    const map = new Map<string, ResourceRequestRecord>();
    [...outSnap.docs, ...inSnap.docs].forEach((d) => {
      map.set(d.id, {
        ...(d.data() as Omit<ResourceRequestRecord, "createdAt" | "updatedAt">),
        createdAt: tsToIso(d.data().createdAt),
        updatedAt: tsToIso(d.data().updatedAt),
      });
    });
    return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "requests");
  }
}

export async function createDirectRequest(input: {
  resource: ResourceRecord;
  requesterOrg: OrganisationRecord;
  quantity: number;
  message: string;
  uid: string;
}): Promise<ResourceRequestRecord> {
  const id = cleanId("req");
  const nowIso = new Date().toISOString();
  const payload = {
    id,
    resourceId: input.resource.id,
    resourceTitle: input.resource.title,
    requesterOrganisationId: input.requesterOrg.id,
    requesterOrgName: input.requesterOrg.name,
    providerOrganisationId: input.resource.organisationId,
    providerOrgName: input.resource.organisationName,
    quantity: input.quantity,
    message: input.message.trim().slice(0, 800),
    status: "requested" as const,
    createdBy: input.uid,
    providerOwnerUid: input.resource.createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, "requests", id), payload);
    return { ...payload, createdAt: nowIso, updatedAt: nowIso };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `requests/${id}`);
  }
}

export async function updateRequestStatus(
  reqItem: ResourceRequestRecord,
  nextStatus: "approved" | "rejected" | "cancelled",
  scheduledDate?: string
): Promise<TransferRecord | null> {
  try {
    await updateDoc(doc(db, "requests", reqItem.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    if (nextStatus === "approved") {
      const trfId = cleanId("trf");
      const nowIso = new Date().toISOString();
      const code = `HND-${Math.floor(1000 + Math.random() * 8999)}`;
      const dateStr = scheduledDate || new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
      const trfPayload = {
        id: trfId,
        resourceId: reqItem.resourceId,
        resourceTitle: reqItem.resourceTitle,
        requestId: reqItem.id,
        providerOrganisationId: reqItem.providerOrganisationId,
        providerOrgName: reqItem.providerOrgName,
        recipientOrganisationId: reqItem.requesterOrganisationId,
        recipientOrgName: reqItem.requesterOrgName,
        providerOwnerUid: reqItem.providerOwnerUid,
        recipientOwnerUid: reqItem.createdBy,
        quantity: reqItem.quantity,
        status: "approved" as const,
        scheduledDate: dateStr,
        handoverCode: code,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, "transfers", trfId), trfPayload);
      return { ...trfPayload, createdAt: nowIso, updatedAt: nowIso };
    }
    return null;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `requests/${reqItem.id}`);
  }
}

export async function fetchUserTransfers(uid: string, isAdmin: boolean): Promise<TransferRecord[]> {
  try {
    if (isAdmin) {
      const snap = await getDocs(query(collection(db, "transfers"), limit(60)));
      return snap.docs.map((d) => ({
        ...(d.data() as Omit<TransferRecord, "createdAt" | "updatedAt">),
        createdAt: tsToIso(d.data().createdAt),
        updatedAt: tsToIso(d.data().updatedAt),
      }));
    }
    const [pSnap, rSnap] = await Promise.all([
      getDocs(query(collection(db, "transfers"), where("providerOwnerUid", "==", uid), limit(50))),
      getDocs(query(collection(db, "transfers"), where("recipientOwnerUid", "==", uid), limit(50))),
    ]);
    const map = new Map<string, TransferRecord>();
    [...pSnap.docs, ...rSnap.docs].forEach((d) => {
      map.set(d.id, {
        ...(d.data() as Omit<TransferRecord, "createdAt" | "updatedAt">),
        createdAt: tsToIso(d.data().createdAt),
        updatedAt: tsToIso(d.data().updatedAt),
      });
    });
    return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "transfers");
  }
}

export async function updateTransferStatus(
  transferId: string,
  status: TransferRecord["status"],
  scheduledDate?: string
): Promise<void> {
  try {
    const update: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (scheduledDate) update.scheduledDate = scheduledDate;
    await updateDoc(doc(db, "transfers", transferId), update);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `transfers/${transferId}`);
  }
}

// Saved Resources
export async function fetchSavedResourceIds(uid: string): Promise<string[]> {
  try {
    const snap = await getDocs(
      query(collection(db, "savedResources"), where("userId", "==", uid), limit(50))
    );
    return snap.docs.map((d) => String(d.data().resourceId));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "savedResources");
  }
}

export async function toggleSavedResource(
  uid: string,
  resourceId: string,
  currentlySaved: boolean
): Promise<boolean> {
  const saveId = `${uid}_${resourceId}`.replace(/[^a-zA-Z0-9_-]/g, "");
  try {
    if (currentlySaved) {
      await deleteDoc(doc(db, "savedResources", saveId));
      return false;
    } else {
      await setDoc(doc(db, "savedResources", saveId), {
        userId: uid,
        resourceId,
        createdAt: serverTimestamp(),
      });
      return true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `savedResources/${saveId}`);
  }
}

// Admin operations
export async function fetchReports(): Promise<ReportRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, "reports"), limit(50)));
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<ReportRecord, "createdAt">),
      createdAt: tsToIso(d.data().createdAt),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "reports");
  }
}

export async function submitListingReport(
  resourceId: string,
  reporterUid: string,
  reason: string
): Promise<void> {
  const id = cleanId("rep");
  try {
    await setDoc(doc(db, "reports", id), {
      id,
      resourceId,
      reporterUid,
      reason: reason.trim().slice(0, 500),
      status: "open",
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `reports/${id}`);
  }
}

export async function adminVerifyOrganisation(
  orgId: string,
  status: VerificationStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, "organisations", orgId), { verificationStatus: status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `organisations/${orgId}`);
  }
}

export async function adminSetResourceStatus(
  resourceId: string,
  status: ResourceRecord["status"]
): Promise<void> {
  try {
    await updateDoc(doc(db, "resources", resourceId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `resources/${resourceId}`);
  }
}

export async function adminSeedSampleData(adminUid: string): Promise<number> {
  try {
    const batch = writeBatch(db);
    let count = 0;
    for (const org of SAMPLE_ORGANISATIONS) {
      batch.set(
        doc(db, "organisations", org.id),
        { ...org, ownerUid: adminUid, createdAt: serverTimestamp() },
        { merge: true }
      );
      count++;
    }
    for (const res of SAMPLE_RESOURCES) {
      batch.set(
        doc(db, "resources", res.id),
        { ...res, createdBy: adminUid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
        { merge: true }
      );
      count++;
    }
    for (const need of SAMPLE_NEEDS) {
      batch.set(
        doc(db, "resourceNeeds", need.id),
        { ...need, createdBy: adminUid, createdAt: serverTimestamp() },
        { merge: true }
      );
      count++;
    }
    await batch.commit();
    return count;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, "sample-seed");
  }
}
