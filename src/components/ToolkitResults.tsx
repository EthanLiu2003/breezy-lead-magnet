"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Phone,
  Moon,
  Clock,
  UserPlus,
  MessageSquare,
  CalendarCheck,
  Star,
  Leaf,
  Users,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import ToolkitCard from "./ToolkitCard";
import WorkflowPreviewSection from "./WorkflowPreviewSection";
import { ToolkitResult, getTradeLabel } from "@/lib/trades";

interface ToolkitResultsProps {
  toolkit: ToolkitResult;
  onReset: () => void;
}

type ToolkitField = keyof Omit<ToolkitResult, "businessInfo">;

export default function ToolkitResults({
  toolkit,
  onReset,
}: ToolkitResultsProps) {
  const [liveToolkit, setLiveToolkit] = useState<ToolkitResult>(toolkit);
  const { businessInfo } = liveToolkit;
  const tradeLabel = businessInfo.customTrade?.label || getTradeLabel(businessInfo.trade);

  const handleFieldChange = useCallback((field: ToolkitField, newContent: string) => {
    setLiveToolkit((prev) => ({ ...prev, [field]: newContent }));
  }, []);

  const sections = [
    {
      title: "Phone Scripts",
      description: "What customers hear when they call",
      cards: [
        {
          title: "Voicemail Greeting",
          description: "When you can't pick up",
          field: "voicemailScript" as ToolkitField,
          content: liveToolkit.voicemailScript,
          icon: <Phone className="w-4 h-4 text-breezy-600" />,
        },
        {
          title: "After-Hours Auto-Reply",
          description: "Text back after business hours",
          field: "afterHoursAutoReply" as ToolkitField,
          content: liveToolkit.afterHoursAutoReply,
          icon: <Moon className="w-4 h-4 text-indigo-600" />,
        },
        {
          title: "On-Hold Message",
          description: "Keep callers engaged while waiting",
          field: "onHoldMessage" as ToolkitField,
          content: liveToolkit.onHoldMessage,
          icon: <Clock className="w-4 h-4 text-amber-600" />,
        },
        {
          title: "New Customer Intake",
          description: "First message to a new lead",
          field: "newCustomerIntake" as ToolkitField,
          content: liveToolkit.newCustomerIntake,
          icon: <UserPlus className="w-4 h-4 text-emerald-600" />,
        },
      ],
    },
    {
      title: "Follow-Up Sequences",
      description: "Never let a quote go cold",
      cards: [
        {
          title: "Quote Follow-Up — Day 1",
          description: "Friendly check-in",
          field: "quoteFollowUpDay1" as ToolkitField,
          content: liveToolkit.quoteFollowUpDay1,
          icon: <MessageSquare className="w-4 h-4 text-breezy-600" />,
        },
        {
          title: "Quote Follow-Up — Day 3",
          description: "Offer flexibility",
          field: "quoteFollowUpDay3" as ToolkitField,
          content: liveToolkit.quoteFollowUpDay3,
          icon: <MessageSquare className="w-4 h-4 text-breezy-600" />,
        },
        {
          title: "Quote Follow-Up — Day 7",
          description: "Graceful last touch",
          field: "quoteFollowUpDay7" as ToolkitField,
          content: liveToolkit.quoteFollowUpDay7,
          icon: <CalendarCheck className="w-4 h-4 text-breezy-600" />,
        },
      ],
    },
    {
      title: "Growth Templates",
      description: "Get more reviews, referrals, and repeat business",
      cards: [
        {
          title: "Review Request",
          description: "Ask for a Google review",
          field: "reviewRequestTemplate" as ToolkitField,
          content: liveToolkit.reviewRequestTemplate,
          icon: <Star className="w-4 h-4 text-yellow-500" />,
        },
        {
          title: "Seasonal Check-In",
          description: "Bring past customers back",
          field: "seasonalCheckIn" as ToolkitField,
          content: liveToolkit.seasonalCheckIn,
          icon: <Leaf className="w-4 h-4 text-green-600" />,
        },
        {
          title: "Referral Ask",
          description: "Grow through word of mouth",
          field: "referralAskTemplate" as ToolkitField,
          content: liveToolkit.referralAskTemplate,
          icon: <Users className="w-4 h-4 text-purple-600" />,
        },
      ],
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-mint-100 text-mint-700 text-sm font-medium mb-4">
          <Sparkles className="w-4 h-4" />
          Your toolkit is ready
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
          {businessInfo.businessName}
        </h1>
        <p className="text-gray-500">
          {tradeLabel}
          {businessInfo.city ? ` • ${businessInfo.city}` : ""}
        </p>
        {businessInfo.googleData?.rating && (
          <div className="flex items-center justify-center gap-2 mt-2">
            <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-yellow-50 border border-yellow-200">
              <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
              <span className="text-sm font-medium text-yellow-700">
                {businessInfo.googleData.rating}
              </span>
              {businessInfo.googleData.reviewCount && (
                <span className="text-xs text-yellow-600">
                  ({businessInfo.googleData.reviewCount} reviews)
                </span>
              )}
            </div>
          </div>
        )}
        <button
          onClick={onReset}
          className="mt-3 inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Start over
        </button>
      </motion.div>

      {/* Sections */}
      {sections.map((section, sectionIdx) => (
        <motion.div
          key={section.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: sectionIdx * 0.15 }}
          className="mb-10"
        >
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {section.title}
            </h2>
            <p className="text-sm text-gray-500">{section.description}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {section.cards.map((card, cardIdx) => (
              <ToolkitCard
                key={card.title}
                title={card.title}
                description={card.description}
                content={card.content}
                icon={card.icon}
                index={sectionIdx * 4 + cardIdx}
                businessName={businessInfo.businessName}
                onContentChange={(newContent) => handleFieldChange(card.field, newContent)}
              />
            ))}
          </div>
        </motion.div>
      ))}

      {/* Workflow Preview */}
      <WorkflowPreviewSection toolkit={liveToolkit} />

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="mt-12 mb-16 text-center"
      >
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-breezy-600 to-breezy-800 p-8 sm:p-12">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNCI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
          <div className="relative">
            <h3 className="text-2xl font-bold text-white mb-3">
              Ready to automate all of this?
            </h3>
            <p className="text-breezy-100 max-w-xl mx-auto mb-6">
              You just saw what Breezy can do. Now imagine it running 24/7 —
              answering calls, booking jobs, following up on quotes, and
              requesting reviews. All on autopilot.
            </p>
            <a
              href="https://getbreezy.app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-breezy-700 font-semibold rounded-xl hover:bg-breezy-50 transition-colors shadow-lg"
            >
              Try Breezy Free
              <Sparkles className="w-4 h-4" />
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
