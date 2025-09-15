import { v4 as uuidv4 } from "uuid";

export function generateCodeVerifier() {
  const randomBytes = new Uint8Array(64);
  crypto.getRandomValues(randomBytes);
  const base64Random = base64UrlEncode(randomBytes.buffer);
  return uuidv4().replace(/-/g, "") + base64Random; // prefixo uuid sem "-"
}

export async function generateCodeChallenge(codeVerifier: string) {
  const encoder = new TextEncoder();
  const data = encoder.encode(codeVerifier);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return base64UrlEncode(digest);
}

function base64UrlEncode(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
