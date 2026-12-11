import {
  handleBookingServicesRequest,
  type BookingServicesEnv,
} from "../src/lib/booking-services-endpoint";

/* Cloudflare Worker, for hosting this without moving the site to Vercel:
   `npx wrangler deploy workers/booking-services.ts --name booking-services`,
   then `npx wrangler secret put SQUARE_ACCESS_TOKEN --name booking-services`.
   Point NEXT_PUBLIC_BOOKING_SERVICES_API at the resulting workers.dev URL. */
export default {
  fetch(request: Request, env: BookingServicesEnv): Promise<Response> {
    return handleBookingServicesRequest(request, env);
  },
};
