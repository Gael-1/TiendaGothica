// Copia consistente de la base SQLite (incluye pedidos, cuentas y fotos).
// Uso: npm run backup            -> backups/shop-AAAA-MM-DDTHH-MM.sqlite
//      npm run backup -- ruta.sqlite
import { DatabaseSync, backup } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const source = resolve(process.env.DATABASE_PATH || "data/shop.sqlite");
const stamp = new Date().toISOString().slice(0, 16).replace(/:/g, "-");
const target = resolve(process.argv[2] || `backups/shop-${stamp}.sqlite`);
mkdirSync(dirname(target), { recursive: true });
const db = new DatabaseSync(source, { readOnly: true });
const pages = await backup(db, target);
db.close();
console.log(`Respaldo listo: ${target} (${pages} páginas)`);
