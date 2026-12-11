import { handleBookingServicesRequest } from "../src/lib/booking-services-endpoint";

/* Vercel Edge Function. Deployed at /api/booking-services; set
   SQUARE_ACCESS_TOKEN in the Vercel project and point
   NEXT_PUBLIC_BOOKING_SERVICES_API at the deployed URL. */
export const config = { runtime: "edge" };

export default function handler(request: Request): Promise<Response> {
  return handleBookingServicesRequest(request, {
    SQUARE_ACCESS_TOKEN: process.env.SQUARE_ACCESS_TOKEN,
    SQUARE_ENVIRONMENT: process.env.SQUARE_ENVIRONMENT,
  });
}
