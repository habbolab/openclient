// patch 079-ticket-later
var ocLogin = (() => {
  let connect = null;
  let ticket = "";
  let screen = null;
  let windows = null;
  const pointer = { x: -1, y: -1, held: false };
  const follow = (event) => {
    Object.assign(pointer, { x: event.clientX, y: event.clientY });
    if (event.type === "pointerdown") pointer.held = over();
    if (event.type === "pointerup") pointer.held = false;
    layer.prerender();
  };
  const over = () => {
    const desktop = windows?.getDesktop(1);
    for (let at = 0; at < (desktop?.numChildren ?? 0); at++) {
      const child = desktop.getChildAt(at);
      if (child.visible && pointer.x >= child.x && pointer.x < child.x + child.width && pointer.y >= child.y && pointer.y < child.y + child.height) return true;
    }
    return false;
  };
  const layer = {
    prerender() {
      getApplicationRenderer().canvas.style.pointerEvents = pointer.held || over() ? "" : "none";
    },
  };
  const show = (shown) => {
    const renderer = getApplicationRenderer();
    if (!renderer) return;
    renderer.background.alpha = shown ? 1 : 0;
    if (screen) screen.visible = shown;
    Object.assign(renderer.canvas.style, { position: shown ? "" : "relative", zIndex: shown ? "" : "1000", pointerEvents: "" });
    for (const type of ["pointermove", "pointerdown", "pointerup"])
      shown ? removeEventListener(type, follow, true) : addEventListener(type, follow, true);
    shown ? renderer.runners.prerender.remove(layer) : renderer.runners.prerender.add(layer);
  };
  return {
    get waiting() {
      return Boolean(connect) && !ticket;
    },
    later: (session) => session?.ticket === "",
    screen(loadingScreen) {
      screen = loadingScreen;
      if (connect && !ticket) screen.visible = false;
    },
    wait(start, windowManager) {
      connect = start;
      windows = windowManager;
      if (ticket) {
        show(true);
        return start(ticket);
      }
      show(false);
      ocLoading.say("Ready to play");
    },
    login(given) {
      if (ticket || typeof given != "string" || !given) return false;
      ticket = given;
      if (connect) {
        show(true);
        connect(ticket);
      }
      return true;
    },
  };
})();
// end patch 079-ticket-later
