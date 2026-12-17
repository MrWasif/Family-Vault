// ১. ইমেইল বা ফোন নম্বর লগইন/সার্চের জন্য One-Way Hash (আপনি আসলটা দেখতে পাবেন না)
export async function hashIdentifier(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text.trim().toLowerCase());
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// ২. ইউজারের পাসওয়ার্ড থেকে একটি শক্তিশালী AES-256 Key তৈরি করা
async function deriveKey(password, saltText) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode(saltText),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// ৩. ডাটাবেসে পাঠানোর আগে ডাটা Encrypt করা
export async function encryptData(plainText, userPassword, saltText) {
  const key = await deriveKey(userPassword, saltText);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(plainText));

  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );

  const ivHex = Array.from(iv).map((b) => b.toString(16).padStart(2, '0')).join('');
  const cipherBase64 = btoa(String.fromCharCode(...new Uint8Array(ciphertext)));
  return `${ivHex}:${cipherBase64}`;
}

// ৪. ডাটাবেস থেকে আনার পর ইউজারের ব্রাউজারে Decrypt করা
export async function decryptData(encryptedString, userPassword, saltText) {
  const [ivHex, cipherBase64] = encryptedString.split(':');
  const iv = new Uint8Array(ivHex.match(/.{1,2}/g).map((byte) => parseInt(byte, 16)));
  const ciphertext = Uint8Array.from(atob(cipherBase64), (c) => c.charCodeAt(0));

  const key = await deriveKey(userPassword, saltText);
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  );

  return JSON.parse(new TextDecoder().decode(decrypted));
}