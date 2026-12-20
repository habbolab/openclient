var FederatedContainer;
var initFederatedContainer = __esm(() => {
  "use strict";

  initEventSystem();
  initFederatedEvent();
  FederatedContainer = {
    onclick: null,
    oncontextmenu: null,
    onmousedown: null,
    onmouseenter: null,
    onmouseleave: null,
    onmousemove: null,
    onglobalmousemove: null,
    onmouseout: null,
    onmouseover: null,
    onmouseup: null,
    onmouseupoutside: null,
    onpointercancel: null,
    onpointerdown: null,
    onpointerenter: null,
    onpointerleave: null,
    onpointermove: null,
    onglobalpointermove: null,
    onpointerout: null,
    onpointerover: null,
    onpointertap: null,
    onpointerup: null,
    onpointerupoutside: null,
    onrightclick: null,
    onrightdown: null,
    onrightup: null,
    onrightupoutside: null,
    ontap: null,
    ontouchcancel: null,
    ontouchend: null,
    ontouchendoutside: null,
    ontouchmove: null,
    onglobaltouchmove: null,
    ontouchstart: null,
    onwheel: null,
    get interactive() {
      return this.eventMode === "dynamic" || this.eventMode === "static";
    },
    set interactive(interactive) {
      this.eventMode = interactive ? "static" : "passive";
    },
    _internalEventMode: void 0,
    get eventMode() {
      return this._internalEventMode ?? EventSystemExport.defaultEventMode;
    },
    set eventMode(internalEventMode) {
      this._internalEventMode = internalEventMode;
    },
    isInteractive() {
      return this.eventMode === "static" || this.eventMode === "dynamic";
    },
    interactiveChildren: true,
    hitArea: null,
    addEventListener(type, listener, options) {
      let capture = (typeof options == "boolean" && options) || (typeof options == "object" && options.capture);
      let signal = typeof options == "object" ? options.signal : void 0;
      let once = typeof options == "object" ? options.once === true : false;
      let context = typeof listener == "function" ? void 0 : listener;
      type = capture ? `${type}capture` : type;
      let handler = typeof listener == "function" ? listener : listener.handleEvent;
      let container = this;
      if (signal) {
        signal.addEventListener("abort", () => {
          container.off(type, handler, context);
        });
      }
      if (once) {
        container.once(type, handler, context);
      } else {
        container.on(type, handler, context);
      }
    },
    removeEventListener(type, listener, options) {
      let capture = (typeof options == "boolean" && options) || (typeof options == "object" && options.capture);
      let context = typeof listener == "function" ? void 0 : listener;
      type = capture ? `${type}capture` : type;
      listener = typeof listener == "function" ? listener : listener.handleEvent;
      this.off(type, listener, context);
    },
    dispatchEvent(event) {
      if (!(event instanceof FederatedEvent))
        throw new Error("Container cannot propagate events outside of the Federated Events API");
      event.defaultPrevented = false;
      event.path = null;
      event.target = this;
      event.manager.dispatchEvent(event);
      return !event.defaultPrevented;
    },
  };
});
