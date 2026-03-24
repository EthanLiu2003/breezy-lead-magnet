export const TRADES = [
  { value: "plumber", label: "Plumber" },
  { value: "electrician", label: "Electrician" },
  { value: "hvac", label: "HVAC Technician" },
  { value: "roofer", label: "Roofer" },
  { value: "painter", label: "Painter" },
  { value: "landscaper", label: "Landscaper" },
  { value: "handyman", label: "Handyman" },
  { value: "cleaner", label: "House Cleaner" },
  { value: "pest_control", label: "Pest Control" },
  { value: "locksmith", label: "Locksmith" },
  { value: "carpenter", label: "Carpenter" },
  { value: "garage_door", label: "Garage Door Repair" },
  { value: "appliance_repair", label: "Appliance Repair" },
  { value: "general_contractor", label: "General Contractor" },
  { value: "other", label: "Other" },
] as const;

export type TradeValue = (typeof TRADES)[number]["value"];

export interface GoogleReview {
  authorName: string;
  rating: number;
  text: string;
  relativeTime: string;
}

export interface GooglePlaceData {
  placeId: string;
  rating: number | null;
  reviewCount: number | null;
  formattedAddress: string;
  googleCategory: string | null;
  websiteUrl: string | null;
  reviews: GoogleReview[];
}

export interface CustomTradeContext {
  label: string;
  services: string;
  emergency: string;
  seasonal: string;
  customerScenario?: {
    customerName: string;
    serviceRequest: string;
    followUpProject: string;
  };
}

export interface BusinessInfo {
  businessName: string;
  trade: TradeValue;
  ownerName: string;
  city: string;
  phone: string;
  email: string;
  googleData?: GooglePlaceData;
  customTrade?: CustomTradeContext;
}

export interface ToolkitResult {
  businessInfo: BusinessInfo;
  voicemailScript: string;
  afterHoursAutoReply: string;
  onHoldMessage: string;
  newCustomerIntake: string;
  quoteFollowUpDay1: string;
  quoteFollowUpDay3: string;
  quoteFollowUpDay7: string;
  reviewRequestTemplate: string;
  seasonalCheckIn: string;
  referralAskTemplate: string;
}

export function getTradeLabel(value: TradeValue): string {
  return TRADES.find((t) => t.value === value)?.label ?? value;
}

export function getTradeContext(trade: TradeValue) {
  const contexts: Record<
    string,
    { services: string; emergency: string; seasonal: string }
  > = {
    plumber: {
      services: "plumbing repairs, installations, and maintenance",
      emergency: "burst pipes, major leaks, or backed-up drains",
      seasonal: "winter pipe insulation check-up",
    },
    electrician: {
      services: "electrical repairs, panel upgrades, and wiring",
      emergency: "power outages, sparking outlets, or electrical hazards",
      seasonal: "pre-summer electrical system inspection",
    },
    hvac: {
      services: "heating, cooling, and ventilation services",
      emergency: "AC breakdowns or heating failures",
      seasonal: "seasonal HVAC tune-up",
    },
    roofer: {
      services: "roof repair, replacement, and inspections",
      emergency: "storm damage or active roof leaks",
      seasonal: "post-storm roof inspection",
    },
    painter: {
      services: "interior and exterior painting",
      emergency: "emergency touch-ups or damage repair",
      seasonal: "spring exterior painting refresh",
    },
    landscaper: {
      services: "landscaping, lawn care, and outdoor maintenance",
      emergency: "storm cleanup or fallen tree removal",
      seasonal: "spring yard cleanup and planting",
    },
    handyman: {
      services: "general home repairs and maintenance",
      emergency: "urgent home repairs",
      seasonal: "seasonal home maintenance check",
    },
    cleaner: {
      services: "residential and commercial cleaning",
      emergency: "move-out or emergency deep cleaning",
      seasonal: "spring deep cleaning",
    },
    pest_control: {
      services: "pest inspection, treatment, and prevention",
      emergency: "active infestations or wildlife intrusion",
      seasonal: "quarterly pest prevention treatment",
    },
    locksmith: {
      services: "lock installation, repair, and emergency lockouts",
      emergency: "emergency lockout situations",
      seasonal: "annual lock and security check",
    },
    carpenter: {
      services: "custom woodwork, cabinetry, and repairs",
      emergency: "structural wood damage repair",
      seasonal: "deck and outdoor wood maintenance",
    },
    garage_door: {
      services: "garage door repair, installation, and maintenance",
      emergency: "stuck or broken garage doors",
      seasonal: "garage door spring and track inspection",
    },
    appliance_repair: {
      services: "appliance repair and maintenance",
      emergency: "broken refrigerator, washer, or oven",
      seasonal: "annual appliance maintenance check",
    },
    general_contractor: {
      services: "home renovation, remodeling, and construction",
      emergency: "urgent structural or safety repairs",
      seasonal: "pre-winter home weatherproofing",
    },
    other: {
      services: "professional services",
      emergency: "urgent service requests",
      seasonal: "seasonal maintenance check-in",
    },
  };

  return contexts[trade] ?? contexts.other;
}
