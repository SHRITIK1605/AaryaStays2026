/**
 * Check-in payload.
 *
 * `submitCheckIn` asks /api/webcheckin/uploads for short-lived S3 upload forms,
 * sends each photo directly to the private bucket, then posts the guest fields
 * to /api/webcheckin. See webcheckin/admin/FLOW.txt.
 *
 * Image fields stay in the browser as PNG/JPEG/WebP data URLs.
 * `signaturePng` is the drawing-pad export.
 */

export type PhonePayload = {
  iso: string;
  dialCode: string;
  number: string;
};

export type ImagePayload = {
  name: string;
  dataUrl: string;
};

export type CheckInPayload = {
  firstName: string;
  lastName: string;
  gender: string;
  purposeOfStay: string;
  ageGroup: string;
  nationality: string;
  arrivalDate: string;
  departureDate: string;
  contact: PhonePayload;
  whatsappSameAsContact: boolean;
  whatsapp: PhonePayload;
  aadhaarFront: ImagePayload[];
  aadhaarBack: ImagePayload[];
  livePhoto: ImagePayload;
  houseRulesAccepted: boolean;
  signaturePng: string;
  couplePics?: {
    pic1: ImagePayload;
    pic2: ImagePayload;
    pic3: ImagePayload;
  };
};

type UploadTicket = {
  slot: string;
  url: string;
  fields: Record<string, string>;
};

function dataUrlToBlob(dataUrl: string, label: string) {
  const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([a-zA-Z0-9+/=\r\n]+)$/);
  if (!match) throw new Error(`${label} must be a JPEG, PNG, or WebP image.`);
  const binary = atob(match[2].replace(/\s/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  const type = match[1] === "image/jpg" ? "image/jpeg" : match[1];
  return new Blob([bytes], { type });
}

function photo(slot: string, image: ImagePayload, label: string) {
  return { slot, name: image.name || `${label}.jpg`, dataUrl: image.dataUrl, label };
}

export async function submitCheckIn(payload: CheckInPayload): Promise<{ ok: true; id: string }> {
  const photos = [
    ...payload.aadhaarFront.map((image, index) => photo(`aadhaar-front-${index}`, image, "Aadhaar front")),
    ...payload.aadhaarBack.map((image, index) => photo(`aadhaar-back-${index}`, image, "Aadhaar back")),
    photo("live-photo", payload.livePhoto, "Live photo"),
    photo("signature", { name: "signature.png", dataUrl: payload.signaturePng }, "Signature"),
  ];
  if (payload.purposeOfStay === "Couple" && payload.couplePics) {
    photos.push(photo("couple-1", payload.couplePics.pic1, "Couple pic 1"));
    photos.push(photo("couple-2", payload.couplePics.pic2, "Couple pic 2"));
    photos.push(photo("couple-3", payload.couplePics.pic3, "Couple pic 3"));
  }

  const preparedResponse = await fetch("/api/webcheckin/uploads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      files: photos.map((item) => ({
        slot: item.slot,
        name: item.name,
        contentType: dataUrlToBlob(item.dataUrl, item.label).type,
      })),
    }),
  });
  const prepared = (await preparedResponse.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
    plan?: string;
    sig?: string;
    uploads?: UploadTicket[];
  };
  if (!preparedResponse.ok || !prepared.ok || !prepared.plan || !prepared.sig || !prepared.uploads) {
    throw new Error(prepared.error || "Could not start the photo upload.");
  }

  for (const ticket of prepared.uploads) {
    const source = photos.find((item) => item.slot === ticket.slot);
    if (!source) throw new Error("A photo slot was missing.");
    const body = new FormData();
    Object.entries(ticket.fields).forEach(([key, value]) => body.append(key, value));
    body.append("file", dataUrlToBlob(source.dataUrl, source.label), source.name);
    const uploaded = await fetch(ticket.url, { method: "POST", body });
    if (!uploaded.ok) throw new Error(`${source.label} could not be stored.`);
  }

  const response = await fetch("/api/webcheckin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      firstName: payload.firstName,
      lastName: payload.lastName,
      gender: payload.gender,
      purposeOfStay: payload.purposeOfStay,
      ageGroup: payload.ageGroup,
      nationality: payload.nationality,
      arrivalDate: payload.arrivalDate,
      departureDate: payload.departureDate,
      contact: payload.contact,
      whatsappSameAsContact: payload.whatsappSameAsContact,
      whatsapp: payload.whatsapp,
      houseRulesAccepted: payload.houseRulesAccepted,
      plan: prepared.plan,
      sig: prepared.sig,
    }),
  });
  const body = (await response.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
  if (!response.ok || !body.ok || !body.id) {
    throw new Error(body.error || "Could not save this check-in.");
  }
  return { ok: true, id: body.id };
}
