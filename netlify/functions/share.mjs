import { makeCore } from "../lib/core.mjs";
import { share } from "../lib/http.mjs";
import { blobStore } from "../lib/store.mjs";
import known from "../lib/known.json" with { type: "json" };
export default async req => { const store = blobStore(); return share(req, makeCore({ store, known }), { store, known }); };
export const config = { path: "/b/:id" };
