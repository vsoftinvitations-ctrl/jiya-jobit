import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { CalendarPlus, Check, ChevronDown, Download, ExternalLink, Heart, X } from "lucide-react";
import { weddingData } from "../data/weddingData";

interface RsvpEntry {
  name: string;
  attending: "yes" | "no";
  guests: number;
  note: string;
  submittedAt: string;
}

const RSVP_STORAGE_KEY = "jiya-jobit-rsvp-v1";
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function formatIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function buildCalendarDetails() {
  const start = new Date(weddingData.wedding.rawDate);
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000); // 3-hour ceremony window
  const title = `${weddingData.couple.groom} & ${weddingData.couple.bride} — Wedding Ceremony`;
  const location = `${weddingData.wedding.venue}, ${weddingData.wedding.location}`;
  const description = `Join us to celebrate the wedding of ${weddingData.couple.bride} and ${weddingData.couple.groom} on ${weddingData.wedding.date} at ${weddingData.wedding.time}.\nLocation: ${weddingData.wedding.mapsUrl}`;

  const googleParams = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${formatIcsUtc(start)}/${formatIcsUtc(end)}`,
    details: description,
    location,
  });

  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Jiya & Jobit Wedding//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:jiya-jobit-wedding-${start.getTime()}@wedding`,
    `DTSTAMP:${formatIcsUtc(new Date())}`,
    `DTSTART:${formatIcsUtc(start)}`,
    `DTEND:${formatIcsUtc(end)}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `URL:${weddingData.wedding.mapsUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return {
    googleUrl: `https://calendar.google.com/calendar/render?${googleParams.toString()}`,
    icsContent: icsLines.join("\r\n"),
  };
}

export const SaveTheDateCard: React.FC = () => {
  const headingId = useId();
  const dialogTitleId = useId();
  const nameId = useId();
  const nameErrorId = useId();
  const guestsId = useId();
  const noteId = useId();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [calendarMenuOpen, setCalendarMenuOpen] = useState(false);
  const [rsvp, setRsvp] = useState<RsvpEntry | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const saved = window.localStorage.getItem(RSVP_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as RsvpEntry) : null;
    } catch {
      return null;
    }
  });

  const [name, setName] = useState(rsvp?.name ?? "");
  const [attending, setAttending] = useState<"yes" | "no">(rsvp?.attending ?? "yes");
  const [guests, setGuests] = useState<number>(rsvp?.guests ?? 1);
  const [note, setNote] = useState(rsvp?.note ?? "");
  const [nameError, setNameError] = useState("");
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState("");

  const calendarMeta = useMemo(() => {
    const datePart = weddingData.wedding.rawDate.split("T")[0];
    const [yearStr, monthStr, dayStr] = datePart.split("-");
    const year = Number(yearStr);
    const monthIndex = Number(monthStr) - 1;
    const weddingDay = Number(dayStr);

    const firstWeekday = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const monthLabel = new Date(year, monthIndex, 1).toLocaleString("en-US", {
      month: "long",
      year: "numeric",
    });

    const cells: Array<number | null> = [
      ...Array.from({ length: firstWeekday }, () => null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];

    return { monthLabel, weddingDay, cells };
  }, []);

  const { googleUrl, icsContent } = useMemo(() => buildCalendarDetails(), []);

  // Light-dismiss fallback for browsers without native dialog closedby="any" (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const openModal = () => {
    setNameError("");
    setJustSubmitted(false);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeModal = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.returnValue = "";
      dialog.close();
    }
  };

  const handleDownloadIcs = () => {
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "jobit-jiya-wedding.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setCalendarMenuOpen(false);
  };

  const validateName = (value: string) => {
    if (!value.trim()) {
      setNameError("Please enter your full name.");
      return false;
    }
    setNameError("");
    return true;
  };

  const handleRsvpSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateName(name)) {
      nameInputRef.current?.focus();
      return;
    }

    const entry: RsvpEntry = {
      name: name.trim(),
      attending,
      guests: attending === "yes" ? Math.max(1, guests) : 0,
      note: note.trim(),
      submittedAt: new Date().toISOString(),
    };

    try {
      window.localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(entry));
    } catch {
      // Ignore storage quota errors
    }

    setRsvp(entry);
    setJustSubmitted(true);

    const statusLine =
      entry.attending === "yes"
        ? `Joyfully Joining (${entry.guests} ${entry.guests === 1 ? "Guest" : "Guests"})`
        : "Unable to Join";
    const lines = [
      `*Wedding RSVP for ${weddingData.couple.brideShort} & ${weddingData.couple.groomShort}* \u{1F90D}`,
      "",
      `*Name:* ${entry.name}`,
      `*Presence:* ${statusLine}`,
    ];
    if (entry.note) {
      lines.push("", `\u{1F48C} *Notes:* ${entry.note}`);
    }

    const whatsappUrl = `https://api.whatsapp.com/send?phone=${weddingData.whatsappNumber}&text=${encodeURIComponent(lines.join("\n"))}`;
    setLastWhatsappUrl(whatsappUrl);

    const opened = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    if (!opened) {
      window.location.assign(whatsappUrl);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      aria-labelledby={headingId}
      className="paper-card rounded-2xl border border-[#C5A059]/40 p-5 sm:p-6 shadow-xl relative overflow-hidden flex flex-col justify-between text-center h-full"
    >
      <div className="absolute inset-2 border border-[#C5A059]/25 rounded-xl pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full justify-between">
        <div>
          <div className="mb-4">
            <p className="text-[10px] tracking-[0.28em] text-[#C5A059] font-medium uppercase mb-1">
              Save The Date
            </p>
            <h2
              id={headingId}
              className="font-serif text-xl sm:text-2xl text-[#3A2E2B] font-semibold tracking-wide uppercase"
            >
              MARK YOUR CALENDAR
            </h2>
            <div className="w-10 h-[1px] bg-[#C5A059] mx-auto mt-2" />
          </div>

          <p className="font-serif text-base sm:text-lg font-semibold tracking-[0.18em] text-[#3A2E2B] uppercase mb-2.5">
            {calendarMeta.monthLabel}
          </p>

          {/* Month Grid */}
          <div className="bg-[#FAF7F2]/80 border border-[#C5A059]/30 rounded-xl p-3 sm:p-3.5 mb-4">
            <div className="grid grid-cols-7 gap-1 mb-2">
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  className="text-[10px] sm:text-[11px] font-semibold tracking-wider text-[#C5A059] uppercase"
                >
                  {day}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1 gap-x-1 items-center justify-items-center">
              {calendarMeta.cells.map((dayNumber, idx) => {
                if (dayNumber === null) {
                  return <span key={`empty-${idx}`} aria-hidden="true" className="h-7 w-7" />;
                }

                const isWeddingDay = dayNumber === calendarMeta.weddingDay;

                if (isWeddingDay) {
                  return (
                    <div
                      key={dayNumber}
                      aria-label={`${weddingData.wedding.date} — Wedding Day`}
                      className="relative flex items-center justify-center h-7 w-7 sm:h-8 sm:w-8"
                    >
                      <Heart
                        aria-hidden="true"
                        className="w-7 h-7 sm:w-8 sm:h-8 text-[#3A2E2B] fill-[#3A2E2B] drop-shadow-sm"
                      />
                      <span className="absolute inset-0 flex items-center justify-center text-[11px] sm:text-xs font-bold text-[#FAF7F2] pb-0.5">
                        {dayNumber}
                      </span>
                    </div>
                  );
                }

                return (
                  <span
                    key={dayNumber}
                    className="flex items-center justify-center h-7 w-7 text-xs sm:text-sm font-serif text-[#3A2E2B]/85"
                  >
                    {dayNumber}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          {/* Add to Calendar Toggle & Options */}
          <div className="mb-3.5">
            <button
              type="button"
              aria-expanded={calendarMenuOpen}
              onClick={() => setCalendarMenuOpen((open) => !open)}
              className="inline-flex items-center gap-1.5 font-serif text-sm sm:text-base text-[#3A2E2B] underline underline-offset-4 decoration-[#C5A059] hover:text-[#C5A059] transition-colors cursor-pointer py-1 px-2"
            >
              <CalendarPlus className="w-4 h-4 text-[#C5A059]" />
              <span>Add to Calendar</span>
              <ChevronDown
                className={`w-4 h-4 text-[#C5A059] transition-transform duration-200 ${
                  calendarMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {calendarMenuOpen && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={googleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setCalendarMenuOpen(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FAF7F2] border border-[#C5A059]/60 text-xs font-medium tracking-wider uppercase text-[#3A2E2B] hover:bg-[#C5A059] hover:text-white transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Google Calendar</span>
                </a>
                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FAF7F2] border border-[#C5A059]/60 text-xs font-medium tracking-wider uppercase text-[#3A2E2B] hover:bg-[#C5A059] hover:text-white transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Apple / Outlook (.ics)</span>
                </button>
              </div>
            )}
          </div>

          {/* Confirm Presence Button */}
          <button
            type="button"
            onClick={openModal}
            className="w-full max-w-[240px] mx-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#3A2E2B] text-[#FAF7F2] border border-[#C5A059]/50 font-medium text-xs tracking-[0.18em] uppercase shadow-md hover:bg-[#C5A059] hover:text-white active:scale-[0.99] transition-all duration-300 cursor-pointer min-h-[44px]"
          >
            {rsvp ? "Update Presence" : "Confirm Presence"}
          </button>

          {rsvp && (
            <p
              role="status"
              className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm text-[#5C534E] font-serif italic"
            >
              <Check className="w-4 h-4 text-[#C5A059] shrink-0" />
              <span>
                {rsvp.attending === "yes"
                  ? `Confirmed for ${rsvp.name} (${rsvp.guests} ${rsvp.guests === 1 ? "guest" : "guests"})`
                  : `Response recorded for ${rsvp.name}`}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Native Accessible Modal Dialog for Confirm Presence */}
      <dialog
        ref={dialogRef}
        aria-labelledby={dialogTitleId}
        {...({ closedby: "any" } as Record<string, string>)}
        onClose={() => {
          if (dialogRef.current) dialogRef.current.returnValue = "";
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-[#FDFBF7] text-[#3A2E2B] border border-[#C5A059]/50 p-6 sm:p-8 shadow-2xl text-left"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-[11px] tracking-[0.25em] text-[#C5A059] font-medium uppercase mb-1">
              {weddingData.wedding.date}
            </p>
            <h1
              id={dialogTitleId}
              className="font-serif text-2xl sm:text-3xl font-semibold text-[#3A2E2B]"
            >
              Confirm Presence
            </h1>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close presence dialog"
            className="p-2 rounded-full text-[#5C534E] hover:text-[#3A2E2B] hover:bg-[#FAF7F2] transition-colors cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {justSubmitted && rsvp ? (
          <div role="status" className="py-4 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#FAF7F2] border border-[#C5A059] mx-auto flex items-center justify-center">
              <Check className="w-6 h-6 text-[#C5A059]" />
            </div>
            <p className="font-serif text-xl text-[#3A2E2B]">
              Thank you, {rsvp.name}!
            </p>
            <p className="text-sm text-[#5C534E]">
              {rsvp.attending === "yes"
                ? `We look forward to celebrating with you (${rsvp.guests} ${rsvp.guests === 1 ? "guest" : "guests"}).`
                : "Thank you for letting us know. You will be in our thoughts and prayers."}
            </p>
            {lastWhatsappUrl && (
              <a
                href={lastWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3A2E2B] underline underline-offset-4 decoration-[#C5A059] hover:text-[#C5A059] transition-colors"
              >
                <span>Open WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#C5A059]" />
              </a>
            )}
            <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                type="button"
                onClick={closeModal}
                className="px-6 py-3 rounded-full bg-[#3A2E2B] text-[#FAF7F2] text-xs tracking-widest uppercase font-medium hover:bg-[#C5A059] transition-colors cursor-pointer min-h-[48px]"
              >
                Done
              </button>
              <button
                type="button"
                onClick={() => setJustSubmitted(false)}
                className="px-6 py-3 rounded-full bg-[#FAF7F2] border border-[#C5A059]/60 text-[#3A2E2B] text-xs tracking-widest uppercase font-medium hover:bg-[#C5A059]/10 transition-colors cursor-pointer min-h-[48px]"
              >
                Edit Response
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRsvpSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor={nameId}
                className="block text-xs font-semibold tracking-wider uppercase text-[#3A2E2B] mb-1.5"
              >
                Full Name <span aria-hidden="true" className="text-[#C5A059]">*</span>
              </label>
              <input
                ref={nameInputRef}
                id={nameId}
                name="guestName"
                type="text"
                required
                autoFocus
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError("");
                }}
                onBlur={(e) => {
                  if (e.target.value !== "") validateName(e.target.value);
                }}
                aria-invalid={nameError ? "true" : "false"}
                aria-describedby={nameError ? nameErrorId : undefined}
                placeholder="Enter your full name"
                className={`wedding-input w-full rounded-lg border px-3.5 py-2.5 text-base bg-white text-[#3A2E2B] placeholder:text-[#5C534E]/60 min-h-[48px] ${
                  nameError ? "user-invalid-fallback border-[#b42318]" : "border-[#C5A059]/50"
                }`}
              />
              {nameError && (
                <p id={nameErrorId} className="mt-1 text-xs text-[#b42318]">
                  {nameError}
                </p>
              )}
            </div>

            <fieldset className="space-y-2">
              <legend className="text-xs font-semibold tracking-wider uppercase text-[#3A2E2B] mb-1">
                Will you be joining us?
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-[#C5A059]/40 bg-white cursor-pointer min-h-[48px]">
                  <input
                    type="radio"
                    name="attending"
                    value="yes"
                    checked={attending === "yes"}
                    onChange={() => setAttending("yes")}
                    className="accent-[#3A2E2B] w-4 h-4"
                  />
                  <span className="text-sm text-[#3A2E2B]">Joyfully Joining</span>
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-[#C5A059]/40 bg-white cursor-pointer min-h-[48px]">
                  <input
                    type="radio"
                    name="attending"
                    value="no"
                    checked={attending === "no"}
                    onChange={() => setAttending("no")}
                    className="accent-[#3A2E2B] w-4 h-4"
                  />
                  <span className="text-sm text-[#3A2E2B]">Unable to Join</span>
                </label>
              </div>
            </fieldset>

            {attending === "yes" && (
              <div>
                <label
                  htmlFor={guestsId}
                  className="block text-xs font-semibold tracking-wider uppercase text-[#3A2E2B] mb-1.5"
                >
                  Number of Guests
                </label>
                <select
                  id={guestsId}
                  name="guests"
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="wedding-input w-full rounded-lg border border-[#C5A059]/50 px-3.5 py-2.5 text-base bg-white text-[#3A2E2B] min-h-[48px]"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((count) => (
                    <option key={count} value={count}>
                      {count} {count === 1 ? "Guest" : "Guests"}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor={noteId}
                className="block text-xs font-semibold tracking-wider uppercase text-[#3A2E2B] mb-1.5"
              >
                Notes
              </label>
              <input
                id={noteId}
                name="note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a note or message for the couple"
                className="wedding-input w-full rounded-lg border border-[#C5A059]/50 px-3.5 py-2.5 text-base bg-white text-[#3A2E2B] placeholder:text-[#5C534E]/60 min-h-[48px]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="px-5 py-3 rounded-full border border-[#C5A059]/50 text-xs tracking-widest uppercase font-medium text-[#3A2E2B] hover:bg-[#FAF7F2] transition-colors cursor-pointer min-h-[48px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-7 py-3 rounded-full bg-[#3A2E2B] text-[#FAF7F2] text-xs tracking-widest uppercase font-medium hover:bg-[#C5A059] transition-colors cursor-pointer min-h-[48px]"
              >
                Send
              </button>
            </div>
          </form>
        )}
      </dialog>
    </motion.div>
  );
};
