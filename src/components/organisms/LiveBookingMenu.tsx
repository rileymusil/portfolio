"use client";

import { useEffect, useState } from "react";
import {
  BookingMenu,
  BookingMenuFallback,
} from "@/components/organisms/BookingMenu";
import {
  fetchBookingMenu,
  type BookingMenu as BookingMenuData,
} from "@/lib/booking-services";

type State =
  | { status: "loading" }
  | { status: "ready"; menu: BookingMenuData }
  | { status: "failed" };

interface LiveBookingMenuProps {
  /** The booking-services endpoint. Unset means the relay is not deployed. */
  endpoint?: string;
}

export function LiveBookingMenu({
  endpoint = process.env.NEXT_PUBLIC_BOOKING_SERVICES_API,
}: LiveBookingMenuProps) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    if (!endpoint) return;
    let cancelled = false;

    fetchBookingMenu(endpoint)
      .then((menu) => {
        if (!cancelled) setState({ status: "ready", menu });
      })
      .catch((caught: unknown) => {
        const message =
          caught instanceof Error ? caught.message : "Unknown error";
        console.error(`Failed to load booking services: ${message}`);
        if (!cancelled) setState({ status: "failed" });
      });

    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  /* Without an endpoint there is nothing to wait for: send people straight to
     Square rather than showing a spinner that never resolves. */
  if (!endpoint) {
    return <BookingMenuFallback />;
  }

  if (state.status === "loading") {
    return (
      <p role="status" className="py-12 text-center font-sans text-[#888]">
        Loading services…
      </p>
    );
  }

  if (state.status === "failed") {
    return <BookingMenuFallback message="Couldn't load services right now." />;
  }

  if (state.menu.categories.length === 0) {
    return <BookingMenuFallback />;
  }

  return <BookingMenu menu={state.menu} />;
}
