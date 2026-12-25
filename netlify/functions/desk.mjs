// The founder's Desk has its own, rate limit; six wrong tries close it for 15 minutes (netlify/lib/safety.mjs).
export { default } from "./api.mjs";
export const config = { path: "/api/desk", rateLimit: { windowLimit: 90, windowSize: 60, aggregateBy: ["ip", "domain"] } };
