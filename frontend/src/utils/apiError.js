// Turns a failed API response into a message a person can act on.
// FastAPI errors carry `detail` as a string, or (credit gates) as an object
// with a `message`, e.g. "You've used all your AI credits for this month."
export async function apiErrorMessage(res, fallback = "Something went wrong. Please try again.") {
  const body = await res.json().catch(() => null);
  const detail = body?.detail;
  if (typeof detail === "string" && detail) return detail;
  if (detail && typeof detail.message === "string") return detail.message;
  return fallback;
}
