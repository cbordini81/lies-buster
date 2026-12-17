// Proves the build just handed to TestFlight can actually be installed.
//
// The reason this exists: on 17 December a build archived, exported, uploaded
// and passed every check in the job — and was then expired in TestFlight, so
// nothing could install it while the run still read "success". A run that says
// success must mean a phone can install what it produced. This asks Apple, and
// fails the run in plain words when the answer is no.
//
// It is deliberately short and reads only: it never uploads, expires or changes
// anything.
import crypto from "node:crypto";

const key = String(process.env.APPLE_ASC_KEY || "").replace(/\\n/g, "\n");
const kid = process.env.APPLE_KEY_ID;
const iss = process.env.APPLE_ISSUER_ID;

const fail = (reason) => {
  console.error(`\nBUILD NOT INSTALLABLE — ${reason}\n`);
  process.exit(1);
};

if (!key || !kid || !iss) fail("the App Store Connect key is missing from this job's secrets.");

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const unsigned = `${b64({ alg: "ES256", kid, typ: "JWT" })}.${b64({ iss, iat: now, exp: now + 600, aud: "appstoreconnect-v1" })}`;
const signature = crypto.sign("sha256", Buffer.from(unsigned), { key, dsaEncoding: "ieee-p1363" });
const headers = { Authorization: `Bearer ${unsigned}.${signature.toString("base64url")}` };

const get = async (path) => {
  const response = await fetch(`https://api.appstoreconnect.apple.com${path}`, { headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) fail(`Apple answered ${response.status} for ${path}.`);
  return body;
};

const apps = await get("/v1/apps?limit=20");
const app = (apps.data || [])[0];
if (!app) fail("this account has no app to check.");

// The build just uploaded is the newest one, so that is the one asked about.
const builds = await get(
  `/v1/builds?filter[app]=${app.id}&limit=1&sort=-uploadedDate&fields[builds]=version,expired,processingState,uploadedDate,expirationDate`,
);
const build = (builds.data || [])[0];
if (!build) fail("Apple holds no build for this app, so nothing was delivered.");

const { version, processingState, expired, uploadedDate, expirationDate } = build.attributes;
if (processingState !== "VALID") fail(`build ${version} is still "${processingState}" — Apple has not finished with it.`);
if (expired) fail(`build ${version} is EXPIRED in TestFlight (expiry set to ${expirationDate}), so no phone can install it.`);

// A build nobody is offered is as good as no build: it has to sit in an
// internal group, and that group has to have at least one tester.
const groups = await get(`/v1/builds/${build.id}/betaGroups?limit=20&fields[betaGroups]=name,isInternalGroup`);
const internal = (groups.data || []).filter((group) => group.attributes.isInternalGroup);
if (!internal.length) fail(`build ${version} is not offered to any internal tester group.`);

let offeredTo = [];
for (const group of internal) {
  const testers = await get(`/v1/betaGroups/${group.id}/betaTesters?limit=1`);
  if ((testers.data || []).length) offeredTo.push(group.attributes.name);
}
if (!offeredTo.length) fail(`build ${version} is in an internal group, but that group has no testers in it.`);

console.log(`Build ${version} is installable.`);
console.log(`  uploaded ${uploadedDate}`);
console.log(`  expires  ${expirationDate}`);
console.log(`  internal groups: ${offeredTo.join(", ")}`);