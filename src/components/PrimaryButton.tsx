import React from "react";
import Link from "next/link";

const BASE_CLASSES =
  "w-full h-[52px] px-5 rounded-[14px] bg-accent text-accent-ink font-bold text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-50 disabled:pointer-events-none select-none";

interface PrimaryButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

/**
 * Full-width lime primary button (#B7FF00 bg, #101800 ink, 14px radius).
 * Keep strictly ONE primary button visible per screen.
 */
export function PrimaryButton({
  children,
  className = "",
  type = "button",
  ...props
}: PrimaryButtonProps) {
  return (
    <button
      type={type}
      className={`${BASE_CLASSES} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface PrimaryLinkButtonProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function PrimaryLinkButton({
  href,
  children,
  className = "",
  onClick,
}: PrimaryLinkButtonProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`${BASE_CLASSES} ${className}`}
    >
      {children}
    </Link>
  );
}
