import React from "react";
import { notFound } from "next/navigation";
import { WorkoutPlayer } from "@/components/WorkoutPlayer";
import { ALL_WORKOUTS, getWorkoutById } from "@/lib/workouts";

export function generateStaticParams() {
  return ALL_WORKOUTS.map((workout) => ({ id: workout.id }));
}

interface WorkoutPageProps {
  params: Promise<{ id: string }>;
}

export default async function WorkoutPage({ params }: WorkoutPageProps) {
  const { id } = await params;
  const workout = getWorkoutById(id);

  if (!workout) {
    notFound();
  }

  return <WorkoutPlayer workout={workout} />;
}
