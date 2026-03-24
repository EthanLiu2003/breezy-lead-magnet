"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, MessageSquare, Play, X, RotateCcw } from "lucide-react";
import { ToolkitResult } from "@/lib/trades";
import AIReceptionistPreview from "./AIReceptionistPreview";
import FollowUpTimelinePreview from "./FollowUpTimelinePreview";

interface WorkflowPreviewSectionProps {
  toolkit: ToolkitResult;
}

type PreviewType = "receptionist" | "followup" | null;

export default function WorkflowPreviewSection({ toolkit }: WorkflowPreviewSectionProps) {
  const [activePreview, setActivePreview] = useState<PreviewType>(null);
  const [replayKey, setReplayKey] = useState(0);

  function handleOpen(type: PreviewType) {
    setActivePreview(type);
    setReplayKey((k) => k + 1);
  }

  function handleReplay() {
    setReplayKey((k) => k + 1);
  }

  const previews = [
    {
      type: "receptionist" as const,
      icon: Phone,
      title: "AI Receptionist",
      description: `Watch Breezy answer a call for ${toolkit.businessInfo.businessName}`,
      color: "breezy",
    },
    {
      type: "followup" as const,
      icon: MessageSquare,
      title: "Smart Follow-Ups",
      description: "See your 7-day sequence convert a lead",
      color: "indigo",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="mb-10"
    >
      {/* Section header */}
      <div className="mb-6 text-center">
        <h2 className="text-xl font-bold text-gray-900">
          See How Breezy Automates This
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Watch your actual scripts come to life
        </p>
      </div>

      {/* Preview cards */}
      {!activePreview && (
        <div className="grid gap-4 sm:grid-cols-2 max-w-2xl mx-auto">
          {previews.map((preview) => (
            <motion.button
              key={preview.type}
              onClick={() => handleOpen(preview.type)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group relative rounded-2xl border-2 border-dashed border-gray-200 hover:border-breezy-300 p-6 text-left transition-colors bg-white"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-breezy-50 flex items-center justify-center shrink-0 group-hover:bg-breezy-100 transition-colors">
                  <preview.icon className="w-6 h-6 text-breezy-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900">{preview.title}</h3>
                  <p className="text-sm text-gray-500 mt-0.5">{preview.description}</p>
                </div>
              </div>
              <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-breezy-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true">
                <Play className="w-4 h-4 text-white ml-0.5" />
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Active preview */}
      <AnimatePresence mode="wait">
        {activePreview && (
          <motion.div
            key={activePreview}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-2xl mx-auto"
          >
            {/* Controls */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">
                {activePreview === "receptionist" ? "AI Receptionist Demo" : "Follow-Up Sequence Demo"}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleReplay}
                  aria-label="Replay demo"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-gray-500 hover:text-breezy-600 hover:bg-breezy-50 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Replay
                </button>
                <button
                  onClick={() => setActivePreview(null)}
                  aria-label="Close demo"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  Close
                </button>
              </div>
            </div>

            {/* Preview content */}
            {activePreview === "receptionist" ? (
              <AIReceptionistPreview key={replayKey} toolkit={toolkit} />
            ) : (
              <FollowUpTimelinePreview key={replayKey} toolkit={toolkit} />
            )}

            {/* Watch the other one */}
            <div className="text-center mt-6">
              <button
                onClick={() =>
                  handleOpen(activePreview === "receptionist" ? "followup" : "receptionist")
                }
                className="text-sm text-breezy-500 hover:text-breezy-600 transition-colors"
              >
                {activePreview === "receptionist"
                  ? "Next: Watch the follow-up sequence →"
                  : "← Back: Watch the AI receptionist"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
