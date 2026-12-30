import React from "react";
import { PrimaryLinkButton } from "@/components/PrimaryButton";
import { BrandMark } from "@/components/BrandMark";

export default function NotFound() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 text-center">
      <BrandMark size={40} />
      <h1 className="mt-5 text-[24px] font-extrabold tracking-[-0.025em] text-ink-primary">
        Loop not found
      </h1>
      <p className="mt-2 text-[14px] text-ink-secondary max-w-[260px]">
        That screen or workout isn&apos;t part of the demo yet.
      </p>
      <div className="mt-6 w-full max-w-[280px]">
        <PrimaryLinkButton href="/home">Go to Home</PrimaryLinkButton>
      </div>
    </main>
  );
}
