import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";
import {
  saveBirthDetails,
  birthDetailFields,
  savePartnerDetails,
  partnerDetailFields,
} from "@/lib/birthDetails";

// The fields the details live in on the profile, so a failed write can put the
// previous copy back exactly as it was.
const PROFILE_FIELDS = [
  "birth_date",
  "birth_time",
  "birth_place",
  "birth_lat",
  "birth_lon",
  "birth_timezone",
];

// The other person's details in a synastry or twin flames reading are kept in
// their own fields, so the member's own details are never overwritten by them.
const PARTNER_FIELDS = [
  "partner_name",
  "partner_birth_date",
  "partner_birth_time",
  "partner_birth_place",
  "partner_birth_lat",
  "partner_birth_lon",
  "partner_birth_timezone",
];

/**
 * Saving birth details, optimistically.
 *
 * Every reading screen saves the details on submit, so this is the mutation
 * that has to feel instant: onMutate writes them onto the member's profile
 * immediately, so each screen that reads them — the scroll, the natal wheel,
 * the next reading — already carries them, and no re-read of the profile is
 * needed to catch up. A refused write rolls the old details back.
 *
 * `{ partner: true }` saves the other person in a two-chart reading instead.
 */
export default function useSaveBirthDetails({ partner = false } = {}) {
  const { user, patchUser } = useAuth();

  const fields = partner ? PARTNER_FIELDS : PROFILE_FIELDS;
  const write = partner ? savePartnerDetails : saveBirthDetails;
  const shape = partner ? partnerDetailFields : birthDetailFields;

  return useMutation({
    mutationFn: write,
    onMutate: async (details) => {
      const previous = {};
      fields.forEach((key) => {
        previous[key] = user?.[key];
      });
      patchUser(shape(details));
      return { previous };
    },
    onError: (error, details, context) => {
      if (context?.previous) patchUser(context.previous);
    },
  });
}