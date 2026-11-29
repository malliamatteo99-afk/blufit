import argon2 from "argon2";

// Hash "finto" per far durare il controllo sempre uguale, anche se l'email non esiste:
// così dai tempi di risposta non si capisce quali email sono registrate.
const DUMMY_HASH = await argon2.hash("password-finta-per-tempi-uguali");

export function hashPassword(password: string): Promise<string> {
  return argon2.hash(password); // argon2id, l'algoritmo consigliato oggi
}

export async function verifyPassword(hash: string | null, password: string): Promise<boolean> {
  try {
    const ok = await argon2.verify(hash ?? DUMMY_HASH, password);
    return ok && hash !== null;
  } catch {
    return false;
  }
}