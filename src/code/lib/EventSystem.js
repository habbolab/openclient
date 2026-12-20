var MOUSE_POINTER_ID;
var TOUCH_TO_POINTER;
var EventSystem;
var EventSystemExport;
var initEventSystem = __esm(() => {
  "use strict";

  initExtensions();
  initEventBoundary();
  initEventsTicker();
  initFederatedPointerEvent();
  initFederatedWheelEvent();
  MOUSE_POINTER_ID = 1;
  TOUCH_TO_POINTER = {
    touchstart: "pointerdown",
    touchend: "pointerup",
    touchendoutside: "pointerupoutside",
    touchmove: "pointermove",
    touchcancel: "pointercancel",
  };
  EventSystem = class EventSystem {
    static {
      __name(this, "_EventSystem");
    }
    constructor(renderer) {
      this.supportsTouchEvents = "ontouchstart" in globalThis;
      this.supportsPointerEvents = !!globalThis.PointerEvent;
      this.domElement = null;
      this.resolution = 1;
      this.renderer = renderer;
      this.rootBoundary = new EventBoundary(null);
      EventsTicker.init(this);
      this.autoPreventDefault = true;
      this._eventsAdded = false;
      this._rootPointerEvent = new FederatedPointerEvent(null);
      this._rootWheelEvent = new FederatedWheelEvent(null);
      this._rootContextMenuEvent = new FederatedPointerEvent(null);
      this.cursorStyles = { default: "inherit", pointer: "pointer" };
      this.features = new Proxy(
        { ...EventSystem.defaultEventFeatures },
        {
          set: __name((t, r, a) => {
            if (r === "globalMove") {
              this.rootBoundary.enableGlobalMoveEvents = a;
            }
            t[r] = a;
            return true;
          }, "set"),
        },
      );
      this._onPointerDown = this._onPointerDown.bind(this);
      this._onPointerMove = this._onPointerMove.bind(this);
      this._onPointerUp = this._onPointerUp.bind(this);
      this._onPointerOverOut = this._onPointerOverOut.bind(this);
      this._onContextMenu = this._onContextMenu.bind(this);
      this.onWheel = this.onWheel.bind(this);
    }
    static get defaultEventMode() {
      return this._defaultEventMode;
    }
    init(e) {
      let { canvas: renderer, resolution: renderer2 } = this.renderer;
      this.setTargetElement(renderer);
      this.resolution = renderer2;
      EventSystem._defaultEventMode = e.eventMode ?? "passive";
      Object.assign(this.features, e.eventFeatures ?? {});
      this.rootBoundary.enableGlobalMoveEvents = this.features.globalMove;
    }
    resolutionChange(resolution) {
      this.resolution = resolution;
    }
    destroy() {
      EventsTicker.destroy();
      this.setTargetElement(null);
      this.renderer = null;
      this._currentCursor = null;
    }
    setCursor(currentCursor) {
      if (!currentCursor) {
        currentCursor = "default";
      }
      let t = true;
      if (globalThis.OffscreenCanvas && this.domElement instanceof OffscreenCanvas) {
        t = false;
      }
      if (this._currentCursor === currentCursor) return;
      this._currentCursor = currentCursor;
      let r = this.cursorStyles[currentCursor];
      if (r)
        switch (typeof r) {
          case "string":
            if (t) {
              this.domElement.style.cursor = r;
            }
            break;
          case "function":
            r(currentCursor);
            break;
          case "object":
            if (t) {
              Object.assign(this.domElement.style, r);
            }
            break;
        }
      else if (
        t &&
        typeof currentCursor == "string" &&
        !Object.prototype.hasOwnProperty.call(this.cursorStyles, currentCursor)
      ) {
        this.domElement.style.cursor = currentCursor;
      }
    }
    get pointer() {
      return this._rootPointerEvent;
    }
    _onPointerDown(e) {
      if (!this.features.click) return;
      this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
      let t = this._normalizeToPointerData(e);
      if (this.autoPreventDefault && t[0].isNormalized && (e.cancelable || !("cancelable" in e))) {
        e.preventDefault();
      }
      for (let i = 0, length = t.length; i < length; i++) {
        let s = t[i];
        let o = this._bootstrapEvent(this._rootPointerEvent, s);
        this.rootBoundary.mapEvent(o);
      }
      this.setCursor(this.rootBoundary.cursor);
    }
    _onPointerMove(e) {
      if (!this.features.move) return;
      this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
      EventsTicker.pointerMoved();
      let t = this._normalizeToPointerData(e);
      for (let i = 0, length = t.length; i < length; i++) {
        let s = this._bootstrapEvent(this._rootPointerEvent, t[i]);
        this.rootBoundary.mapEvent(s);
      }
      this.setCursor(this.rootBoundary.cursor);
    }
    _onPointerUp(e) {
      if (!this.features.click) return;
      this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
      let t = e.target;
      if (e.composedPath && e.composedPath().length > 0) {
        t = e.composedPath()[0];
      }
      let r = t !== this.domElement ? "outside" : "";
      let a = this._normalizeToPointerData(e);
      for (let i = 0, length = a.length; i < length; i++) {
        let d = this._bootstrapEvent(this._rootPointerEvent, a[i]);
        d.type += r;
        this.rootBoundary.mapEvent(d);
      }
      this.setCursor(this.rootBoundary.cursor);
    }
    _onPointerOverOut(e) {
      if (!this.features.click) return;
      this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
      let t = this._normalizeToPointerData(e);
      for (let i = 0, length = t.length; i < length; i++) {
        let s = this._bootstrapEvent(this._rootPointerEvent, t[i]);
        this.rootBoundary.mapEvent(s);
      }
      this.setCursor(this.rootBoundary.cursor);
    }
    _onContextMenu(e) {
      if (!this.features.click) return;
      this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
      let t = this._normalizeToPointerData(e);
      for (let i = 0, length = t.length; i < length; i++) {
        let s = this._bootstrapEvent(this._rootContextMenuEvent, t[i]);
        this.rootBoundary.mapEvent(s);
      }
      this.setCursor(this.rootBoundary.cursor);
    }
    onWheel(event) {
      if (!this.features.wheel) return;
      let t = this.normalizeWheelEvent(event);
      this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
      this.rootBoundary.mapEvent(t);
    }
    setTargetElement(domElement) {
      this._removeEvents();
      this.domElement = domElement;
      EventsTicker.domElement = domElement;
      this._addEvents();
    }
    _addEvents() {
      if (this._eventsAdded || !this.domElement) return;
      EventsTicker.addTickerListener();
      let style = this.domElement.style;
      if (style) {
        if (globalThis.navigator.msPointerEnabled) {
          style.msContentZooming = "none";
          style.msTouchAction = "none";
        } else {
          if (this.supportsPointerEvents) {
            style.touchAction = "none";
          }
        }
      }
      if (this.supportsPointerEvents) {
        globalThis.document.addEventListener("pointermove", this._onPointerMove, true);
        this.domElement.addEventListener("pointerdown", this._onPointerDown, true);
        this.domElement.addEventListener("pointerleave", this._onPointerOverOut, true);
        this.domElement.addEventListener("pointerover", this._onPointerOverOut, true);
        globalThis.addEventListener("pointerup", this._onPointerUp, true);
      } else {
        globalThis.document.addEventListener("mousemove", this._onPointerMove, true);
        this.domElement.addEventListener("mousedown", this._onPointerDown, true);
        this.domElement.addEventListener("mouseout", this._onPointerOverOut, true);
        this.domElement.addEventListener("mouseover", this._onPointerOverOut, true);
        globalThis.addEventListener("mouseup", this._onPointerUp, true);
        if (this.supportsTouchEvents) {
          this.domElement.addEventListener("touchstart", this._onPointerDown, true);
          this.domElement.addEventListener("touchend", this._onPointerUp, true);
          this.domElement.addEventListener("touchmove", this._onPointerMove, true);
        }
      }
      this.domElement.addEventListener("wheel", this.onWheel, { passive: true, capture: true });
      this.domElement.addEventListener("contextmenu", this._onContextMenu, true);
      this._eventsAdded = true;
    }
    _removeEvents() {
      if (!this._eventsAdded || !this.domElement) return;
      EventsTicker.removeTickerListener();
      let style = this.domElement.style;
      if (style) {
        if (globalThis.navigator.msPointerEnabled) {
          style.msContentZooming = "";
          style.msTouchAction = "";
        } else {
          if (this.supportsPointerEvents) {
            style.touchAction = "";
          }
        }
      }
      if (this.supportsPointerEvents) {
        globalThis.document.removeEventListener("pointermove", this._onPointerMove, true);
        this.domElement.removeEventListener("pointerdown", this._onPointerDown, true);
        this.domElement.removeEventListener("pointerleave", this._onPointerOverOut, true);
        this.domElement.removeEventListener("pointerover", this._onPointerOverOut, true);
        globalThis.removeEventListener("pointerup", this._onPointerUp, true);
      } else {
        globalThis.document.removeEventListener("mousemove", this._onPointerMove, true);
        this.domElement.removeEventListener("mousedown", this._onPointerDown, true);
        this.domElement.removeEventListener("mouseout", this._onPointerOverOut, true);
        this.domElement.removeEventListener("mouseover", this._onPointerOverOut, true);
        globalThis.removeEventListener("mouseup", this._onPointerUp, true);
        if (this.supportsTouchEvents) {
          this.domElement.removeEventListener("touchstart", this._onPointerDown, true);
          this.domElement.removeEventListener("touchend", this._onPointerUp, true);
          this.domElement.removeEventListener("touchmove", this._onPointerMove, true);
        }
      }
      this.domElement.removeEventListener("wheel", this.onWheel, true);
      this.domElement.removeEventListener("contextmenu", this._onContextMenu, true);
      this.domElement = null;
      this._eventsAdded = false;
    }
    mapPositionToPoint(e, t, r) {
      let a = this.domElement.isConnected
        ? this.domElement.getBoundingClientRect()
        : { x: 0, y: 0, width: this.domElement.width, height: this.domElement.height, left: 0, top: 0 };
      let s = 1 / this.resolution;
      e.x = (t - a.left) * (this.domElement.width / a.width) * s;
      e.y = (r - a.top) * (this.domElement.height / a.height) * s;
    }
    _normalizeToPointerData(e) {
      let t = [];
      if (this.supportsTouchEvents && e instanceof TouchEvent)
        for (let i = 0, length = e.changedTouches.length; i < length; i++) {
          let s = e.changedTouches[i];
          if (typeof s.button > "u") {
            s.button = 0;
          }
          if (typeof s.buttons > "u") {
            s.buttons = 1;
          }
          if (typeof s.isPrimary > "u") {
            s.isPrimary = e.touches.length === 1 && e.type === "touchstart";
          }
          if (typeof s.width > "u") {
            s.width = s.radiusX || 1;
          }
          if (typeof s.height > "u") {
            s.height = s.radiusY || 1;
          }
          if (typeof s.tiltX > "u") {
            s.tiltX = 0;
          }
          if (typeof s.tiltY > "u") {
            s.tiltY = 0;
          }
          if (typeof s.pointerType > "u") {
            s.pointerType = "touch";
          }
          if (typeof s.pointerId > "u") {
            s.pointerId = s.identifier || 0;
          }
          if (typeof s.pressure > "u") {
            s.pressure = s.force || 0.5;
          }
          if (typeof s.twist > "u") {
            s.twist = 0;
          }
          if (typeof s.tangentialPressure > "u") {
            s.tangentialPressure = 0;
          }
          if (typeof s.layerX > "u") {
            s.layerX = s.offsetX = s.clientX;
          }
          if (typeof s.layerY > "u") {
            s.layerY = s.offsetY = s.clientY;
          }
          s.isNormalized = true;
          s.type = e.type;
          s.altKey ?? (s.altKey = e.altKey);
          s.ctrlKey ?? (s.ctrlKey = e.ctrlKey);
          s.metaKey ?? (s.metaKey = e.metaKey);
          s.shiftKey ?? (s.shiftKey = e.shiftKey);
          t.push(s);
        }
      else if (
        !globalThis.MouseEvent ||
        (e instanceof MouseEvent && (!this.supportsPointerEvents || !(e instanceof globalThis.PointerEvent)))
      ) {
        let r = e;
        if (typeof r.isPrimary > "u") {
          r.isPrimary = true;
        }
        if (typeof r.width > "u") {
          r.width = 1;
        }
        if (typeof r.height > "u") {
          r.height = 1;
        }
        if (typeof r.tiltX > "u") {
          r.tiltX = 0;
        }
        if (typeof r.tiltY > "u") {
          r.tiltY = 0;
        }
        if (typeof r.pointerType > "u") {
          r.pointerType = "mouse";
        }
        if (typeof r.pointerId > "u") {
          r.pointerId = MOUSE_POINTER_ID;
        }
        if (typeof r.pressure > "u") {
          r.pressure = 0.5;
        }
        if (typeof r.twist > "u") {
          r.twist = 0;
        }
        if (typeof r.tangentialPressure > "u") {
          r.tangentialPressure = 0;
        }
        r.isNormalized = true;
        t.push(r);
      } else t.push(e);
      return t;
    }
    normalizeWheelEvent(e) {
      let rootWheelEvent = this._rootWheelEvent;
      this._transferMouseData(rootWheelEvent, e);
      rootWheelEvent.deltaX = e.deltaX;
      rootWheelEvent.deltaY = e.deltaY;
      rootWheelEvent.deltaZ = e.deltaZ;
      rootWheelEvent.deltaMode = e.deltaMode;
      this.mapPositionToPoint(rootWheelEvent.screen, e.clientX, e.clientY);
      rootWheelEvent.global.copyFrom(rootWheelEvent.screen);
      rootWheelEvent.offset.copyFrom(rootWheelEvent.screen);
      rootWheelEvent.nativeEvent = e;
      rootWheelEvent.type = e.type;
      return rootWheelEvent;
    }
    _bootstrapEvent(e, t) {
      e.originalEvent = null;
      e.nativeEvent = t;
      e.pointerId = t.pointerId;
      e.width = t.width;
      e.height = t.height;
      e.isPrimary = t.isPrimary;
      e.pointerType = t.pointerType;
      e.pressure = t.pressure;
      e.tangentialPressure = t.tangentialPressure;
      e.tiltX = t.tiltX;
      e.tiltY = t.tiltY;
      e.twist = t.twist;
      this._transferMouseData(e, t);
      this.mapPositionToPoint(e.screen, t.clientX, t.clientY);
      e.global.copyFrom(e.screen);
      e.offset.copyFrom(e.screen);
      e.isTrusted = t.isTrusted;
      if (e.type === "pointerleave") {
        e.type = "pointerout";
      }
      if (e.type.startsWith("mouse")) {
        e.type = e.type.replace("mouse", "pointer");
      }
      if (e.type.startsWith("touch")) {
        e.type = TOUCH_TO_POINTER[e.type] || e.type;
      }
      return e;
    }
    _transferMouseData(e, t) {
      e.isTrusted = t.isTrusted;
      e.srcElement = t.srcElement;
      e.timeStamp = performance.now();
      e.type = t.type;
      e.altKey = t.altKey;
      e.button = t.button;
      e.buttons = t.buttons;
      e.client.x = t.clientX;
      e.client.y = t.clientY;
      e.ctrlKey = t.ctrlKey;
      e.metaKey = t.metaKey;
      e.movement.x = t.movementX;
      e.movement.y = t.movementY;
      e.page.x = t.pageX;
      e.page.y = t.pageY;
      e.relatedTarget = null;
      e.shiftKey = t.shiftKey;
    }
  };
  EventSystem.extension = {
    name: "events",
    type: [ExtensionType.WebGLSystem, ExtensionType.CanvasSystem, ExtensionType.WebGPUSystem],
    priority: -1,
  };
  EventSystem.defaultEventFeatures = { move: true, globalMove: true, click: true, wheel: true };
  EventSystemExport = EventSystem;
});
