// Crea un utente:  npm run user:create -- email@esempio.it "Nome"
import { db } from "../db.ts";
import { hashPassword } from "../auth/password.ts";

// Legge una riga dal Terminale senza mostrarla
function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  return new Promise((resolve) => {
    const stdin = process.stdin;
    let value = "";
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          process.stdout.write("\n");
          resolve(value);
          return;
        }
        if (char === "\u0003") process.exit(130); // Ctrl + C
        if (char === "\u007f") value = value.slice(0, -1); // Backspace
        else value += char;
      }
    };
    stdin.on("data", onData);
  });
}

const [emailArg, ...nameParts] = process.argv.slice(2);
const email = emailArg?.trim().toLowerCase();
const displayName = nameParts.join(" ").trim();

if (!email || !displayName) {
  console.error('Uso: npm run user:create -- email@esempio.it "Nome"');
  process.exit(1);
}

if (await db.user.findUnique({ where: { email } })) {
  console.error(`Esiste già un utente con email ${email}`);
  process.exit(1);
}

const password = await askHidden("Password (almeno 10 caratteri): ");
if (password.length < 10) {
  console.error("Password troppo corta");
  process.exit(1);
}
if ((await askHidden("Ripeti la password: ")) !== password) {
  console.error("Le password non coincidono");
  process.exit(1);
}

const user = await db.user.create({
  data: { email, displayName, passwordHash: await hashPassword(password) },
});
console.log(`✔ Utente creato: ${user.email} (${user.displayName})`);
await db.$disconnect();