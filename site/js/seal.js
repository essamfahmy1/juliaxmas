/* Locks and unlocks the gift card with a date.
   Date -> PBKDF2 (slow on purpose) -> AES-GCM key. The date is never stored. */
const Seal = (() => {
  const enc = new TextEncoder();
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const raw = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const ROUNDS = 1000000;

  const datePhrase = (d, m, y) => [String(+d).padStart(2, '0'), String(+m).padStart(2, '0'), String(+y)].join('/');

  async function key(phrase, salt, rounds) {
    const k = await crypto.subtle.importKey('raw', enc.encode(phrase), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, k,
      { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function lock(text, phrase) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(phrase, salt, ROUNDS), enc.encode(text));
    return { rounds: ROUNDS, salt: b64(salt), iv: b64(iv), data: b64(data) };
  }
  /* resolves to the text, or null when the date is wrong */
  async function unlock(sealed, phrase) {
    const k = await key(phrase, raw(sealed.salt), sealed.rounds);
    try {
      return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw(sealed.iv) }, k, raw(sealed.data)));
    } catch { return null; }
  }
  return { datePhrase, lock, unlock };
})();
