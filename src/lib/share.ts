import { parseGroup } from "./validate";
import type { Group } from "./types";

const PREFIX = "k1.";

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  const padded = text.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((text.length + 3) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function pipe(bytes: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/** The whole group travels in the link itself, deflated; nothing is uploaded. */
export async function encodeGroup(group: Group): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(group));
  return PREFIX + toBase64Url(await pipe(json, new CompressionStream("deflate-raw")));
}

export async function decodeGroup(payload: string): Promise<Group> {
  if (!payload.startsWith(PREFIX)) throw new Error("Lien non reconnu");
  const bytes = await pipe(fromBase64Url(payload.slice(PREFIX.length)), new DecompressionStream("deflate-raw"));
  return parseGroup(JSON.parse(new TextDecoder().decode(bytes)));
}

export async function shareUrl(group: Group, base: string): Promise<string> {
  return `${base.split("#")[0]}#/import/${await encodeGroup(group)}`;
}
