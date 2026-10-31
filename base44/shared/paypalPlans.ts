// PayPal billing plans in one place: the checkout function picks the plan a
// buyer is sent to, and the webhook needs to recognise which plan carries the
// free first week.
export const PAYPAL_PLAN_IDS = {
  weekly: "P-7HJ36372AA0039025NK7G7YQ",
  monthly: "P-22W272307P302004VNK7G7YQ",
  yearly: "P-92906676MB695900YNK7G7YY",
};

// The weekly plan stripped of its trial cycle, used by members who have already
// had their free first week.
export const PAYPAL_NO_TRIAL_PLAN_IDS = {
  weekly: "P-51582422RT2856459NLLTT5I",
};

// Plans whose first cycle is the $0 trial week. Activating one of these spends
// the member's single free week.
export const PAYPAL_TRIAL_PLAN_IDS = [PAYPAL_PLAN_IDS.weekly];