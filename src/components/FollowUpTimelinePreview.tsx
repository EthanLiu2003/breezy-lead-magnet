"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, CheckCircle2, MessageSquare } from "lucide-react";
import { ToolkitResult } from "@/lib/trades";
import { getCustomerScenario, buildCustomScenario } from "@/lib/workflow-scenarios";

interface FollowUpTimelinePreviewProps {
  toolkit: ToolkitResult;
}

function truncate(text: string, max: number): string {
  // Replace [Customer Name] for the preview
  const replaced = text.replace(/\[Customer Name\]/g, "Sarah");
  if (replaced.length <= max) return replaced;
  return replaced.slice(0, max - 3) + "...";
}

interface TimelineStep {
  type: "send" | "response" | "success";
  label: string;
  message: string;
  delay: number;
}

export default function FollowUpTimelinePreview({ toolkit }: FollowUpTimelinePreviewProps) {
  const [visibleSteps, setVisibleSteps] = useState<number>(0);

  const scenario = toolkit.businessInfo.customTrade
    ? buildCustomScenario(toolkit.businessInfo.customTrade)
    : getCustomerScenario(toolkit.businessInfo.trade);

  const steps: TimelineStep[] = [
    {
      type: "send",
      label: "Day 1 — Friendly Check-In",
      message: truncate(toolkit.quoteFollowUpDay1, 140),
      delay: 0,
    },
    {
      type: "response",
      label: `${scenario.customerName} responds`,
      message: "Thanks for checking in! I'm still comparing a couple quotes, will decide soon.",
      delay: 2000,
    },
    {
      type: "send",
      label: "Day 3 — Offer Flexibility",
      message: truncate(toolkit.quoteFollowUpDay3, 140),
      delay: 2000,
    },
    {
      type: "success",
      label: `${scenario.customerName} books the job!`,
      message: `I'd like to go ahead with your quote for the ${scenario.followUpProject}! When can you start?`,
      delay: 2500,
    },
    {
      type: "send",
      label: "Day 7 — Not needed!",
      message: `No follow-up needed — ${scenario.customerName} already booked on Day 3!`,
      delay: 2000,
    },
  ];

  useEffect(() => {
    if (visibleSteps >= steps.length) return;

    const nextStep = steps[visibleSteps];
    const delay = visibleSteps === 0 ? 800 : nextStep.delay;

    const timer = setTimeout(() => {
      setVisibleSteps((prev) => prev + 1);
    }, delay);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleSteps]);

  return (
    <div className="py-6 max-w-lg mx-auto">
      <div className="relative pl-8">
        {/* Timeline line */}
        <motion.div
          className="absolute left-[11px] top-2 w-0.5 bg-breezy-200 origin-top"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: visibleSteps > 0 ? 1 : 0 }}
          transition={{ duration: 2, ease: "easeOut" }}
          style={{ height: `calc(100% - 1rem)` }}
        />

        <div className="space-y-6">
          {steps.map((step, idx) => (
            <AnimatePresence key={idx}>
              {idx < visibleSteps && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4 }}
                  className="relative"
                >
                  {/* Dot */}
                  <div
                    className={`absolute -left-8 top-1 w-6 h-6 rounded-full flex items-center justify-center ${
                      step.type === "success"
                        ? "bg-green-500"
                        : step.type === "response"
                          ? "bg-gray-400"
                          : idx === steps.length - 1
                            ? "bg-green-400"
                            : "bg-breezy-500"
                    }`}
                  >
                    {step.type === "success" ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    ) : step.type === "response" ? (
                      <MessageSquare className="w-3 h-3 text-white" />
                    ) : idx === steps.length - 1 ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    ) : (
                      <Send className="w-3 h-3 text-white" />
                    )}
                  </div>

                  {/* Card */}
                  <div
                    className={`rounded-xl p-4 ${
                      step.type === "success"
                        ? "bg-green-50 border border-green-200"
                        : step.type === "response"
                          ? "bg-gray-50 border border-gray-200"
                          : idx === steps.length - 1
                            ? "bg-green-50/50 border border-green-100"
                            : "bg-white border border-gray-200"
                    }`}
                  >
                    <p
                      className={`text-sm font-semibold ${
                        step.type === "success"
                          ? "text-green-700"
                          : step.type === "response"
                            ? "text-gray-600"
                            : idx === steps.length - 1
                              ? "text-green-600"
                              : "text-gray-900"
                      }`}
                    >
                      {step.label}
                    </p>
                    <p
                      className={`text-sm mt-1.5 leading-relaxed ${
                        step.type === "success"
                          ? "text-green-600"
                          : step.type === "response"
                            ? "text-gray-500"
                            : "text-gray-500"
                      }`}
                    >
                      {step.message}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          ))}
        </div>
      </div>
    </div>
  );
}
