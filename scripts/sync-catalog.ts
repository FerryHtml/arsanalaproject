import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { syncCatalog } from "./catalog-data";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, enableChannelBinding: true }) });
syncCatalog(db).then(() => console.log("Katalog dan dokumentasi berhasil diperbarui.")).catch(error => { console.error(error); process.exitCode = 1; }).finally(() => db.$disconnect());
