import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { useSession } from "@/lib/auth";
import { getJourney } from "@/lib/journey.functions";
import { localToday } from "@/lib/journey";

export function useJourney() {
  const session = useSession();
  return useQuery({
    queryKey: ["journey", session?.user.id ?? null],
    queryFn: getJourney,
    enabled: !!session,
  });
}

/** Data local de hoje. */
export function useToday(): string | null {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(localToday()), []);
  return today;
}
