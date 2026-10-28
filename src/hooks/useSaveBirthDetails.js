import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";
import { saveBirthDetails, birthDetailFields } from "@/lib/birthDetails";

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

/**
 * Saving birth details, optimistically.
 *
 * Every reading screen saves the details on submit, so this is the mutation
 * that has to feel instant: onMutate writes them onto the member's profile
 * immediately, so each screen that reads them — the scroll, the natal wheel,
 * the next reading — already carries them, and no re-read of the profile is
 * needed to catch up. A refused write rolls the old details back.
 */
export default function useSaveBirthDetails() {
  const { user, patchUser } = useAuth();

  return useMutation({
    mutationFn: saveBirthDetails,
    onMutate: async (details) => {
      const previous = {};
      PROFILE_FIELDS.forEach((key) => {
        previous[key] = user?.[key];
      });
      patchUser(birthDetailFields(details));
      return { previous };
    },
    onError: (error, details, context) => {
      if (context?.previous) patchUser(context.previous);
    },
  });
}