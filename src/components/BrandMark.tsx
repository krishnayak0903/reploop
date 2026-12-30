import React from "react";

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 28, className = "" }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="10" fill="#151F16" />
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="9.5"
        stroke="rgba(255,255,255,0.10)"
      />
      <path
        d="M9.5 16C9.5 12.4101 12.4101 9.5 16 9.5C18.4235 9.5 20.5376 10.8266 21.6552 12.7918"
        stroke="#B7FF00"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M22.5 16C22.5 19.5899 19.5899 22.5 16 22.5C13.5765 22.5 11.4624 21.1734 10.3448 19.2082"
        stroke="#F4F7F2"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeOpacity="0.88"
      />
      <path
        d="M20.2 10.2L22.1 13.1L18.8 13.4"
        stroke="#B7FF00"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
