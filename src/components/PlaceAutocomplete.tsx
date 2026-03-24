"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Search, MapPin, Star, Loader2 } from "lucide-react";

interface PlaceResult {
  placeId: string;
  name: string;
  address: string;
  rating: number | null;
  reviewCount: number | null;
  types: string[];
}

interface PlaceAutocompleteProps {
  onSelect: (place: PlaceResult) => void;
  onManualEntry: () => void;
}

export default function PlaceAutocomplete({
  onSelect,
  onManualEntry,
}: PlaceAutocompleteProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Clean up debounce timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const search = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    setIsSearching(true);
    setSearchError(false);
    try {
      const res = await fetch(
        `/api/places/search?query=${encodeURIComponent(q)}`
      );
      if (!res.ok) {
        setSearchError(true);
        setResults([]);
        setShowDropdown(false);
        return;
      }
      const data = await res.json();
      setResults(data.results || []);
      setShowDropdown((data.results || []).length > 0);
    } catch {
      setSearchError(true);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  function handleInputChange(value: string) {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(value), 300);
  }

  function handleSelect(place: PlaceResult) {
    setQuery(place.name);
    setShowDropdown(false);
    onSelect(place);
  }

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => results.length > 0 && setShowDropdown(true)}
          placeholder="Search for your business..."
          autoFocus
          className="w-full pl-12 pr-10 py-3.5 text-lg rounded-xl border border-gray-200 focus:border-breezy-400 focus:ring-2 focus:ring-breezy-100 outline-none transition-all placeholder:text-gray-300"
        />
        {isSearching && (
          <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 animate-spin" />
        )}
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute z-50 w-full mt-2 bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden">
          {results.map((place) => (
            <button
              key={place.placeId}
              onClick={() => handleSelect(place)}
              className="w-full px-4 py-3 text-left hover:bg-breezy-50 transition-colors flex items-start gap-3 border-b border-gray-50 last:border-0"
            >
              <MapPin className="w-4 h-4 text-gray-400 mt-1 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="font-medium text-gray-900 truncate">
                  {place.name}
                </div>
                <div className="text-sm text-gray-500 truncate">
                  {place.address}
                </div>
                {place.rating && (
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                    <span className="text-xs text-gray-500">
                      {place.rating}
                      {place.reviewCount
                        ? ` (${place.reviewCount} reviews)`
                        : ""}
                    </span>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Search error */}
      {searchError && (
        <p className="mt-2 text-sm text-red-500">
          Search failed. Please try again or enter details manually.
        </p>
      )}

      {/* Manual entry link */}
      <button
        onClick={onManualEntry}
        className="mt-3 text-sm text-gray-400 hover:text-breezy-500 transition-colors"
      >
        Can&apos;t find your business? Enter details manually
      </button>
    </div>
  );
}
