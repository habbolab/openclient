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
    set interactive(i) {
      this.eventMode = i ? "static" : "passive";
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
    addEventListener(i, e, t) {
      let r = (typeof t == "boolean" && t) || (typeof t == "object" && t.capture);
      let a = typeof t == "object" ? t.signal : void 0;
      let s = typeof t == "object" ? t.once === true : false;
      let o = typeof e == "function" ? void 0 : e;
      i = r ? `${i}capture` : i;
      let d = typeof e == "function" ? e : e.handleEvent;
      let c = this;
      if (a) {
        a.addEventListener("abort", () => {
          c.off(i, d, o);
        });
      }
      if (s) {
        c.once(i, d, o);
      } else {
        c.on(i, d, o);
      }
    },
    removeEventListener(i, e, t) {
      let r = (typeof t == "boolean" && t) || (typeof t == "object" && t.capture);
      let a = typeof e == "function" ? void 0 : e;
      i = r ? `${i}capture` : i;
      e = typeof e == "function" ? e : e.handleEvent;
      this.off(i, e, a);
    },
    dispatchEvent(i) {
      if (!(i instanceof FederatedEvent))
        throw new Error("Container cannot propagate events outside of the Federated Events API");
      i.defaultPrevented = false;
      i.path = null;
      i.target = this;
      i.manager.dispatchEvent(i);
      return !i.defaultPrevented;
    },
  };
});
