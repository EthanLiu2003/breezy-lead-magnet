"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, Wand2, Send, Loader2, Undo2 } from "lucide-react";

interface ToolkitCardProps {
  title: string;
  description: string;
  content: string;
  icon: React.ReactNode;
  index: number;
  accentColor?: string;
  businessName?: string;
  onContentChange?: (newContent: string) => void;
}

export default function ToolkitCard({
  title,
  description,
  content,
  icon,
  index,
  accentColor = "breezy",
  businessName,
  onContentChange,
}: ToolkitCardProps) {
  const [copied, setCopied] = useState(false);
  const [currentContent, setCurrentContent] = useState(content);
  const [previousContent, setPreviousContent] = useState<string | null>(null);
  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [showRefineInput, setShowRefineInput] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleCopy() {
    await navigator.clipboard.writeText(currentContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleRefine() {
    if (!suggestion.trim() || isRefining) return;

    setIsRefining(true);
    setRefineError(null);
    try {
      const res = await fetch("/api/refine-template", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentTemplate: currentContent,
          suggestion: suggestion.trim(),
          templateType: title,
          businessName,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setPreviousContent(currentContent);
        setCurrentContent(data.template);
        onContentChange?.(data.template);
        setSuggestion("");
        setShowRefineInput(false);
      } else {
        setRefineError("Refinement failed. Please try again.");
      }
    } catch {
      setRefineError("Network error. Please try again.");
    } finally {
      setIsRefining(false);
    }
  }

  function handleUndo() {
    if (previousContent) {
      setCurrentContent(previousContent);
      onContentChange?.(previousContent);
      setPreviousContent(null);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && suggestion.trim()) {
      e.preventDefault();
      handleRefine();
    }
    if (e.key === "Escape") {
      setShowRefineInput(false);
      setSuggestion("");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden"
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                accentColor === "breezy" ? "bg-breezy-100" : "bg-indigo-100"
              }`}
            >
              {icon}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{title}</h3>
              <p className="text-xs text-gray-500">{description}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {previousContent && (
              <button
                onClick={handleUndo}
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                title="Undo last change"
                aria-label="Undo last change"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => {
                setShowRefineInput(!showRefineInput);
                if (!showRefineInput) {
                  setTimeout(() => inputRef.current?.focus(), 100);
                }
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                showRefineInput
                  ? "bg-purple-50 text-purple-600"
                  : "text-gray-400 hover:bg-purple-50 hover:text-purple-600"
              }`}
              title="Refine with AI"
              aria-label="Refine with AI"
            >
              <Wand2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all bg-gray-50 text-gray-500 hover:bg-breezy-50 hover:text-breezy-600"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Refine input */}
        <AnimatePresence>
          {showRefineInput && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flex gap-2 mb-3">
                <input
                  ref={inputRef}
                  type="text"
                  value={suggestion}
                  onChange={(e) => setSuggestion(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="e.g. make it shorter, more casual, add a seasonal offer..."
                  disabled={isRefining}
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-purple-300 focus:ring-2 focus:ring-purple-100 outline-none transition-all placeholder:text-gray-300 disabled:opacity-50"
                />
                <button
                  onClick={handleRefine}
                  disabled={!suggestion.trim() || isRefining}
                  aria-label="Send refinement suggestion"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all bg-purple-500 text-white hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                >
                  {isRefining ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
              {refineError && (
                <p className="text-xs text-red-500 mt-1">{refineError}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-4 p-4 bg-gray-50 rounded-xl">
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
            {currentContent}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
