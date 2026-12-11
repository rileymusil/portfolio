import { render, screen } from "@testing-library/react";
import { BookNowButton } from "@/components/atoms/BookNowButton";

test("points to the site's booking page", () => {
  render(<BookNowButton />);

  const link = screen.getByRole("link", { name: /book now/i });
  expect(link).toHaveAttribute("href", "/book");
});
