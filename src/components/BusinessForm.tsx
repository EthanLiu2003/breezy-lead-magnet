"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Building2, User, MapPin, Wrench, Check, Star } from "lucide-react";
import { TRADES, BusinessInfo, TradeValue, GooglePlaceData, CustomTradeContext } from "@/lib/trades";
import { mapGoogleCategoryToTrade } from "@/lib/google-category-map";
import PlaceAutocomplete from "./PlaceAutocomplete";

interface BusinessFormProps {
  onSubmit: (info: BusinessInfo) => void;
}

interface PlaceSearchResult {
  placeId: string;
  name: string;
  address: string;
  rating: number | null;
  reviewCount: number | null;
  types: string[];
}

export default function BusinessForm({ onSubmit }: BusinessFormProps) {
  const [step, setStep] = useState(0);
  const [isManualMode, setIsManualMode] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<PlaceSearchResult | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [googleData, setGoogleData] = useState<GooglePlaceData | null>(null);
  const [detailsCity, setDetailsCity] = useState("");
  const [customTradeInput, setCustomTradeInput] = useState("");
  const [customTradeContext, setCustomTradeContext] = useState<CustomTradeContext | null>(null);
  const [info, setInfo] = useState<BusinessInfo>({
    businessName: "",
    trade: "plumber",
    ownerName: "",
    city: "",
    phone: "",
    email: "",
  });

  // Dynamic steps based on mode
  const steps = useMemo(() => {
    if (isManualMode) {
      return [
        { key: "businessName", label: "What's your business name?", sublabel: "We'll personalize everything to your brand", icon: Building2, type: "text", placeholder: "e.g. Mike's Plumbing", required: true },
        { key: "trade", label: "What type of work do you do?", sublabel: "So we can tailor scripts to your trade", icon: Wrench, type: "select", required: true },
        { key: "ownerName", label: "What's your name?", sublabel: "For a personal touch in your templates", icon: User, type: "text", placeholder: "e.g. Mike Johnson", required: true },
        { key: "city", label: "What city do you serve?", sublabel: "Optional — makes your scripts feel local", icon: MapPin, type: "text", placeholder: "e.g. Austin, TX", required: false },
      ];
    }

    // Google-assisted flow
    const s = [
      { key: "search", label: "Find your business", sublabel: "Search by name to personalize your toolkit", icon: Building2, type: "search", required: true },
      { key: "trade", label: "What type of work do you do?", sublabel: "So we can tailor scripts to your trade", icon: Wrench, type: "select", required: true },
      { key: "ownerName", label: "What's your name?", sublabel: "For a personal touch in your templates", icon: User, type: "text", placeholder: "e.g. Mike Johnson", required: true },
    ];

    return s;
  }, [isManualMode]);

  const currentStep = steps[step];
  const isLastStep = step === steps.length - 1;

  const canProceed = useMemo(() => {
    if (!currentStep) return false;
    if (currentStep.key === "search") return selectedPlace !== null && !isLoadingDetails;
    if (currentStep.key === "trade") {
      if (info.trade === "other") return customTradeInput.trim().length >= 2;
      return true;
    }
    if (!currentStep.required) return true;
    const val = info[currentStep.key as keyof BusinessInfo];
    return typeof val === "string" && val.trim() !== "";
  }, [currentStep, selectedPlace, isLoadingDetails, info, customTradeInput]);

  async function handlePlaceSelect(place: PlaceSearchResult) {
    setSelectedPlace(place);
    setInfo((prev) => ({ ...prev, businessName: place.name }));

    // Auto-map trade from Google category
    const mappedTrade = mapGoogleCategoryToTrade(place.types);
    if (mappedTrade) {
      setInfo((prev) => ({ ...prev, trade: mappedTrade }));
    }

    // Fetch details
    setIsLoadingDetails(true);
    try {
      const res = await fetch(`/api/places/details?place_id=${encodeURIComponent(place.placeId)}`);
      if (res.ok) {
        const data = await res.json();
        setGoogleData({
          placeId: data.placeId,
          rating: data.rating,
          reviewCount: data.reviewCount,
          formattedAddress: data.formattedAddress,
          googleCategory: data.googleCategory,
          websiteUrl: data.websiteUrl,
          reviews: data.reviews || [],
        });
        if (data.city) {
          setDetailsCity(data.city);
          setInfo((prev) => ({ ...prev, city: data.city }));
        }
        // Try trade mapping from detailed types too
        if (!mappedTrade && data.types) {
          const detailedTrade = mapGoogleCategoryToTrade(data.types);
          if (detailedTrade) {
            setInfo((prev) => ({ ...prev, trade: detailedTrade }));
          }
        }
      }
    } catch {
      // Details fetch failed — continue without Google data
    } finally {
      setIsLoadingDetails(false);
    }
  }

  function handleManualEntry() {
    setIsManualMode(true);
    setSelectedPlace(null);
    setGoogleData(null);
    setStep(0);
  }

  async function handleNext() {
    if (!canProceed) return;

    // If leaving the trade step with "other" selected, fetch custom context
    if (currentStep.key === "trade" && info.trade === "other" && customTradeInput.trim() && !customTradeContext) {
      try {
        const res = await fetch("/api/trade-context", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ description: customTradeInput.trim() }),
        });
        if (res.ok) {
          const ctx = await res.json();
          setCustomTradeContext(ctx);
        }
      } catch {
        // Continue without custom context
      }
    }

    if (isLastStep) {
      const finalInfo: BusinessInfo = {
        ...info,
        city: info.city || detailsCity,
        googleData: googleData || undefined,
        customTrade: info.trade === "other" && customTradeContext ? customTradeContext : undefined,
      };
      onSubmit(finalInfo);
    } else {
      setStep(step + 1);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && canProceed) {
      e.preventDefault();
      handleNext();
    }
  }

  const Icon = currentStep?.icon || Building2;

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Progress bar */}
      <div className="flex gap-2 mb-8">
        {steps.map((_, i) => (
          <div
            key={i}
            className="h-1.5 flex-1 rounded-full transition-all duration-500"
            style={{
              backgroundColor: i <= step ? "#0c93e9" : "#e2e8f0",
            }}
          />
        ))}
      </div>

      <motion.div
        key={`${isManualMode}-${step}`}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-breezy-100 flex items-center justify-center">
            <Icon className="w-5 h-5 text-breezy-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {currentStep.label}
            </h2>
            <p className="text-sm text-gray-500">{currentStep.sublabel}</p>
          </div>
        </div>

        <div className="mt-6">
          {currentStep.type === "search" ? (
            <div>
              {selectedPlace ? (
                // Confirmation card
                <div className="rounded-xl border border-breezy-200 bg-breezy-50/50 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-breezy-600" />
                        <span className="font-semibold text-gray-900">
                          {selectedPlace.name}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1 ml-6">
                        {selectedPlace.address}
                      </p>
                      {(selectedPlace.rating || googleData?.rating) && (
                        <div className="flex items-center gap-1 mt-1 ml-6">
                          <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm text-gray-600">
                            {googleData?.rating || selectedPlace.rating}
                            {(googleData?.reviewCount || selectedPlace.reviewCount)
                              ? ` (${googleData?.reviewCount || selectedPlace.reviewCount} reviews)`
                              : ""}
                          </span>
                        </div>
                      )}
                      {isLoadingDetails && (
                        <p className="text-xs text-breezy-500 mt-1 ml-6 animate-pulse">
                          Loading business details...
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setSelectedPlace(null);
                        setGoogleData(null);
                      }}
                      className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      Change
                    </button>
                  </div>
                </div>
              ) : (
                <PlaceAutocomplete
                  onSelect={handlePlaceSelect}
                  onManualEntry={handleManualEntry}
                />
              )}
            </div>
          ) : currentStep.type === "select" ? (
            <div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {TRADES.map((trade) => (
                  <button
                    key={trade.value}
                    onClick={() => {
                      setInfo({ ...info, trade: trade.value as TradeValue });
                      if (trade.value !== "other") {
                        setCustomTradeInput("");
                        setCustomTradeContext(null);
                      }
                    }}
                    className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                      info.trade === trade.value
                        ? "border-breezy-500 bg-breezy-50 text-breezy-700"
                        : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {trade.label}
                  </button>
                ))}
              </div>
              {info.trade === "other" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-4"
                >
                  <input
                    type="text"
                    value={customTradeInput}
                    onChange={(e) => {
                      setCustomTradeInput(e.target.value);
                      setCustomTradeContext(null);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Describe your trade (e.g. pool cleaning, tree trimming, pressure washing)"
                    autoFocus
                    className="w-full px-4 py-3 text-base rounded-xl border border-gray-200 focus:border-breezy-400 focus:ring-2 focus:ring-breezy-100 outline-none transition-all placeholder:text-gray-300"
                  />
                  <p className="text-xs text-gray-400 mt-1.5 ml-1">
                    We&apos;ll use AI to tailor your scripts to your specific industry
                  </p>
                </motion.div>
              )}
            </div>
          ) : (
            <input
              type="text"
              value={info[currentStep.key as keyof BusinessInfo] as string}
              onChange={(e) =>
                setInfo({ ...info, [currentStep.key]: e.target.value })
              }
              onKeyDown={handleKeyDown}
              placeholder={currentStep.placeholder}
              autoFocus
              className="w-full px-4 py-3.5 text-lg rounded-xl border border-gray-200 focus:border-breezy-400 focus:ring-2 focus:ring-breezy-100 outline-none transition-all placeholder:text-gray-300"
            />
          )}
        </div>

        <div className="flex items-center justify-between mt-8">
          {step > 0 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          <button
            onClick={handleNext}
            disabled={!canProceed}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
              canProceed
                ? "bg-breezy-500 text-white hover:bg-breezy-600 shadow-lg shadow-breezy-500/25"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
          >
            {isLastStep ? "Generate My Toolkit" : "Continue"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* Step counter */}
      <p className="text-center text-xs text-gray-400 mt-6">
        Step {step + 1} of {steps.length}
      </p>
    </div>
  );
}
