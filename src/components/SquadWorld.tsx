"use client";

import React from "react";
import { SquadMemberView } from "@/lib/types";

export interface WorldCheerPulse {
  id: number;
  emoji: string;
  memberId: SquadMemberView["id"];
}

interface SquadWorldProps {
  members: SquadMemberView[];
  progressPct: number;
  worldStage: 1 | 2 | 3 | 4;
  milestoneUnlocked: boolean;
  everyoneContributed: boolean;
  celebrating: boolean;
  cheerPulse: WorldCheerPulse | null;
}

const PLOT_COORDS: Record<
  SquadMemberView["id"],
  { x: number; y: number; labelY: number }
> = {
  sam: { x: 64, y: 150, labelY: 184 },
  jordan: { x: 132, y: 136, labelY: 170 },
  priya: { x: 248, y: 136, labelY: 170 },
  riya: { x: 316, y: 150, labelY: 184 },
};

const STARS = [
  { cx: 36, cy: 26, r: 1.2 },
  { cx: 88, cy: 40, r: 1 },
  { cx: 142, cy: 20, r: 1.4 },
  { cx: 238, cy: 24, r: 1.1 },
  { cx: 294, cy: 38, r: 1.5 },
  { cx: 344, cy: 22, r: 1 },
  { cx: 56, cy: 76, r: 0.9 },
  { cx: 326, cy: 78, r: 1.1 },
] as const;

const CONFETTI_BURST = [
  { dx: "-92px", dy: "-64px", rot: "-120deg", delay: "0ms", color: "#B7FF00" },
  { dx: "-58px", dy: "-86px", rot: "85deg", delay: "60ms", color: "#F4F7F2" },
  { dx: "-22px", dy: "-96px", rot: "145deg", delay: "20ms", color: "#B7FF00" },
  { dx: "18px", dy: "-94px", rot: "-90deg", delay: "80ms", color: "#D6FF66" },
  { dx: "56px", dy: "-84px", rot: "130deg", delay: "40ms", color: "#B7FF00" },
  { dx: "92px", dy: "-60px", rot: "-140deg", delay: "100ms", color: "#F4F7F2" },
  { dx: "-74px", dy: "-38px", rot: "70deg", delay: "120ms", color: "#D6FF66" },
  { dx: "74px", dy: "-34px", rot: "-75deg", delay: "90ms", color: "#B7FF00" },
] as const;

const ARCH_RADIUS = 38;
const ARCH_CIRCUMFERENCE = Math.PI * ARCH_RADIUS;

export function SquadWorld({
  members,
  progressPct,
  worldStage,
  milestoneUnlocked,
  everyoneContributed,
  celebrating,
  cheerPulse,
}: SquadWorldProps) {
  const safePct = Math.max(0, Math.min(100, progressPct));
  const arcDashOffset = ARCH_CIRCUMFERENCE * (1 - safePct / 100);
  const pulseCoords = cheerPulse ? PLOT_COORDS[cheerPulse.memberId] : null;

  return (
    <div className="relative w-full rounded-[16px] overflow-hidden border border-white/[0.08] bg-[#070B08]">
      {/* Celebration confetti overlay */}
      {celebrating && (
        <div
          className="pointer-events-none absolute inset-0 z-20"
          aria-hidden="true"
        >
          {CONFETTI_BURST.map((particle, idx) => (
            <span
              key={idx}
              className="absolute left-1/2 top-[48%] w-2 h-2 rounded-[2px] animate-reploop-confetti"
              style={
                {
                  backgroundColor: particle.color,
                  animationDelay: particle.delay,
                  "--dx": particle.dx,
                  "--dy": particle.dy,
                  "--rot": particle.rot,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Floating cheer emoji pulse in the world */}
      {cheerPulse && pulseCoords && (
        <span
          key={cheerPulse.id}
          aria-hidden="true"
          className="pointer-events-none absolute z-20 text-[20px] animate-reploop-cheer"
          style={{
            left: `${(pulseCoords.x / 380) * 100}%`,
            top: `${((pulseCoords.y - 38) / 206) * 100}%`,
          }}
        >
          {cheerPulse.emoji}
        </span>
      )}

      <svg
        viewBox="0 0 380 206"
        className="w-full h-auto block"
        role="img"
        aria-label={`Squad world at stage ${worldStage} of 4, ${safePct}% toward the 90 minute mission`}
      >
        <defs>
          <linearGradient id="squad-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={milestoneUnlocked ? "#0A140C" : "#070A08"} />
            <stop offset="65%" stopColor={milestoneUnlocked ? "#112415" : "#0D160F"} />
            <stop offset="100%" stopColor="#132216" />
          </linearGradient>

          <radialGradient id="squad-aurora" cx="50%" cy="48%" r="48%">
            <stop
              offset="0%"
              stopColor="#B7FF00"
              stopOpacity={milestoneUnlocked ? 0.34 : 0.14}
            />
            <stop
              offset="55%"
              stopColor="#5E8F1A"
              stopOpacity={milestoneUnlocked ? 0.12 : 0.04}
            />
            <stop offset="100%" stopColor="#070B08" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="hill-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#16271A" />
            <stop offset="100%" stopColor="#0E1810" />
          </linearGradient>

          <linearGradient id="hill-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={milestoneUnlocked ? "#1D3521" : "#17271A"} />
            <stop offset="100%" stopColor="#0D140E" />
          </linearGradient>

          <radialGradient id="canopy-lime" cx="40%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#D6FF66" />
            <stop offset="55%" stopColor="#B7FF00" />
            <stop offset="100%" stopColor="#4F7A14" />
          </radialGradient>

          <radialGradient id="canopy-sage" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#7DC96E" />
            <stop offset="100%" stopColor="#2A5831" />
          </radialGradient>
        </defs>

        {/* Sky & Aurora */}
        <rect width="380" height="206" fill="url(#squad-sky)" />
        <ellipse
          cx="190"
          cy="102"
          rx="145"
          ry="84"
          fill="url(#squad-aurora)"
          className={milestoneUnlocked ? "animate-reploop-glow" : ""}
        />

        {/* Twinkling stars */}
        {STARS.map((star, idx) => (
          <circle
            key={idx}
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            fill={milestoneUnlocked ? "#DFFF88" : "#C9D8C8"}
            opacity={milestoneUnlocked ? 0.85 : 0.45}
          />
        ))}

        {/* Radiant sun beams when milestone unlocked */}
        {milestoneUnlocked && (
          <g opacity="0.22" stroke="#B7FF00" strokeWidth="1.4" strokeLinecap="round">
            <line x1="190" y1="44" x2="190" y2="22" />
            <line x1="158" y1="54" x2="145" y2="36" />
            <line x1="222" y1="54" x2="235" y2="36" />
            <line x1="138" y1="78" x2="120" y2="68" />
            <line x1="242" y1="78" x2="260" y2="68" />
          </g>
        )}

        {/* Distant rolling hill */}
        <path
          d="M0 144 Q95 104 190 120 Q285 104 380 144 L380 206 L0 206 Z"
          fill="url(#hill-back)"
        />

        {/* Central mission archway / progress ring */}
        <g transform="translate(190 116)">
          {/* Stone ring base */}
          <path
            d={`M ${-ARCH_RADIUS} 0 A ${ARCH_RADIUS} ${ARCH_RADIUS} 0 0 1 ${ARCH_RADIUS} 0`}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Progress lime arc */}
          <path
            d={`M ${-ARCH_RADIUS} 0 A ${ARCH_RADIUS} ${ARCH_RADIUS} 0 0 1 ${ARCH_RADIUS} 0`}
            fill="none"
            stroke="#B7FF00"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={ARCH_CIRCUMFERENCE}
            strokeDashoffset={arcDashOffset}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
          {/* Inner beacon */}
          <circle
            cx="0"
            cy="-16"
            r={milestoneUnlocked ? 12 : 7}
            fill={milestoneUnlocked ? "#B7FF00" : "rgba(183,255,0,0.25)"}
            className={milestoneUnlocked ? "animate-reploop-glow" : ""}
          />
          {milestoneUnlocked && (
            <circle cx="0" cy="-16" r="5" fill="#F4F7F2" opacity="0.95" />
          )}
        </g>

        {/* Foreground sanctuary hill */}
        <path
          d="M0 156 Q95 124 190 126 Q285 124 380 156 L380 206 L0 206 Z"
          fill="url(#hill-front)"
        />
        <path
          d="M0 156 Q95 124 190 126 Q285 124 380 156"
          fill="none"
          stroke={milestoneUnlocked ? "rgba(183,255,0,0.42)" : "rgba(255,255,255,0.08)"}
          strokeWidth="1.2"
        />

        {/* Shared stepping-stone path linking all 4 members */}
        <path
          d="M64 152 Q125 138 190 132 Q255 138 316 152"
          fill="none"
          stroke={everyoneContributed ? "#B7FF00" : "rgba(255,255,255,0.16)"}
          strokeWidth={everyoneContributed ? "2" : "1.5"}
          strokeDasharray={everyoneContributed ? "none" : "4 5"}
          opacity={everyoneContributed ? 0.75 : 0.65}
        />

        {/* Member trees / plots */}
        {members.map((member) => {
          const pos = PLOT_COORDS[member.id];
          const isRiya = Boolean(member.isSelf);
          const hasGrown = member.contributed;
          const treeHeight = member.weeklyMinutes >= 28 ? 34 : 26;

          return (
            <g key={member.id}>
              {/* Ground shadow / plot pad */}
              <ellipse
                cx={pos.x}
                cy={pos.y + 3}
                rx={hasGrown ? 20 : 16}
                ry={5}
                fill={
                  hasGrown
                    ? isRiya
                      ? "rgba(183,255,0,0.28)"
                      : "rgba(0,0,0,0.38)"
                    : "rgba(183,255,0,0.08)"
                }
              />

              {hasGrown ? (
                <g
                  className={isRiya ? "animate-reploop-bloom" : ""}
                >
                  {/* Trunk */}
                  <rect
                    x={pos.x - 2.6}
                    y={pos.y - treeHeight + 12}
                    width="5.2"
                    height={treeHeight - 10}
                    rx="2.6"
                    fill={isRiya ? "#658F22" : "#38523A"}
                  />

                  {/* Layered botanical canopy */}
                  <circle
                    cx={pos.x}
                    cy={pos.y - treeHeight + 6}
                    r={isRiya ? 18 : 16}
                    fill={isRiya ? "url(#canopy-lime)" : "url(#canopy-sage)"}
                  />
                  <circle
                    cx={pos.x - 10}
                    cy={pos.y - treeHeight + 13}
                    r={isRiya ? 11 : 10}
                    fill={isRiya ? "#9FE000" : "#3B6E3F"}
                  />
                  <circle
                    cx={pos.x + 10}
                    cy={pos.y - treeHeight + 13}
                    r={isRiya ? 11 : 10}
                    fill={isRiya ? "#C8FF3E" : "#4E8B4D"}
                  />

                  {/* Glow berry highlights */}
                  <circle
                    cx={pos.x - 4}
                    cy={pos.y - treeHeight + 1}
                    r="2.2"
                    fill={isRiya ? "#FFFFFF" : "#B7FF00"}
                    opacity="0.9"
                  />
                  <circle
                    cx={pos.x + 6}
                    cy={pos.y - treeHeight + 7}
                    r="1.8"
                    fill="#F4F7F2"
                    opacity="0.7"
                  />
                </g>
              ) : (
                /* Dormant seed plot waiting for Riya's first workout */
                <g>
                  <ellipse
                    cx={pos.x}
                    cy={pos.y + 1}
                    rx="14"
                    ry="5.5"
                    fill="rgba(183,255,0,0.06)"
                    stroke="#B7FF00"
                    strokeOpacity="0.55"
                    strokeWidth="1.4"
                    strokeDasharray="3 3"
                  />
                  {/* Tiny sprout */}
                  <path
                    d={`M ${pos.x} ${pos.y} L ${pos.x} ${pos.y - 9}`}
                    stroke="#B7FF00"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={pos.x}
                    cy={pos.y - 11}
                    r="3.2"
                    fill="#B7FF00"
                    className="animate-reploop-glow"
                  />
                </g>
              )}

              {/* Member name label */}
              <text
                x={pos.x}
                y={pos.labelY}
                textAnchor="middle"
                fill={hasGrown ? "#F4F7F2" : "#B7FF00"}
                fontSize="10.5"
                fontWeight="700"
                letterSpacing="0.02em"
              >
                {member.name}
              </text>
              <text
                x={pos.x}
                y={pos.labelY + 12}
                textAnchor="middle"
                fill={hasGrown ? "#A4AEA5" : "rgba(183,255,0,0.75)"}
                fontSize="9.5"
                fontWeight="600"
              >
                {member.weeklyMinutes}m
              </text>
            </g>
          );
        })}

        {/* Floating fireflies once Stage 3+ */}
        {worldStage >= 3 && (
          <g className="animate-reploop-float">
            <circle cx="102" cy="94" r="1.8" fill="#B7FF00" opacity="0.8" />
            <circle cx="276" cy="88" r="1.6" fill="#D6FF66" opacity="0.75" />
            {milestoneUnlocked && (
              <>
                <circle cx="164" cy="70" r="2" fill="#B7FF00" opacity="0.9" />
                <circle cx="218" cy="64" r="1.8" fill="#F4F7F2" opacity="0.85" />
                <circle cx="302" cy="108" r="1.7" fill="#B7FF00" opacity="0.85" />
              </>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
