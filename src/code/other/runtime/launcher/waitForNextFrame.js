async function waitForNextFrame() {
  if (typeof requestAnimationFrame == "function") {
    await new Promise((resolveFrame) => {
      requestAnimationFrame(() => resolveFrame());
    });
    return;
  }
  await new Promise((resolveTimeout) => {
    setTimeout(resolveTimeout, 0);
  });
}
__name(waitForNextFrame, "waitForNextFrame");
async function postJson(url, payload) {
  if ((await getAirDesktopHost()?.requestBridge?.postJsonRequest?.(url, payload)) !== true)
    try {
      if (typeof fetch == "function") {
        await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        return;
      }
    } catch {
      return;
    }
}
__name(postJson, "postJson");
