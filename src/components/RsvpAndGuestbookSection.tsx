import React from "react";
import { SaveTheDateCard } from "./SaveTheDateSection";
import { GuestbookCard } from "./GuestbookSection";

export const RsvpAndGuestbookSection: React.FC = () => {
  return (
    <section id="rsvp-guestbook" className="py-12 px-4 bg-[#F5EFEB]">
      <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        <SaveTheDateCard />
        <GuestbookCard />
      </div>
    </section>
  );
};
