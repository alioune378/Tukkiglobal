import { timed } from "../lib/watch.mjs"; import { makeBackup } from "../lib/backup.mjs"; import { blobStore, copyStore } from "../lib/store.mjs";
// Copy every night; on Mondays, and after the very first copy, the way back is rehearsed.
export default () => timed(blobStore(), "backup", async () => { const B = makeBackup({ store: blobStore(), copies: copyStore() }); console.log(JSON.stringify(await B.run())); if (new Date().getUTCDay() === 1 || !(await B.status()).drill) console.log(JSON.stringify({ rehearsal: await B.drill() })); })();
export const config = { schedule: "41 3 * * *" };   // once a day, when nothing else runs
