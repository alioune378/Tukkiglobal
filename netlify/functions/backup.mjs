import { makeBackup } from "../lib/backup.mjs"; import { blobStore, copyStore } from "../lib/store.mjs";
export default async () => { console.log(JSON.stringify(await makeBackup({ store: blobStore(), copies: copyStore() }).run())); };
export const config = { schedule: "41 3 * * *" };   // once a day, when nothing else runs
