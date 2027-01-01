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
