import { BookNowButton } from "@/components/atoms/BookNowButton";

export function Synopsis() {
  return (
    <section className="bg-muted px-[6%] py-16 text-center md:px-[10%]">
      <p className="mx-auto max-w-[800px] font-sans text-[1.2rem] font-normal text-[#555]">
        I’m Riley, a photographer and videographer based in Houston. I graduated
        from{" "}
        <strong className="font-semibold">Lone Star College Kingwood</strong>{" "}
        with my associate’s in Visual Communication and Film and Video, and I
        mostly shoot events and commercial work.
      </p>
      <p className="mx-auto mt-4 max-w-[800px] font-sans text-[1.2rem] font-normal text-[#555]">
        I also shoot photos for events, celebrations and on-location portraits.
      </p>
      <div className="mt-8">
        <BookNowButton />
      </div>
    </section>
  );
}
