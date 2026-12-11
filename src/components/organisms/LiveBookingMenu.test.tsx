import { render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { LiveBookingMenu } from "./LiveBookingMenu";
import { buildBookingMenu } from "@/lib/booking-services";
import {
  catalogObjects,
  relatedObjects,
} from "@/lib/booking-services.fixtures";
import { site } from "@/lib/site";

const ENDPOINT = "https://relay.example/api/booking-services";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("shows live services with options and a link to book each one", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json(buildBookingMenu(catalogObjects, relatedObjects)),
    ),
  );

  render(<LiveBookingMenu endpoint={ENDPOINT} />);

  expect(screen.getByRole("status")).toHaveTextContent(/loading services/i);

  expect(
    await screen.findByRole("heading", { name: "Photography" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Consults" })).toBeInTheDocument();

  const options = screen.getByRole("list", {
    name: /senior\/grad session options/i,
  });
  expect(within(options).getByText("Mini")).toBeInTheDocument();
  expect(within(options).getByText("$75")).toBeInTheDocument();

  const book = screen.getByRole("link", {
    name: /pick a time for senior\/grad session/i,
  });
  expect(book).toHaveAttribute("href", site.squareBookingUrl);

  // Square's bold text arrives as text, never as injected markup.
  expect(screen.getByText("Greater Houston area").tagName).toBe("STRONG");
});

test("falls back to Square's booking page if the endpoint fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("", { status: 502 })),
  );

  render(<LiveBookingMenu endpoint={ENDPOINT} />);

  expect(await screen.findByRole("alert")).toHaveTextContent(
    /couldn't load services/i,
  );
  expect(screen.getByRole("link", { name: /open booking/i })).toHaveAttribute(
    "href",
    site.squareBookingUrl,
  );
});

test("links straight to Square when no endpoint is configured", () => {
  const fetchSpy = vi.fn();
  vi.stubGlobal("fetch", fetchSpy);

  render(<LiveBookingMenu endpoint="" />);

  expect(screen.getByRole("link", { name: /open booking/i })).toHaveAttribute(
    "href",
    site.squareBookingUrl,
  );
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  expect(fetchSpy).not.toHaveBeenCalled();
});
