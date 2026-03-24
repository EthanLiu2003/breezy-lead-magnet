import { TradeValue } from "./trades";

const CATEGORY_MAP: Record<string, TradeValue> = {
  plumber: "plumber",
  plumbing: "plumber",
  electrician: "electrician",
  electrical: "electrician",
  hvac_contractor: "hvac",
  heating_contractor: "hvac",
  air_conditioning_contractor: "hvac",
  roofing_contractor: "roofer",
  roofer: "roofer",
  painter: "painter",
  painting_contractor: "painter",
  landscaper: "landscaper",
  landscaping: "landscaper",
  lawn_care_service: "landscaper",
  handyman: "handyman",
  house_cleaning_service: "cleaner",
  cleaning_service: "cleaner",
  maid_service: "cleaner",
  pest_control_service: "pest_control",
  pest_control: "pest_control",
  locksmith: "locksmith",
  carpenter: "carpenter",
  cabinetry: "carpenter",
  garage_door_supplier: "garage_door",
  garage_door_repair_service: "garage_door",
  appliance_repair_service: "appliance_repair",
  general_contractor: "general_contractor",
  contractor: "general_contractor",
  home_improvement: "general_contractor",
};

export function mapGoogleCategoryToTrade(types: string[]): TradeValue | null {
  for (const type of types) {
    const normalized = type.toLowerCase().replace(/[\s-]/g, "_");
    if (CATEGORY_MAP[normalized]) return CATEGORY_MAP[normalized];
  }
  return null;
}
