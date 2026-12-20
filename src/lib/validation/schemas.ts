import { z } from "zod";

export const RESOURCE_CATEGORIES = [
  "Education and Books",
  "Computers and Electronics",
  "Furniture",
  "Office Supplies",
  "Sports Equipment",
  "Event Materials",
  "Household Essentials",
] as const;

export const RESOURCE_CONDITIONS = ["New", "Like New", "Good", "Fair"] as const;

export const ORG_TYPES = [
  "NGO",
  "School",
  "College",
  "Business",
  "Charity",
  "Community organisation",
  "Other",
] as const;

export const USER_ROLES = ["provider", "seeker", "both"] as const;

export const INDIAN_CITIES = [
  { city: "Hyderabad", state: "Telangana" },
  { city: "Bengaluru", state: "Karnataka" },
  { city: "Mumbai", state: "Maharashtra" },
  { city: "Gwalior", state: "Madhya Pradesh" },
  { city: "Delhi", state: "Delhi" },
  { city: "Pune", state: "Maharashtra" },
  { city: "Chennai", state: "Tamil Nadu" },
  { city: "Jaipur", state: "Rajasthan" },
] as const;

export const resourceSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(140),
  category: z.enum(RESOURCE_CATEGORIES),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(1500),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1").max(100000),
  condition: z.enum(RESOURCE_CONDITIONS),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  approxLocation: z.string().trim().max(140).default(""),
  collectionRequirements: z.string().trim().max(600).default(""),
  availableFrom: z.string().min(1).max(30),
  availableUntil: z.string().max(30).default(""),
  imageUrl: z
    .string()
    .trim()
    .max(1000)
    .refine(
      (val) => !val || val.startsWith("https://") || val.startsWith("http://") || val.startsWith("/"),
      "Use a valid http(s) image URL"
    ),
});

export const resourceNeedSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(140),
  category: z.enum(RESOURCE_CATEGORIES),
  quantity: z.coerce.number().int().min(1).max(100000),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  requiredBy: z.string().min(1).max(30),
  description: z.string().trim().min(5, "Add a short reason for your need").max(1000),
});

export const requestResourceSchema = z.object({
  quantity: z.coerce.number().int().min(1).max(100000),
  message: z.string().trim().min(5, "Share a brief pickup or usage note").max(800),
});

export const registrationSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  organisationName: z.string().trim().min(2).max(140),
  organisationType: z.enum(ORG_TYPES),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  role: z.enum(USER_ROLES),
});

export const safeImageUrl = (url: string): boolean =>
  url.startsWith("https://") || url.startsWith("http://") || url.startsWith("/");

export function generateLocalDescriptionTemplate(input: {
  title: string;
  category: string;
  quantity: number;
  condition: string;
  city: string;
}): string {
  const title = input.title.trim() || "surplus resource lot";
  const city = input.city.trim() || "local area";
  const qty = Number.isFinite(input.quantity) && input.quantity > 0 ? input.quantity : 1;
  return `${qty} units of ${title} (${input.category}) in ${input.condition.toLowerCase()} condition, ready for institutional pickup from ${city}. Suitable for schools, NGOs, libraries, or community programmes seeking reliable equipment without unnecessary waste.`;
}
