"use client";

import { useMemo, useState } from "react";
import { DEFAULT_COUNTRY, HOUSE_RULES, HOUSE_RULES_ACCEPTANCE, AGE_GROUPS, COUPLE_INSTRUCTION, GENDERS, NATIONALITIES, PURPOSES } from "@/lib/check-in/options";
import { submitCheckIn, type CheckInPayload } from "@/lib/check-in/payload";
import {
  DateField,
  FieldError,
  FieldLabel,
  ImageField,
  PhoneField,
  SelectField,
  SignaturePad,
  TextInput,
  countryByIso,
  type ImageValue,
} from "./controls";

type Draft = {
  firstName: string;
  lastName: string;
  gender: string;
  purpose: string;
  ageGroup: string;
  nationality: string;
  arrivalDate: string;
  departureDate: string;
  contactIso: string;
  contactNumber: string;
  whatsappSame: boolean;
  whatsappIso: string;
  whatsappNumber: string;
  aadhaarFront: ImageValue[];
  aadhaarBack: ImageValue[];
  livePhoto: ImageValue[];
  houseRules: boolean;
  signature: string;
  pics: ImageValue[][];
};

const emptyDraft = (): Draft => ({
  firstName: "",
  lastName: "",
  gender: "",
  purpose: "",
  ageGroup: "",
  nationality: "",
  arrivalDate: "",
  departureDate: "",
  contactIso: DEFAULT_COUNTRY.iso,
  contactNumber: "",
  whatsappSame: false,
  whatsappIso: DEFAULT_COUNTRY.iso,
  whatsappNumber: "",
  aadhaarFront: [],
  aadhaarBack: [],
  livePhoto: [],
  houseRules: false,
  signature: "",
  pics: [[], [], []],
});

export function CheckInPortal() {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [page, setPage] = useState<1 | 2>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const whatsapp = useMemo(() => {
    if (!draft.whatsappSame) return { iso: draft.whatsappIso, number: draft.whatsappNumber };
    return { iso: draft.contactIso, number: draft.contactNumber };
  }, [draft]);

  function patch(partial: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...partial }));
  }

  function validatePageOne() {
    const next: Record<string, string> = {};
    if (!draft.firstName.trim()) next.firstName = "Enter your first and middle name.";
    if (!draft.lastName.trim()) next.lastName = "Enter your last name.";
    if (!draft.gender) next.gender = "Select a gender.";
    if (!draft.purpose) next.purpose = "Select a purpose of stay.";
    if (!draft.ageGroup) next.ageGroup = "Select an age group.";
    if (!draft.nationality) next.nationality = "Select a nationality.";
    if (!draft.arrivalDate) next.arrivalDate = "Choose an arrival date.";
    if (!draft.departureDate) next.departureDate = "Choose a departure date.";
    if (draft.arrivalDate && draft.departureDate && draft.departureDate < draft.arrivalDate) {
      next.departureDate = "Departure cannot be before arrival.";
    }
    if (draft.contactNumber.replace(/\D/g, "").length < 6) next.contactNumber = "Enter a contact number.";
    if (whatsapp.number.replace(/\D/g, "").length < 6) next.whatsappNumber = "Enter a WhatsApp number.";
    if (!draft.aadhaarFront.length) next.aadhaarFront = "Add the front of the Aadhaar card.";
    if (!draft.aadhaarBack.length) next.aadhaarBack = "Add the back of the Aadhaar card.";
    if (!draft.livePhoto.length) next.livePhoto = "Capture a live photo.";
    if (!draft.houseRules) next.houseRules = "Accept the house rules to continue.";
    if (!draft.signature) next.signature = "Add your signature.";
    return next;
  }

  function validatePageTwo() {
    const next: Record<string, string> = {};
    draft.pics.forEach((pic, index) => {
      if (!pic.length) next[`pic${index + 1}`] = `Add pic ${index + 1}.`;
    });
    return next;
  }

  async function finish() {
    const contact = countryByIso(draft.contactIso);
    const wa = countryByIso(whatsapp.iso);
    const payload: CheckInPayload = {
      firstName: draft.firstName.trim(),
      lastName: draft.lastName.trim(),
      gender: draft.gender,
      purposeOfStay: draft.purpose,
      ageGroup: draft.ageGroup,
      nationality: draft.nationality,
      arrivalDate: draft.arrivalDate,
      departureDate: draft.departureDate,
      contact: { iso: contact.iso, dialCode: contact.dial, number: draft.contactNumber.trim() },
      whatsappSameAsContact: draft.whatsappSame,
      whatsapp: { iso: wa.iso, dialCode: wa.dial, number: whatsapp.number.trim() },
      aadhaarFront: draft.aadhaarFront.map(({ name, dataUrl }) => ({ name, dataUrl })),
      aadhaarBack: draft.aadhaarBack.map(({ name, dataUrl }) => ({ name, dataUrl })),
      livePhoto: { name: draft.livePhoto[0].name, dataUrl: draft.livePhoto[0].dataUrl },
      houseRulesAccepted: true,
      signaturePng: draft.signature,
    };
    if (draft.purpose === "Couple") {
      payload.couplePics = {
        pic1: { name: draft.pics[0][0].name, dataUrl: draft.pics[0][0].dataUrl },
        pic2: { name: draft.pics[1][0].name, dataUrl: draft.pics[1][0].dataUrl },
        pic3: { name: draft.pics[2][0].name, dataUrl: draft.pics[2][0].dataUrl },
      };
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      await submitCheckIn(payload);
      setDone(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Could not save this check-in.");
    } finally {
      setSubmitting(false);
    }
  }

  function onPrimary() {
    const next = validatePageOne();
    setErrors(next);
    if (Object.keys(next).length) return;
    if (draft.purpose === "Couple") {
      setPage(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    void finish();
  }

  function onSubmitCouple() {
    const next = validatePageTwo();
    setErrors(next);
    if (Object.keys(next).length) return;
    void finish();
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F6EFE4] text-[#1C2B33]">
      <Scene />
      <main className="relative mx-auto w-full max-w-[820px] px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-center font-display text-[28px] leading-tight text-[#A8452B] sm:text-[34px]">
          Aarya Stays: Pre Arrival Document Submission
        </h1>

        {done ? (
          <section className="card mt-8 text-center">
            <p className="font-display text-[28px] text-[#A8452B]">Submission received</p>
            <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-[#5E7480]">
              Your pre-arrival details, photos, and signature are saved for Aarya Stays.
            </p>
            <button
              type="button"
              className="mt-6 h-10 rounded-full bg-[#A8452B] px-6 text-[14px] text-white"
              onClick={() => {
                setDraft(emptyDraft());
                setPage(1);
                setDone(false);
                setErrors({});
                setSubmitError("");
              }}
            >
              Start another check-in
            </button>
          </section>
        ) : page === 1 ? (
          <form
            className="mt-8 flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              onPrimary();
            }}
          >
            <section className="card">
              <FieldLabel required>Name</FieldLabel>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <TextInput value={draft.firstName} invalid={Boolean(errors.firstName)} placeholder="First Name and Middle Name" autoComplete="given-name" onChange={(firstName) => patch({ firstName })} />
                  <FieldError message={errors.firstName} />
                </div>
                <div>
                  <TextInput value={draft.lastName} invalid={Boolean(errors.lastName)} placeholder="Last Name" autoComplete="family-name" onChange={(lastName) => patch({ lastName })} />
                  <FieldError message={errors.lastName} />
                </div>
              </div>
            </section>

            <section className="card grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel required>Gender</FieldLabel>
                <SelectField value={draft.gender} options={GENDERS} invalid={Boolean(errors.gender)} onChange={(gender) => patch({ gender })} />
                <FieldError message={errors.gender} />
              </div>
              <div>
                <FieldLabel required>Purpose of Stay</FieldLabel>
                <SelectField value={draft.purpose} options={PURPOSES} invalid={Boolean(errors.purpose)} onChange={(purpose) => patch({ purpose })} />
                <FieldError message={errors.purpose} />
              </div>
              <div>
                <FieldLabel required>Age Group</FieldLabel>
                <SelectField value={draft.ageGroup} options={AGE_GROUPS} invalid={Boolean(errors.ageGroup)} onChange={(ageGroup) => patch({ ageGroup })} />
                <FieldError message={errors.ageGroup} />
              </div>
              <div>
                <FieldLabel required>Nationality</FieldLabel>
                <SelectField value={draft.nationality} options={NATIONALITIES} invalid={Boolean(errors.nationality)} onChange={(nationality) => patch({ nationality })} />
                <FieldError message={errors.nationality} />
              </div>
            </section>

            <section className="card grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel required>Arrival Date</FieldLabel>
                <DateField
                  value={draft.arrivalDate}
                  invalid={Boolean(errors.arrivalDate)}
                  onChange={(arrivalDate) => {
                    const departureDate = draft.departureDate && arrivalDate && draft.departureDate < arrivalDate ? "" : draft.departureDate;
                    patch({ arrivalDate, departureDate });
                  }}
                />
                <FieldError message={errors.arrivalDate} />
              </div>
              <div>
                <FieldLabel required>Departure Date</FieldLabel>
                <DateField value={draft.departureDate} min={draft.arrivalDate || undefined} invalid={Boolean(errors.departureDate)} onChange={(departureDate) => patch({ departureDate })} />
                <FieldError message={errors.departureDate} />
              </div>
            </section>

            <section className="card grid gap-4 md:grid-cols-[1.15fr_0.9fr_1.15fr] md:items-end">
              <div>
                <FieldLabel required>Contact Number</FieldLabel>
                <PhoneField
                  iso={draft.contactIso}
                  number={draft.contactNumber}
                  invalid={Boolean(errors.contactNumber)}
                  onIso={(contactIso) => patch({ contactIso })}
                  onNumber={(contactNumber) => patch({ contactNumber })}
                />
                <FieldError message={errors.contactNumber} />
              </div>
              <div className="pb-1">
                <p className="text-[12px] leading-tight text-[#24566A]">Whatsapp Number = Contact Number</p>
                <label className="mt-2 inline-flex items-center gap-2 text-[13px] text-[#1C2B33]">
                  <input
                    type="checkbox"
                    checked={draft.whatsappSame}
                    onChange={(event) => patch({ whatsappSame: event.target.checked })}
                    className="size-4 accent-[#A8452B]"
                  />
                  Yes
                </label>
              </div>
              <div>
                <FieldLabel required>Whatsapp Number</FieldLabel>
                <PhoneField
                  iso={whatsapp.iso}
                  number={whatsapp.number}
                  disabled={draft.whatsappSame}
                  invalid={Boolean(errors.whatsappNumber)}
                  onIso={(whatsappIso) => patch({ whatsappIso })}
                  onNumber={(whatsappNumber) => patch({ whatsappNumber })}
                />
                <FieldError message={errors.whatsappNumber} />
              </div>
            </section>

            <section className="card">
              <FieldLabel required>Aadhaar (Front Side)</FieldLabel>
              <ImageField images={draft.aadhaarFront} max={5} allowUpload invalid={Boolean(errors.aadhaarFront)} onChange={(aadhaarFront) => patch({ aadhaarFront })} />
              <p className="mt-2 text-[12px] text-[#7A8794]">Upload for yourself and 4 additional dependants</p>
              <FieldError message={errors.aadhaarFront} />
            </section>

            <section className="card">
              <FieldLabel required>Aadhaar (Back Side)</FieldLabel>
              <ImageField images={draft.aadhaarBack} max={5} allowUpload invalid={Boolean(errors.aadhaarBack)} onChange={(aadhaarBack) => patch({ aadhaarBack })} />
              <p className="mt-2 text-[12px] text-[#7A8794]">Upload for yourself and 4 additional dependants</p>
              <FieldError message={errors.aadhaarBack} />
            </section>

            <section className="card">
              <FieldLabel required>Live Photo</FieldLabel>
              <ImageField images={draft.livePhoto} max={1} allowUpload={false} cameraFacing="user" invalid={Boolean(errors.livePhoto)} onChange={(livePhoto) => patch({ livePhoto })} />
              <p className="mt-2 text-[12px] text-[#7A8794]">Gallery Upload Will Be Rejected</p>
              <FieldError message={errors.livePhoto} />
            </section>

            <section className="card">
              <FieldLabel required>House Rules</FieldLabel>
              <ul className="list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-[#1C2B33]">
                {HOUSE_RULES.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
              <label className="mt-3 flex items-start gap-2 text-[13px] leading-relaxed text-[#1C2B33]">
                <input type="checkbox" checked={draft.houseRules} onChange={(event) => patch({ houseRules: event.target.checked })} className="mt-0.5 size-4 shrink-0 accent-[#A8452B]" />
                <span>{HOUSE_RULES_ACCEPTANCE}</span>
              </label>
              <FieldError message={errors.houseRules} />
            </section>

            <section className="card">
              <FieldLabel required>Signature</FieldLabel>
              <SignaturePad value={draft.signature} invalid={Boolean(errors.signature)} onChange={(signature) => patch({ signature })} />
              <FieldError message={errors.signature} />
            </section>

            {submitError ? <p className="text-center text-[13px] text-[#8C3A2A]">{submitError}</p> : null}
            <div className="flex justify-center pt-2">
              <button type="submit" disabled={submitting} className="h-10 min-w-[108px] rounded-full bg-[#A8452B] px-6 text-[14px] font-medium text-white disabled:opacity-60">
                {submitting && draft.purpose !== "Couple" ? "Saving…" : draft.purpose === "Couple" ? "Next" : "Submit"}
              </button>
            </div>
            <ConfidentialNote />
          </form>
        ) : (
          <form
            className="mt-8"
            onSubmit={(event) => {
              event.preventDefault();
              onSubmitCouple();
            }}
          >
            <section className="card">
              <h2 className="text-center font-display text-[26px] text-[#A8452B]">Couple Pics</h2>
              <p className="mx-auto mt-3 max-w-xl text-center text-[14px] leading-relaxed text-[#5E7480]">{COUPLE_INSTRUCTION}</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[0, 1, 2].map((index) => (
                  <div key={index}>
                    <FieldLabel required>Pic {index + 1}</FieldLabel>
                    <ImageField
                      images={draft.pics[index]}
                      max={1}
                      allowUpload
                      invalid={Boolean(errors[`pic${index + 1}`])}
                      onChange={(images) => {
                        const pics = draft.pics.map((pic, picIndex) => (picIndex === index ? images : pic));
                        patch({ pics });
                      }}
                    />
                    <FieldError message={errors[`pic${index + 1}`]} />
                  </div>
                ))}
              </div>
              {submitError ? <p className="mt-4 text-center text-[13px] text-[#8C3A2A]">{submitError}</p> : null}
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  className="h-10 min-w-[108px] rounded-full border border-[#E4C7B8] bg-white px-6 text-[14px] text-[#A8452B]"
                  onClick={() => {
                    setErrors({});
                    setPage(1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Back
                </button>
                <button type="submit" disabled={submitting} className="h-10 min-w-[108px] rounded-full bg-[#A8452B] px-6 text-[14px] font-medium text-white disabled:opacity-60">
                  {submitting ? "Saving…" : "Submit"}
                </button>
              </div>
            </section>
            <ConfidentialNote />
          </form>
        )}
      </main>
    </div>
  );
}

function ConfidentialNote() {
  return (
    <p className="mx-auto mt-4 max-w-lg text-center text-[11px] leading-relaxed text-[#8A8178]">
      Do not submit confidential information such as credit card details, mobile and ATM PINs, OTPs, account passwords, etc.{" "}
      <a className="underline" href="mailto:abuse@aaryastays.com?subject=Report%20abuse">
        Report Abuse
      </a>
    </p>
  );
}

function Scene() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="absolute -left-10 top-0 h-56 w-40 opacity-80">
        <Leaves />
      </div>
      <div className="absolute -right-6 top-6 h-48 w-40 scale-x-[-1] opacity-80">
        <Leaves />
      </div>
      <div className="absolute right-[8%] top-16 hidden h-28 w-16 sm:block">
        <div className="mx-auto h-3 w-px bg-[#C4A27A]" />
        <div className="mx-auto h-20 w-14 rounded-b-[40px] rounded-t-[18px] border border-[#E7C89A] bg-[#F3D7A6]/70" />
      </div>
      <div className="absolute bottom-0 left-[4%] hidden h-40 w-36 md:block">
        <div className="absolute bottom-6 left-4 h-16 w-24 rounded-[40px] border-4 border-[#E7D3B5] bg-[#F7F1E6]" />
        <div className="absolute bottom-16 left-8 h-10 w-16 rounded-t-[30px] bg-[#D7E3C8]" />
      </div>
      <div className="absolute bottom-4 right-[3%] hidden h-44 w-28 md:block">
        <div className="absolute bottom-2 left-8 h-6 w-16 rounded-full bg-[#E7D7C3]" />
        <div className="absolute bottom-6 left-12 h-24 w-2 rounded-full bg-[#6E8B62]" />
        <div className="absolute bottom-16 left-4 h-16 w-20 rounded-full bg-[#7FA36A]" />
        <div className="absolute bottom-24 left-10 h-14 w-16 rounded-full bg-[#9BBF86]" />
      </div>
    </div>
  );
}

function Leaves() {
  return (
    <svg viewBox="0 0 160 220" className="h-full w-full" fill="none">
      <path d="M80 210 C70 140 40 120 20 70" stroke="#6E8B62" strokeWidth="3" />
      <path d="M78 160 C40 150 24 120 30 90 C62 100 78 130 78 160Z" fill="#8EAE78" />
      <path d="M82 130 C120 112 140 78 132 48 C98 62 84 96 82 130Z" fill="#A9C48E" />
      <path d="M76 90 C48 70 40 36 58 16 C84 34 90 64 76 90Z" fill="#7FA36A" />
    </svg>
  );
}
