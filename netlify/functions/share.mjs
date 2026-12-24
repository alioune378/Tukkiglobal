import { makeCore } from "../lib/core.mjs";
import { share } from "../lib/http.mjs";
import { blobStore } from "../lib/store.mjs";
import { makeBiz } from "../lib/biz.mjs";
import known from "../lib/known.json" with { type: "json" };
export default async req => { const store = blobStore(), biz = makeBiz({ store }); return share(req, makeCore({ store, known, findBiz: biz.byId }), { store, known, biz }); };
export const config = { path: "/b/:id" };
