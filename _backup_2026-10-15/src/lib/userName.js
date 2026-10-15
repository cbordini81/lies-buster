// Resolves the user's chosen display name.
// `full_name` is a platform built-in that updateMe cannot change, so the
// editable name lives in the custom `display_name` field. Everywhere the app
// addresses the user by name should call this helper so a name change in the
// community profile is reflected across all features.
export const displayName = (user) => {
  const d = user?.display_name?.trim();
  if (d) return d;
  return (user?.full_name || "").trim();
};