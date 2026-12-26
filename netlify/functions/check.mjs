// Are websites, phones and official links still true? (netlify/lib/check.mjs) Twice an hour, a few seconds; when nothing is due it ends at once.
import { makeCheck } from "../lib/check.mjs"; import { makeBiz } from "../lib/biz.mjs"; import { blobStore } from "../lib/store.mjs"; import { halted } from "../lib/safety.mjs"; import { timed } from "../lib/watch.mjs"; import listed from "../lib/listed.json" with { type: "json" };
export default async () => { const store = blobStore(); if (await halted(store, "imports") || await halted(store, "checks")) return console.log("paused"); return timed(store, "check", async () => { console.log(JSON.stringify(await makeCheck({ store, biz: makeBiz({ store, listed }), listed }).run())); })(); };
export const config = { schedule: "4,34 * * * *" };
