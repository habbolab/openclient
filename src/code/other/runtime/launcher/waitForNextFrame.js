async function waitForNextFrame() {
  if (typeof requestAnimationFrame == "function") {
    await new Promise((i) => {
      requestAnimationFrame(() => i());
    });
    return;
  }
  await new Promise((i) => {
    setTimeout(i, 0);
  });
}
__name(waitForNextFrame, "waitForNextFrame");
async function postJson(i, e) {
  if ((await getAirDesktopHost()?.requestBridge?.postJsonRequest?.(i, e)) !== true)
    try {
      if (typeof fetch == "function") {
        await fetch(i, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(e) });
        return;
      }
    } catch {
      return;
    }
}
__name(postJson, "postJson");
