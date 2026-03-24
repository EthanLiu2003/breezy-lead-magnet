import { CustomTradeContext, TradeValue } from "./trades";

export interface CustomerScenario {
  customerName: string;
  serviceRequest: string;
  address: string;
  appointmentDay: string;
  followUpProject: string;
}

export function buildCustomScenario(customTrade: CustomTradeContext): CustomerScenario {
  const cs = customTrade.customerScenario;
  if (cs) {
    return {
      customerName: cs.customerName,
      serviceRequest: cs.serviceRequest,
      address: "315 Park Avenue",
      appointmentDay: "Thursday",
      followUpProject: cs.followUpProject,
    };
  }
  // Fallback if LLM didn't return a scenario
  const label = customTrade.label.toLowerCase();
  return {
    customerName: "Alex",
    serviceRequest: `Hi! I saw your ${label} business online and I'm really interested. Do you have any availability this week?`,
    address: "315 Park Avenue",
    appointmentDay: "Thursday",
    followUpProject: `${label} visit`,
  };
}

const SCENARIOS: Record<string, CustomerScenario> = {
  plumber: {
    customerName: "Sarah",
    serviceRequest: "Hi, I have a leaky faucet in my kitchen that's been dripping all day. Are you available this week?",
    address: "742 Elm Street",
    appointmentDay: "Thursday",
    followUpProject: "kitchen faucet repair",
  },
  electrician: {
    customerName: "David",
    serviceRequest: "Hey, my lights keep flickering in the living room and I'm a little worried. Can someone take a look?",
    address: "158 Oak Avenue",
    appointmentDay: "Wednesday",
    followUpProject: "electrical inspection",
  },
  hvac: {
    customerName: "Maria",
    serviceRequest: "Hi, my AC stopped blowing cold air this morning and it's getting really warm in here. Can you help?",
    address: "2301 Pine Drive",
    appointmentDay: "Tuesday",
    followUpProject: "AC repair",
  },
  roofer: {
    customerName: "James",
    serviceRequest: "We had a big storm last night and I noticed some shingles are missing. Could you come check it out?",
    address: "89 Maple Court",
    appointmentDay: "Friday",
    followUpProject: "roof inspection",
  },
  painter: {
    customerName: "Lisa",
    serviceRequest: "I'm looking to repaint my living room and hallway. Do you do free estimates?",
    address: "412 Cedar Lane",
    appointmentDay: "Thursday",
    followUpProject: "interior painting",
  },
  landscaper: {
    customerName: "Tom",
    serviceRequest: "My yard is overgrown and I need a full cleanup before a party next weekend. Can you help?",
    address: "567 Birch Road",
    appointmentDay: "Monday",
    followUpProject: "yard cleanup",
  },
  handyman: {
    customerName: "Jennifer",
    serviceRequest: "I have a few things that need fixing — a wobbly railing, a stuck window, and a shelf to hang. Available soon?",
    address: "203 Walnut Street",
    appointmentDay: "Wednesday",
    followUpProject: "home repairs",
  },
  cleaner: {
    customerName: "Rachel",
    serviceRequest: "I'm moving out of my apartment next week and need a deep clean. Do you offer move-out cleaning?",
    address: "1100 Main Street, Apt 4B",
    appointmentDay: "Saturday",
    followUpProject: "move-out deep clean",
  },
  pest_control: {
    customerName: "Mike",
    serviceRequest: "I've been seeing ants everywhere in my kitchen the past few days. Can someone come out and take a look?",
    address: "78 Spruce Way",
    appointmentDay: "Tuesday",
    followUpProject: "ant treatment",
  },
  locksmith: {
    customerName: "Angela",
    serviceRequest: "I just moved into a new house and want to get all the locks changed. How soon can you come?",
    address: "345 Ash Boulevard",
    appointmentDay: "Thursday",
    followUpProject: "lock replacement",
  },
  carpenter: {
    customerName: "Kevin",
    serviceRequest: "I'm looking to get custom shelving built for my home office. Do you do that kind of work?",
    address: "621 Willow Drive",
    appointmentDay: "Friday",
    followUpProject: "custom shelving",
  },
  garage_door: {
    customerName: "Patricia",
    serviceRequest: "My garage door is making a loud grinding noise and won't close all the way. Can you take a look?",
    address: "890 Oakwood Circle",
    appointmentDay: "Wednesday",
    followUpProject: "garage door repair",
  },
  appliance_repair: {
    customerName: "Robert",
    serviceRequest: "My dishwasher stopped draining and there's standing water inside. Can someone come fix it?",
    address: "456 Chestnut Avenue",
    appointmentDay: "Tuesday",
    followUpProject: "dishwasher repair",
  },
  general_contractor: {
    customerName: "Emily",
    serviceRequest: "We're thinking about remodeling our bathroom. Could you come out and give us an estimate?",
    address: "1234 Magnolia Lane",
    appointmentDay: "Thursday",
    followUpProject: "bathroom remodel",
  },
  other: {
    customerName: "Chris",
    serviceRequest: "Hi, I saw your business online and I'm interested in your services. Are you available this week?",
    address: "567 Park Avenue",
    appointmentDay: "Wednesday",
    followUpProject: "service appointment",
  },
};

export function getCustomerScenario(trade: TradeValue): CustomerScenario {
  return SCENARIOS[trade] || SCENARIOS.other;
}
