import { scenarioSchema } from "./schemas";
import type { Scenario } from "./types";

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeScenario(scenario: Scenario): string {
  const bytes = new TextEncoder().encode(JSON.stringify(scenario));
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodeScenario(encoded: string): Scenario | null {
  if (!encoded || encoded.length > 30_000) return null;
  try {
    const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const bytes = base64ToBytes(padded);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    const result = scenarioSchema.safeParse(parsed);
    if (!result.success) return null;
    return result.data as Scenario;
  } catch {
    return null;
  }
}

export function scenarioKey(scenario: Scenario): string {
  return encodeScenario(scenario);
}
