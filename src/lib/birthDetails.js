import { base44 } from "@/api/base44Client";

// The birth details a reading is cast from. They belong to the member, not to
// one screen: typed once, kept on the profile, and waiting on the scroll the
// next time any reading is opened — on any device. They stay editable, and
// saving again simply replaces them.

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/**
 * The saved birth details, or null when the member has not entered any yet.
 * `coords` comes back only when both figures were kept, so the place is
 * already confirmed and never has to be chosen again.
 */
export function readBirthDetails(user) {
  if (!user?.birth_date) return null;
  const lat = num(user.birth_lat);
  const lon = num(user.birth_lon);
  return {
    date: user.birth_date || "",
    time: user.birth_time || "",
    place: user.birth_place || "",
    coords: lat !== null && lon !== null ? { lat, lon, timezone: user.birth_timezone || "" } : null,
  };
}

/** The profile fields the details are kept in. */
export function birthDetailFields({ date, time, place, lat, lon, timezone }) {
  return {
    birth_date: date,
    birth_time: time || "",
    birth_place: place || "",
    birth_lat: num(lat),
    birth_lon: num(lon),
    birth_timezone: timezone || "",
  };
}

/** Keeps the details on the member's own profile. */
export async function saveBirthDetails(details) {
  if (!details?.date) return;
  await base44.auth.updateMe(birthDetailFields(details));
}

/**
 * The other person in a two-chart reading — the synastry partner, the twin
 * flame — kept on the member's own profile beside their own details, so a
 * second reading never asks for the same figures again.
 */
export function readPartnerDetails(user) {
  if (!user?.partner_birth_date) return null;
  const lat = num(user.partner_birth_lat);
  const lon = num(user.partner_birth_lon);
  return {
    name: user.partner_name || "",
    date: user.partner_birth_date || "",
    time: user.partner_birth_time || "",
    place: user.partner_birth_place || "",
    coords: lat !== null && lon !== null ? { lat, lon, timezone: user.partner_birth_timezone || "" } : null,
  };
}

/** The profile fields the other person's details are kept in. */
export function partnerDetailFields({ name, date, time, place, lat, lon, timezone }) {
  return {
    partner_name: name || "",
    partner_birth_date: date,
    partner_birth_time: time || "",
    partner_birth_place: place || "",
    partner_birth_lat: num(lat),
    partner_birth_lon: num(lon),
    partner_birth_timezone: timezone || "",
  };
}

/** Keeps the other person's details on the member's own profile. */
export async function savePartnerDetails(details) {
  if (!details?.date) return;
  await base44.auth.updateMe(partnerDetailFields(details));
}