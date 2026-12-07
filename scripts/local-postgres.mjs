import { existsSync, mkdirSync, writeFileSync, readFileSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import path from "node:path";
const root = process.cwd();
const bin = process.env.PG_BIN || "C:/Program Files/PostgreSQL/18/bin";
const cluster = path.join(root, ".data", "postgres");
const pgctl = path.join(bin, process.platform === "win32" ? "pg_ctl.exe" : "pg_ctl");
if (!existsSync(pgctl)) throw new Error("Set PG_BIN to your PostgreSQL bin directory, or configure DATABASE_URL manually.");
if (process.argv[2] === "stop") { execFileSync(pgctl, ["-D", cluster, "stop", "-m", "fast"], { stdio: "inherit" }); process.exit(); }
mkdirSync(path.join(root, ".data"), { recursive: true });
if (!existsSync(cluster)) {
  if (existsSync(".env")) throw new Error("An .env already exists. Configure PostgreSQL manually; local bootstrap will not overwrite it.");
  const password = randomBytes(24).toString("hex");
  const passfile = path.join(root, ".data", "init-password");
  writeFileSync(passfile, password);
  try { execFileSync(path.join(bin, "initdb"), ["-D", cluster, "-U", "arsanala", "--pwfile", passfile, "--auth=scram-sha-256", "--encoding=UTF8", "--locale=C"], { stdio: "inherit" }); }
  finally { unlinkSync(passfile); }
  const template = readFileSync(".env.example", "utf8");
  writeFileSync(".env", template
    .replace(/DATABASE_URL=.*/, `DATABASE_URL="postgresql://arsanala:${password}@127.0.0.1:5433/arsanala?schema=public"`)
    .replace(/AUTH_SECRET=.*/, `AUTH_SECRET="${randomBytes(32).toString("hex")}"`)
    .replace('SEED_ADMIN_PASSWORD=""', `SEED_ADMIN_PASSWORD="${randomBytes(24).toString('hex')}"`)
    .replace('SEED_CUSTOMER_PASSWORD=""', `SEED_CUSTOMER_PASSWORD="${randomBytes(24).toString('hex')}"`));
}
let running = false;
try { execFileSync(pgctl, ["-D", cluster, "status"], { stdio: "ignore" }); running = true; } catch {}
if (!running) execFileSync(pgctl, ["-D", cluster, "-l", path.join(root, ".data", "postgres.log"), "-o", "-h 127.0.0.1 -p 5433", "start", "-w"], { stdio: "inherit" });
try { execFileSync(path.join(bin, "createdb"), ["-h", "127.0.0.1", "-p", "5433", "-U", "arsanala", "arsanala"], { env: { ...process.env, PGPASSWORD: /postgresql:\/\/arsanala:([^@]+)/.exec(readFileSync(".env", "utf8"))?.[1] }, stdio: "pipe" }); }
catch (e) { if (!String(e.stderr).includes("already exists")) throw e; }
console.log("Project PostgreSQL ready on 127.0.0.1:5433. Configuration is in ignored .env.");
