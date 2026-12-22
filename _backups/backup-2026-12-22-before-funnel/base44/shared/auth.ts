// The one way a backend function asks "is somebody signed in?".
//
// `base44.auth.me()` THROWS for a caller with no session ("Authentication
// required to view users") instead of returning null. A bare
//
//     const user = await base44.auth.me();
//     if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
//
// therefore never reaches its own 401: the throw travels to the handler's
// catch-all and an anonymous caller is answered with a 500 instead. Every
// endpoint written that way was reachable without a session — it just answered
// with the wrong status, which is both a leak of the app's internals and what
// the security scan reports. requireUser() swallows that throw and returns
// null, so the 401 branch underneath it actually runs.
export async function requireUser(base44) {
  try {
    const user = await base44.auth.me();
    return user?.id ? user : null;
  } catch {
    return null;
  }
}