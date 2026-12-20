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
          set: __name((target, key, value) => {
            if (key === "globalMove") {
              this.rootBoundary.enableGlobalMoveEvents = value;
            }
            target[key] = value;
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
    init(options) {
      let { canvas: renderer, resolution: renderer2 } = this.renderer;
      this.setTargetElement(renderer);
      this.resolution = renderer2;
      EventSystem._defaultEventMode = options.eventMode ?? "passive";
      Object.assign(this.features, options.eventFeatures ?? {});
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
      let canUseDom = true;
      if (globalThis.OffscreenCanvas && this.domElement instanceof OffscreenCanvas) {
        canUseDom = false;
      }
      if (this._currentCursor === currentCursor) return;
      this._currentCursor = currentCursor;
      let cursorStyle = this.cursorStyles[currentCursor];
      if (cursorStyle)
        switch (typeof cursorStyle) {
          case "string":
            if (canUseDom) {
              this.domElement.style.cursor = cursorStyle;
            }
            break;
          case "function":
            cursorStyle(currentCursor);
            break;
          case "object":
            if (canUseDom) {
              Object.assign(this.domElement.style, cursorStyle);
            }
            break;
        }
      else if (
        canUseDom &&
        typeof currentCursor == "string" &&
        !Object.prototype.hasOwnProperty.call(this.cursorStyles, currentCursor)
      ) {
        this.domElement.style.cursor = currentCursor;
      }
    }
    get pointer() {
      return this._rootPointerEvent;
    }
    _onPointerDown(nativeEvent) {
      if (!this.features.click) return;
      this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
      let events = this._normalizeToPointerData(nativeEvent);
      if (
        this.autoPreventDefault &&
        events[0].isNormalized &&
        (nativeEvent.cancelable || !("cancelable" in nativeEvent))
      ) {
        nativeEvent.preventDefault();
      }
      for (let i = 0, length = events.length; i < length; i++) {
        let pointerData = events[i];
        let rootEvent = this._bootstrapEvent(this._rootPointerEvent, pointerData);
        this.rootBoundary.mapEvent(rootEvent);
      }
      this.setCursor(this.rootBoundary.cursor);
    }
    _onPointerMove(nativeEvent) {
      if (!this.features.move) return;
      this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
      EventsTicker.pointerMoved();
      let events = this._normalizeToPointerData(nativeEvent);
      for (let i = 0, length = events.length; i < length; i++) {
        let rootEvent = this._bootstrapEvent(this._rootPointerEvent, events[i]);
        this.rootBoundary.mapEvent(rootEvent);
      }
      this.setCursor(this.rootBoundary.cursor);
    }
    _onPointerUp(nativeEvent) {
      if (!this.features.click) return;
      this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
      let target = nativeEvent.target;
      if (nativeEvent.composedPath && nativeEvent.composedPath().length > 0) {
        target = nativeEvent.composedPath()[0];
      }
      let outsideSuffix = target !== this.domElement ? "outside" : "";
      let events = this._normalizeToPointerData(nativeEvent);
      for (let i = 0, length = events.length; i < length; i++) {
        let rootEvent = this._bootstrapEvent(this._rootPointerEvent, events[i]);
        rootEvent.type += outsideSuffix;
        this.rootBoundary.mapEvent(rootEvent);
      }
      this.setCursor(this.rootBoundary.cursor);
    }
    _onPointerOverOut(nativeEvent) {
      if (!this.features.click) return;
      this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
      let events = this._normalizeToPointerData(nativeEvent);
      for (let i = 0, length = events.length; i < length; i++) {
        let rootEvent = this._bootstrapEvent(this._rootPointerEvent, events[i]);
        this.rootBoundary.mapEvent(rootEvent);
      }
      this.setCursor(this.rootBoundary.cursor);
    }
    _onContextMenu(nativeEvent) {
      if (!this.features.click) return;
      this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
      let events = this._normalizeToPointerData(nativeEvent);
      for (let i = 0, length = events.length; i < length; i++) {
        let rootEvent = this._bootstrapEvent(this._rootContextMenuEvent, events[i]);
        this.rootBoundary.mapEvent(rootEvent);
      }
      this.setCursor(this.rootBoundary.cursor);
    }
    onWheel(event) {
      if (!this.features.wheel) return;
      let rootEvent = this.normalizeWheelEvent(event);
      this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
      this.rootBoundary.mapEvent(rootEvent);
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
    mapPositionToPoint(point, clientX, clientY) {
      let rect = this.domElement.isConnected
        ? this.domElement.getBoundingClientRect()
        : { x: 0, y: 0, width: this.domElement.width, height: this.domElement.height, left: 0, top: 0 };
      let scale = 1 / this.resolution;
      point.x = (clientX - rect.left) * (this.domElement.width / rect.width) * scale;
      point.y = (clientY - rect.top) * (this.domElement.height / rect.height) * scale;
    }
    _normalizeToPointerData(event) {
      let normalized = [];
      if (this.supportsTouchEvents && event instanceof TouchEvent)
        for (let i = 0, length = event.changedTouches.length; i < length; i++) {
          let touch = event.changedTouches[i];
          if (typeof touch.button > "u") {
            touch.button = 0;
          }
          if (typeof touch.buttons > "u") {
            touch.buttons = 1;
          }
          if (typeof touch.isPrimary > "u") {
            touch.isPrimary = event.touches.length === 1 && event.type === "touchstart";
          }
          if (typeof touch.width > "u") {
            touch.width = touch.radiusX || 1;
          }
          if (typeof touch.height > "u") {
            touch.height = touch.radiusY || 1;
          }
          if (typeof touch.tiltX > "u") {
            touch.tiltX = 0;
          }
          if (typeof touch.tiltY > "u") {
            touch.tiltY = 0;
          }
          if (typeof touch.pointerType > "u") {
            touch.pointerType = "touch";
          }
          if (typeof touch.pointerId > "u") {
            touch.pointerId = touch.identifier || 0;
          }
          if (typeof touch.pressure > "u") {
            touch.pressure = touch.force || 0.5;
          }
          if (typeof touch.twist > "u") {
            touch.twist = 0;
          }
          if (typeof touch.tangentialPressure > "u") {
            touch.tangentialPressure = 0;
          }
          if (typeof touch.layerX > "u") {
            touch.layerX = touch.offsetX = touch.clientX;
          }
          if (typeof touch.layerY > "u") {
            touch.layerY = touch.offsetY = touch.clientY;
          }
          touch.isNormalized = true;
          touch.type = event.type;
          touch.altKey ?? (touch.altKey = event.altKey);
          touch.ctrlKey ?? (touch.ctrlKey = event.ctrlKey);
          touch.metaKey ?? (touch.metaKey = event.metaKey);
          touch.shiftKey ?? (touch.shiftKey = event.shiftKey);
          normalized.push(touch);
        }
      else if (
        !globalThis.MouseEvent ||
        (event instanceof MouseEvent && (!this.supportsPointerEvents || !(event instanceof globalThis.PointerEvent)))
      ) {
        let mouseEvent = event;
        if (typeof mouseEvent.isPrimary > "u") {
          mouseEvent.isPrimary = true;
        }
        if (typeof mouseEvent.width > "u") {
          mouseEvent.width = 1;
        }
        if (typeof mouseEvent.height > "u") {
          mouseEvent.height = 1;
        }
        if (typeof mouseEvent.tiltX > "u") {
          mouseEvent.tiltX = 0;
        }
        if (typeof mouseEvent.tiltY > "u") {
          mouseEvent.tiltY = 0;
        }
        if (typeof mouseEvent.pointerType > "u") {
          mouseEvent.pointerType = "mouse";
        }
        if (typeof mouseEvent.pointerId > "u") {
          mouseEvent.pointerId = MOUSE_POINTER_ID;
        }
        if (typeof mouseEvent.pressure > "u") {
          mouseEvent.pressure = 0.5;
        }
        if (typeof mouseEvent.twist > "u") {
          mouseEvent.twist = 0;
        }
        if (typeof mouseEvent.tangentialPressure > "u") {
          mouseEvent.tangentialPressure = 0;
        }
        mouseEvent.isNormalized = true;
        normalized.push(mouseEvent);
      } else normalized.push(event);
      return normalized;
    }
    normalizeWheelEvent(nativeEvent) {
      let rootWheelEvent = this._rootWheelEvent;
      this._transferMouseData(rootWheelEvent, nativeEvent);
      rootWheelEvent.deltaX = nativeEvent.deltaX;
      rootWheelEvent.deltaY = nativeEvent.deltaY;
      rootWheelEvent.deltaZ = nativeEvent.deltaZ;
      rootWheelEvent.deltaMode = nativeEvent.deltaMode;
      this.mapPositionToPoint(rootWheelEvent.screen, nativeEvent.clientX, nativeEvent.clientY);
      rootWheelEvent.global.copyFrom(rootWheelEvent.screen);
      rootWheelEvent.offset.copyFrom(rootWheelEvent.screen);
      rootWheelEvent.nativeEvent = nativeEvent;
      rootWheelEvent.type = nativeEvent.type;
      return rootWheelEvent;
    }
    _bootstrapEvent(rootEvent, nativeEvent) {
      rootEvent.originalEvent = null;
      rootEvent.nativeEvent = nativeEvent;
      rootEvent.pointerId = nativeEvent.pointerId;
      rootEvent.width = nativeEvent.width;
      rootEvent.height = nativeEvent.height;
      rootEvent.isPrimary = nativeEvent.isPrimary;
      rootEvent.pointerType = nativeEvent.pointerType;
      rootEvent.pressure = nativeEvent.pressure;
      rootEvent.tangentialPressure = nativeEvent.tangentialPressure;
      rootEvent.tiltX = nativeEvent.tiltX;
      rootEvent.tiltY = nativeEvent.tiltY;
      rootEvent.twist = nativeEvent.twist;
      this._transferMouseData(rootEvent, nativeEvent);
      this.mapPositionToPoint(rootEvent.screen, nativeEvent.clientX, nativeEvent.clientY);
      rootEvent.global.copyFrom(rootEvent.screen);
      rootEvent.offset.copyFrom(rootEvent.screen);
      rootEvent.isTrusted = nativeEvent.isTrusted;
      if (rootEvent.type === "pointerleave") {
        rootEvent.type = "pointerout";
      }
      if (rootEvent.type.startsWith("mouse")) {
        rootEvent.type = rootEvent.type.replace("mouse", "pointer");
      }
      if (rootEvent.type.startsWith("touch")) {
        rootEvent.type = TOUCH_TO_POINTER[rootEvent.type] || rootEvent.type;
      }
      return rootEvent;
    }
    _transferMouseData(target, source) {
      target.isTrusted = source.isTrusted;
      target.srcElement = source.srcElement;
      target.timeStamp = performance.now();
      target.type = source.type;
      target.altKey = source.altKey;
      target.button = source.button;
      target.buttons = source.buttons;
      target.client.x = source.clientX;
      target.client.y = source.clientY;
      target.ctrlKey = source.ctrlKey;
      target.metaKey = source.metaKey;
      target.movement.x = source.movementX;
      target.movement.y = source.movementY;
      target.page.x = source.pageX;
      target.page.y = source.pageY;
      target.relatedTarget = null;
      target.shiftKey = source.shiftKey;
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
