// No imports here: scripts/map-dealer-feeds.mjs uses this file outside Next.js.
async function opens(url: string): Promise<boolean> {
  for (const method of ["HEAD", "GET"]) {
    try {
      const res = await fetch(url, { method, cache: "no-store", signal: AbortSignal.timeout(10_000), headers: { "User-Agent": "AutoBridgeAPI/1.0", Accept: "image/*" } });
      const type = res.headers.get("content-type") ?? "", unnamed = /octet-stream|^$/.test(type);
      if (res.ok && method === "GET" && unnamed) {
        // Sent as a plain file: JPEG, PNG, GIF, WebP and AVIF are known by their first bytes.
        const reader = res.body?.getReader();
        let start = "";
        while (reader && start.length < 24) {
          const { done, value } = await reader.read();
          if (done) break;
          start += Array.from(value.subarray(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
        }
        await reader?.cancel();
        return /^(ffd8ff|89504e47|47494638|52494646.{8}57454250|.{8}6674797061766966)/.test(start);
      }
      await res.body?.cancel();
      if (res.ok && type.startsWith("image/")) return true;
      // Some servers do not allow HEAD, or do not name the type.
      if (!(res.ok && unnamed) && ![400, 403, 405, 501].includes(res.status)) return false;
    } catch { return false; }
  }
  return false;
}

/** Tells whether a photo opens. A failure is tried once more, because some servers refuse now and then. */
export async function photoOpens(url: string) {
  if (await opens(url)) return true;
  await new Promise((done) => setTimeout(done, 1500));
  return opens(url);
}
