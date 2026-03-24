"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, MessageSquare, Star, Clock, Sparkles } from "lucide-react";
import BusinessForm from "@/components/BusinessForm";
import ToolkitResults from "@/components/ToolkitResults";
import { BusinessInfo, ToolkitResult } from "@/lib/trades";
import { generateToolkit } from "@/lib/generate-toolkit";

const FEATURES = [
  {
    icon: Phone,
    label: "Voicemail & on-hold scripts",
  },
  {
    icon: MessageSquare,
    label: "After-hours auto-replies",
  },
  {
    icon: Clock,
    label: "Quote follow-up sequences",
  },
  {
    icon: Star,
    label: "Review & referral templates",
  },
];

export default function Home() {
  const [toolkit, setToolkit] = useState<ToolkitResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  async function handleSubmit(info: BusinessInfo) {
    setIsGenerating(true);
    setGenerateError(null);

    if (info.trade === "other" && info.customTrade) {
      // Use LLM to generate all templates for custom trades
      try {
        const g = info.googleData;
        const reviews = g?.reviews || [];
        const bestReview = reviews.find((r) => r.text.length > 20 && r.rating >= 4);

        const res = await fetch("/api/generate-templates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            businessName: info.businessName,
            ownerName: info.ownerName,
            city: info.city,
            customTradeLabel: info.customTrade.label,
            customTradeDescription: info.customTrade.services,
            rating: g?.rating || null,
            reviewCount: g?.reviewCount || null,
            reviewSnippet: bestReview?.text?.slice(0, 120) || null,
            reviewAuthor: bestReview?.authorName || null,
          }),
        });

        if (res.ok) {
          const templates = await res.json();
          setToolkit({ businessInfo: info, ...templates });
          setIsGenerating(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        // API failed — fall through to static with a note
        setGenerateError("AI generation unavailable — using pre-built templates instead.");
      } catch {
        setGenerateError("AI generation unavailable — using pre-built templates instead.");
      }
    }

    // Static generation for known trades (or fallback)
    const result = generateToolkit(info);
    setToolkit(result);
    setIsGenerating(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleReset() {
    setToolkit(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="min-h-screen">
      <AnimatePresence mode="wait">
        {toolkit ? (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-4 py-12"
          >
            <ToolkitResults toolkit={toolkit} onReset={handleReset} />
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center min-h-screen px-4 py-16"
          >
            {/* Hero */}
            <div className="text-center mb-10 max-w-2xl">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-breezy-50 text-breezy-600 text-sm font-medium mb-6"
              >
                <Sparkles className="w-4 h-4" />
                Free tool — no signup required
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4 tracking-tight"
              >
                Your Business Communication{" "}
                <span className="text-breezy-500">Toolkit</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-lg text-gray-500 max-w-lg mx-auto"
              >
                Get personalized phone scripts, follow-up templates, and review
                request messages — ready to use in 30 seconds.
              </motion.p>

              {/* Feature pills */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex flex-wrap justify-center gap-3 mt-6"
              >
                {FEATURES.map((feature) => (
                  <div
                    key={feature.label}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-50 text-gray-600 text-sm"
                  >
                    <feature.icon className="w-3.5 h-3.5 text-gray-400" />
                    {feature.label}
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Loading state */}
            {isGenerating ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-4 py-16"
              >
                <div className="w-12 h-12 rounded-full border-4 border-breezy-200 border-t-breezy-500 animate-spin" />
                <p className="text-gray-500 font-medium">
                  Generating your personalized toolkit...
                </p>
                {generateError && (
                  <p className="text-sm text-amber-600 mt-2">{generateError}</p>
                )}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="w-full"
              >
                <BusinessForm onSubmit={handleSubmit} />
              </motion.div>
            )}

            {/* Trust bar */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-12 text-xs text-gray-400 text-center"
            >
              Built by{" "}
              <a
                href="https://getbreezy.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-breezy-500 hover:text-breezy-600 transition-colors"
              >
                Breezy
              </a>{" "}
              — AI that answers your calls, books your jobs, and grows your
              business.
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
