"use client";
import { State } from "@/components/shared/preview";
export default function PageError({ reset }) {
  return <State kind="error" action={reset} />;
}
