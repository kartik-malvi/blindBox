"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

export function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <Button className="w-full text-xs" disabled={pending} type="submit" variant="secondary">
      {pending ? "Saving..." : label}
    </Button>
  );
}
