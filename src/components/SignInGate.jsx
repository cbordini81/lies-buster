import { Navigate, useLocation } from "react-router-dom";

// Stands in for any member screen when nobody is signed in. It sends the
// visitor to sign in and remembers the page they asked for, so the auth pages
// (which resolve ?returnTo= themselves) bring them straight back to it.
export default function SignInGate() {
  const location = useLocation();
  const returnTo = location.pathname + location.search;
  return <Navigate to={`/login?returnTo=${encodeURIComponent(returnTo)}`} replace />;
}