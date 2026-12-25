// patch 079-ticket-later
var ocLogin = (() => {
  let connect = null;
  let ticket = "";
  let screen = null;
  let windows = null;
  let localization = null;
  let wanted = false;
  let renderer = null;
  const pointer = { x: -1, y: -1, held: false };
  const follow = (event) => {
    if (!renderer) return;
    const box = renderer.canvas.getBoundingClientRect?.() ?? { left: 0, top: 0, width: 0, height: 0 };
    const scaleX = box.width && renderer.screen?.width ? renderer.screen.width / box.width : 1;
    const scaleY = box.height && renderer.screen?.height ? renderer.screen.height / box.height : 1;
    Object.assign(pointer, { x: (event.clientX - box.left) * scaleX, y: (event.clientY - box.top) * scaleY });
    if (event.type === "pointerdown") pointer.held = over();
    if (event.type === "pointerup") pointer.held = false;
    layer.prerender();
  };
  const over = () => {
    const desktop = windows?.getDesktop(1);
    for (let at = 0; at < (desktop?.numChildren ?? 0); at++) {
      const child = desktop.getChildAt(at);
      if (
        child.visible &&
        pointer.x >= child.x &&
        pointer.x < child.x + child.width &&
        pointer.y >= child.y &&
        pointer.y < child.y + child.height
      )
        return true;
    }
    return false;
  };
  const layer = {
    prerender() {
      if (!renderer) return;
      const style = renderer.canvas.style;
      const events = pointer.held || over() ? "" : "none";
      if (style.pointerEvents !== events) style.pointerEvents = events;
    },
  };
  const show = (shown) => {
    const found = getApplicationRenderer();
    if (!found) return;
    renderer = found;
    renderer.background.alpha = shown ? 1 : 0;
    if (screen) screen.visible = shown;
    Object.assign(renderer.canvas.style, {
      position: shown ? "" : "relative",
      zIndex: shown ? "" : "1000",
      pointerEvents: "",
    });
    for (const type of ["pointermove", "pointerdown", "pointerup"])
      shown ? removeEventListener(type, follow, true) : addEventListener(type, follow, true);
    shown ? renderer.runners.prerender.remove(layer) : renderer.runners.prerender.add(layer);
  };
  const load = () => {
    if (wanted)
      localization?.loadLocalizationFromURL(
        localization.getGameDataHashesUrl(),
        localization.getProperty("environment.id"),
      );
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
    wait(start, windowManager, localizationManager) {
      connect = start;
      windows = windowManager;
      localization = localizationManager;
      if (ticket) {
        show(true);
        return start(ticket);
      }
      load();
      show(false);
      ocLoading.say("Ready to play");
    },
    texts() {
      if (wanted) return;
      wanted = true;
      if (connect && !ticket) load();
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
