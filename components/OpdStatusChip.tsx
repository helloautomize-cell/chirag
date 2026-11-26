"use client";

import { useEffect, useState } from "react";
import { mainOpdStatus } from "@/lib/hours";
import Confirm from "./Confirm";

/**
 * Live "Open now" chip for the main Raipur OPD. The server renders the static
 * hours line so crawlers always read real text; hydration swaps in the live
 * status computed in IST. Re-checks every minute.
 */
export default function OpdStatusChip({ className = "" }: { className?: string }) {
  const [status, setStatus] = useState<{ open: boolean; text: string } | null>(null);

  useEffect(() => {
    const tick = () => setStatus(mainOpdStatus());
    tick();
    const t = setInterval(tick, 60000);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      className={`hopen${status && !status.open ? " closed" : ""}${className ? ` ${className}` : ""}`}
    >
      <span className="pip"></span>
      <span>
        {status ? status.text : "OPD Raipur · Mon to Sat, 11 am to 2 pm, 7 pm to 8 pm"}{" "}
        <Confirm>days</Confirm>
      </span>
    </div>
  );
}
