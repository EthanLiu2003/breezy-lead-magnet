"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, MessageSquare } from "lucide-react";
import PhoneMockup from "./PhoneMockup";
import ChatBubble from "./ChatBubble";
import { ToolkitResult } from "@/lib/trades";
import { getCustomerScenario, buildCustomScenario } from "@/lib/workflow-scenarios";

interface AIReceptionistPreviewProps {
  toolkit: ToolkitResult;
}

interface Message {
  id: number;
  sender: "ai" | "customer";
  text: string;
}

function extractGreeting(voicemailScript: string): string {
  // Get first 1-2 sentences — enough for a greeting, not the full voicemail
  const sentences = voicemailScript.split(/(?<=[.!?])\s+/);
  const greeting = sentences.slice(0, 2).join(" ");
  if (greeting.length > 150) return greeting.slice(0, 147) + "...";
  return greeting;
}

export default function AIReceptionistPreview({ toolkit }: AIReceptionistPreviewProps) {
  const [phase, setPhase] = useState<"ringing" | "connected" | "texted">("ringing");
  const [messages, setMessages] = useState<Message[]>([]);
  const [showTextNotification, setShowTextNotification] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { businessInfo } = toolkit;
  const scenario = businessInfo.customTrade
    ? buildCustomScenario(businessInfo.customTrade)
    : getCustomerScenario(businessInfo.trade);
  const firstName = businessInfo.ownerName.split(" ")[0];
  const greeting = extractGreeting(toolkit.voicemailScript);

  const conversationScript = useMemo(() => [
    { sender: "ai" as const, text: greeting, delay: 0 },
    { sender: "customer" as const, text: scenario.serviceRequest, delay: 2000 },
    { sender: "ai" as const, text: `Absolutely! We'd love to help with that. Let me check ${firstName}'s availability for you...`, delay: 2000 },
    { sender: "ai" as const, text: `Great news — we have an opening on ${scenario.appointmentDay} afternoon. Can I get your address to get you scheduled?`, delay: 2500 },
    { sender: "customer" as const, text: `That works great! I'm at ${scenario.address}.`, delay: 2000 },
    { sender: "ai" as const, text: `Perfect, ${scenario.customerName}! You're all set for ${scenario.appointmentDay}. I'll send you a confirmation text right now with all the details.`, delay: 2500 },
  ], [greeting, scenario, firstName]);

  useEffect(() => {
    // Ring for 2 seconds, then start conversation
    const ringTimer = setTimeout(() => setPhase("connected"), 2000);
    return () => clearTimeout(ringTimer);
  }, []);

  useEffect(() => {
    if (phase !== "connected") return;

    const timers: NodeJS.Timeout[] = [];
    let cumulativeDelay = 0;

    conversationScript.forEach((step, idx) => {
      cumulativeDelay += step.delay;
      const timer = setTimeout(() => {
        setMessages((prev) => [...prev, { id: idx, sender: step.sender, text: step.text }]);
      }, cumulativeDelay);
      timers.push(timer);
    });

    // Show text notification after conversation
    const textTimer = setTimeout(() => {
      setShowTextNotification(true);
      setPhase("texted");
    }, cumulativeDelay + 2000);
    timers.push(textTimer);

    return () => timers.forEach(clearTimeout);
  }, [phase, conversationScript]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="py-6">
      <AnimatePresence mode="wait">
        {phase === "ringing" ? (
          <motion.div
            key="ringing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-16"
          >
            <div className="relative mx-auto w-20 h-20 mb-4">
              {[1, 2, 3].map((ring) => (
                <motion.div
                  key={ring}
                  className="absolute inset-0 rounded-full border-2 border-breezy-400"
                  animate={{ scale: [1, 1.5 + ring * 0.3], opacity: [0.6, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: ring * 0.3 }}
                />
              ))}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ rotate: [0, -10, 10, -10, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="w-14 h-14 rounded-full bg-breezy-500 flex items-center justify-center"
                >
                  <Phone className="w-7 h-7 text-white" />
                </motion.div>
              </div>
            </div>
            <p className="text-gray-500 font-medium">Incoming call from {scenario.customerName}...</p>
            <p className="text-sm text-breezy-500 mt-1">Breezy AI is picking up</p>
          </motion.div>
        ) : (
          <motion.div
            key="connected"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <PhoneMockup businessName={businessInfo.businessName}>
              {messages.map((msg) => (
                <ChatBubble
                  key={msg.id}
                  message={msg.text}
                  sender={msg.sender}
                />
              ))}
              <div ref={chatEndRef} />
            </PhoneMockup>

            {/* Text confirmation notification */}
            <AnimatePresence>
              {showTextNotification && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-sm mx-auto mt-4 rounded-xl border border-green-200 bg-green-50 p-3 flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-green-800">Confirmation text sent!</p>
                    <p className="text-xs text-green-600 mt-0.5">
                      {scenario.customerName} received appointment details for {scenario.appointmentDay}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
