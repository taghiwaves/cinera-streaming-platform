import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

let password = process.argv[2];
if (!password && stdin.isTTY) {
  const prompt = createInterface({ input: stdin, output: stdout });
  password = await prompt.question("Admin-Passwort (mindestens 14 Zeichen): ");
  prompt.close();
}
if (!password || password.length < 14) {
  console.error("Password must be at least 14 characters. Run: npm run admin:hash");
  process.exit(1);
}
const salt = randomBytes(16);
const digest = scryptSync(password, salt, 64);
console.log(`scrypt$${salt.toString("base64url")}$${digest.toString("base64url")}`);
