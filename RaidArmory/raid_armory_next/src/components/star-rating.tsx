"use client";
import { Star } from "lucide-react";

interface Props {
  value: number;           // star rank (1-6)
  ascensionLevel?: number; // stars below this index render pink
  onChange?: (value: number) => void;
  max?: number;
  size?: number;
}

export function StarRating({ value, ascensionLevel = 0, onChange, max = 6, size = 22 }: Props) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }).map((_, i) => {
        const isPink = i < ascensionLevel;
        const isFilled = i < value;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onChange?.(i + 1)}
            className={onChange ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"}
            title={`${i + 1} star${i < ascensionLevel ? " (ascended)" : ""}`}
          >
            <Star
              size={size}
              className={
                isPink && isFilled
                  ? "text-pink-400 fill-pink-400"
                  : isFilled
                  ? "text-gold fill-gold"
                  : "text-gray-600"
              }
            />
          </button>
        );
      })}
    </div>
  );
}
