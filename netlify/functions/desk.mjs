// The founder's Desk has its own, tighter rate limit against password guessing.
export { default } from "./api.mjs";
export const config = { path: "/api/desk", rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] } };
