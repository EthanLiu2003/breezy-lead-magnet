"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bot } from "lucide-react";

interface ChatBubbleProps {
  message: string;
  sender: "ai" | "customer";
  typingDuration?: number;
}

export default function ChatBubble({
  message,
  sender,
  typingDuration = 800,
}: ChatBubbleProps) {
  const [showMessage, setShowMessage] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowMessage(true), typingDuration);
    return () => clearTimeout(timer);
  }, [typingDuration]);

  const isAI = sender === "ai";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-2 ${isAI ? "justify-start" : "justify-end"}`}
    >
      {isAI && (
        <div className="w-7 h-7 rounded-full bg-breezy-500 flex items-center justify-center shrink-0 mt-1">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isAI
            ? "bg-breezy-50 text-breezy-900 rounded-tl-md"
            : "bg-gray-100 text-gray-800 rounded-tr-md"
        }`}
      >
        {showMessage ? (
          message
        ) : (
          <div className="flex gap-1 py-1 px-1">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className={`w-2 h-2 rounded-full ${isAI ? "bg-breezy-300" : "bg-gray-300"}`}
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
