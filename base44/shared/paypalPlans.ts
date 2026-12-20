// PayPal billing plans in one place: the checkout function picks the plan a
// buyer is sent to, and the webhook needs to recognise which plan carries the
// free first week.
//
// Every membership has two plans, because PayPal bakes the trial into the plan
// itself and a plan cannot be sold both ways: one that opens with seven $0 days
// and then bills, and one that bills from the first day. The checkout chooses
// between them from the member's own record, so the free week is handed out
// once per address and never twice.
export const PAYPAL_PLAN_IDS = {
  weekly: "P-7HJ36372AA0039025NK7G7YQ",
  monthly: "P-1MB4309501827003BNMTW2VY",
  yearly: "P-9JS05249UB454684UNMTW2VY",
};

// The same memberships stripped of the trial cycle, used by members who have
// already had their free first week. The monthly and yearly ids here are the
// originals, so a member who subscribed before the trial existed keeps billing
// on the plan they agreed to.
export const PAYPAL_NO_TRIAL_PLAN_IDS = {
  weekly: "P-51582422RT2856459NLLTT5I",
  monthly: "P-22W272307P302004VNK7G7YQ",
  yearly: "P-92906676MB695900YNK7G7YY",
};

// Plans whose first cycle is the $0 trial week. Activating one of these spends
// the member's single free week.
export const PAYPAL_TRIAL_PLAN_IDS = [
  PAYPAL_PLAN_IDS.weekly,
  PAYPAL_PLAN_IDS.monthly,
  PAYPAL_PLAN_IDS.yearly,
];