var KEY_CODE_TAB;
var DIV_TOUCH_SIZE;
var DIV_TOUCH_POS_X;
var DIV_TOUCH_POS_Y;
var DIV_TOUCH_ZINDEX;
var DIV_HOOK_SIZE;
var DIV_HOOK_POS_X;
var DIV_HOOK_POS_Y;
var DIV_HOOK_ZINDEX;
var AccessibilitySystem;
var AccessibilitySystemExport;
var initAccessibilitySystem = __esm(() => {
  "use strict";

  initCanvasObserver();
  initFederatedEvent();
  initExtensions();
  initIsMobileDevice();
  initRemoveItems();
  KEY_CODE_TAB = 9;
  DIV_TOUCH_SIZE = 100;
  DIV_TOUCH_POS_X = 0;
  DIV_TOUCH_POS_Y = 0;
  DIV_TOUCH_ZINDEX = 2;
  DIV_HOOK_SIZE = 1;
  DIV_HOOK_POS_X = -1e3;
  DIV_HOOK_POS_Y = -1e3;
  DIV_HOOK_ZINDEX = 2;
  AccessibilitySystem = class AccessibilitySystem {
    static {
      __name(this, "_AccessibilitySystem");
    }
    constructor(renderer, mobileInfo = isMobileInfo) {
      this._mobileInfo = mobileInfo;
      this.debug = false;
      this._activateOnTab = true;
      this._deactivateOnMouseMove = true;
      this._isActive = false;
      this._isMobileAccessibility = false;
      this._div = null;
      this._pools = {};
      this._renderId = 0;
      this._children = [];
      this._androidUpdateCount = 0;
      this._androidUpdateFrequency = 500;
      this._isRunningTests = false;
      this._boundOnKeyDown = this._onKeyDown.bind(this);
      this._boundOnMouseMove = this._onMouseMove.bind(this);
      this._hookDiv = null;
      if (mobileInfo.tablet || mobileInfo.phone) {
        this._createTouchHook();
      }
      this._renderer = renderer;
    }
    get isActive() {
      return this._isActive;
    }
    get isMobileAccessibility() {
      return this._isMobileAccessibility;
    }
    get hookDiv() {
      return this._hookDiv;
    }
    get div() {
      return this._div;
    }
    _createTouchHook() {
      let element = document.createElement("button");
      element.style.width = `${DIV_HOOK_SIZE}px`;
      element.style.height = `${DIV_HOOK_SIZE}px`;
      element.style.position = "absolute";
      element.style.top = `${DIV_HOOK_POS_X}px`;
      element.style.left = `${DIV_HOOK_POS_Y}px`;
      element.style.zIndex = DIV_HOOK_ZINDEX.toString();
      element.style.backgroundColor = "#FF0000";
      element.title = "select to enable accessibility for this content";
      element.addEventListener("focus", () => {
        this._isMobileAccessibility = true;
        this._activate();
        this._destroyTouchHook();
      });
      document.body.appendChild(element);
      this._hookDiv = element;
    }
    _destroyTouchHook() {
      if (this._hookDiv) {
        document.body.removeChild(this._hookDiv);
        this._hookDiv = null;
      }
    }
    _activate() {
      if (this._isActive) return;
      this._isActive = true;
      if (!this._div) {
        this._div = document.createElement("div");
        this._div.style.position = "absolute";
        this._div.style.top = `${DIV_TOUCH_POS_X}px`;
        this._div.style.left = `${DIV_TOUCH_POS_Y}px`;
        this._div.style.pointerEvents = "none";
        this._div.style.zIndex = DIV_TOUCH_ZINDEX.toString();
        this._canvasObserver = new CanvasObserver({ domElement: this._div, renderer: this._renderer });
      }
      if (this._deactivateOnMouseMove) {
        globalThis.document.addEventListener("mousemove", this._boundOnMouseMove, true);
      }
      let canvas = this._renderer.view.canvas;
      if (canvas.parentNode) {
        this._canvasObserver.ensureAttached();
        this._initAccessibilitySetup();
      } else {
        let mutationObserver = new MutationObserver(() => {
          if (canvas.parentNode) {
            mutationObserver.disconnect();
            this._canvasObserver.ensureAttached();
            this._initAccessibilitySetup();
          }
        });
        mutationObserver.observe(document.body, { childList: true, subtree: true });
      }
    }
    _initAccessibilitySetup() {
      this._renderer.runners.postrender.add(this);
      if (this._renderer.lastObjectRendered) {
        this._updateAccessibleObjects(this._renderer.lastObjectRendered);
      }
    }
    _deactivate() {
      if (!(!this._isActive || this._isMobileAccessibility)) {
        this._isActive = false;
        globalThis.document.removeEventListener("mousemove", this._boundOnMouseMove, true);
        this._renderer.runners.postrender.remove(this);
        for (let e of this._children) {
          if (e._accessibleDiv?.parentNode) {
            e._accessibleDiv.parentNode.removeChild(e._accessibleDiv);
            e._accessibleDiv = null;
          }
          e._accessibleActive = false;
        }
        for (let e in this._pools) {
          this._pools[e].forEach((r) => {
            if (r.parentNode) {
              r.parentNode.removeChild(r);
            }
          });
          delete this._pools[e];
        }
        if (this._div?.parentNode) {
          this._div.parentNode.removeChild(this._div);
        }
        this._pools = {};
        this._children = [];
      }
    }
    _updateAccessibleObjects(e) {
      if (!e.visible || !e.accessibleChildren) return;
      if (e.accessible) {
        if (!e._accessibleActive) {
          this._addChild(e);
        }
        e._renderId = this._renderId;
      }
      let children = e.children;
      if (children) for (let i = 0; i < children.length; i++) this._updateAccessibleObjects(children[i]);
    }
    init(e) {
      let r = { accessibilityOptions: { ...AccessibilitySystem.defaultOptions, ...(e?.accessibilityOptions || {}) } };
      this.debug = r.accessibilityOptions.debug;
      this._activateOnTab = r.accessibilityOptions.activateOnTab;
      this._deactivateOnMouseMove = r.accessibilityOptions.deactivateOnMouseMove;
      if (this._activateOnTab) {
        globalThis.addEventListener("keydown", this._boundOnKeyDown, false);
      }
      if (r.accessibilityOptions.enabledByDefault) {
        this._activate();
      }
      this._renderer.runners.postrender.remove(this);
    }
    postrender() {
      let e = performance.now();
      if (
        (this._mobileInfo.android.device && e < this._androidUpdateCount) ||
        ((this._androidUpdateCount = e + this._androidUpdateFrequency),
        (!this._renderer.renderingToScreen || !this._renderer.view.canvas) && !this._isRunningTests)
      )
        return;
      let t = new Set();
      if (this._renderer.lastObjectRendered) {
        this._updateAccessibleObjects(this._renderer.lastObjectRendered);
        for (let r of this._children)
          if (r._renderId === this._renderId) {
            t.add(this._children.indexOf(r));
          }
      }
      for (let i = this._children.length - 1; i >= 0; i--) {
        let a = this._children[i];
        if (!t.has(i)) {
          if (a._accessibleDiv && a._accessibleDiv.parentNode) {
            a._accessibleDiv.parentNode.removeChild(a._accessibleDiv);
            this._getPool(a.accessibleType).push(a._accessibleDiv);
            a._accessibleDiv = null;
          }
          a._accessibleActive = false;
          removeItems(this._children, i, 1);
        }
      }
      if (this._renderer.renderingToScreen) {
        this._canvasObserver.ensureAttached();
      }
      for (let i = 0; i < this._children.length; i++) {
        let a = this._children[i];
        if (!a._accessibleActive || !a._accessibleDiv) continue;
        let accessibleDiv = a._accessibleDiv;
        let hitArea = a.hitArea || a.getBounds().rectangle;
        if (a.hitArea) {
          let worldTransform = a.worldTransform;
          accessibleDiv.style.left = `${worldTransform.tx + hitArea.x * worldTransform.a}px`;
          accessibleDiv.style.top = `${worldTransform.ty + hitArea.y * worldTransform.d}px`;
          accessibleDiv.style.width = `${hitArea.width * worldTransform.a}px`;
          accessibleDiv.style.height = `${hitArea.height * worldTransform.d}px`;
        } else {
          this._capHitArea(hitArea);
          accessibleDiv.style.left = `${hitArea.x}px`;
          accessibleDiv.style.top = `${hitArea.y}px`;
          accessibleDiv.style.width = `${hitArea.width}px`;
          accessibleDiv.style.height = `${hitArea.height}px`;
        }
      }
      this._renderId++;
    }
    _updateDebugHTML(e) {
      e.innerHTML = `type: ${e.type}</br> title : ${e.title}</br> tabIndex: ${e.tabIndex}`;
    }
    _capHitArea(e) {
      if (e.x < 0) {
        e.width += e.x;
        e.x = 0;
      }
      if (e.y < 0) {
        e.height += e.y;
        e.y = 0;
      }
      let { width: renderer, height: renderer2 } = this._renderer;
      if (e.x + e.width > renderer) {
        e.width = renderer - e.x;
      }
      if (e.y + e.height > renderer2) {
        e.height = renderer2 - e.y;
      }
    }
    _addChild(e) {
      let r = this._getPool(e.accessibleType).pop();
      if (r) {
        r.innerHTML = "";
        r.removeAttribute("title");
        r.removeAttribute("aria-label");
        r.tabIndex = 0;
      } else {
        if (e.accessibleType === "button") {
          r = document.createElement("button");
          if (!this.debug) {
            r.style.color = "transparent";
          }
        } else {
          r = document.createElement(e.accessibleType);
          r.style.cssText = `
                        color: transparent;
                        pointer-events: none;
                        padding: 0;
                        margin: 0;
                        border: 0;
                        outline: 0;
                        background: transparent;
                        box-sizing: border-box;
                        user-select: none;
                        -webkit-user-select: none;
                        -moz-user-select: none;
                        -ms-user-select: none;
                    `;
        }
        r.style.width = `${DIV_TOUCH_SIZE}px`;
        r.style.height = `${DIV_TOUCH_SIZE}px`;
        r.style.backgroundColor = this.debug ? "rgba(255,255,255,0.5)" : "transparent";
        r.style.position = "absolute";
        r.style.zIndex = DIV_TOUCH_ZINDEX.toString();
        r.style.borderStyle = "none";
        if (navigator.userAgent.toLowerCase().includes("chrome")) {
          r.setAttribute("aria-live", "off");
        } else {
          r.setAttribute("aria-live", "polite");
        }
        if (navigator.userAgent.match(/rv:.*Gecko\//)) {
          r.setAttribute("aria-relevant", "additions");
        } else {
          r.setAttribute("aria-relevant", "text");
        }
        r.addEventListener("click", this._onClick.bind(this));
        r.addEventListener("focus", this._onFocus.bind(this));
        r.addEventListener("focusout", this._onFocusOut.bind(this));
      }
      r.style.pointerEvents = e.accessiblePointerEvents;
      r.type = e.accessibleType;
      if (e.accessibleText) {
        r.innerText = e.accessibleText;
      }
      if (e.accessibleTitle && e.accessibleTitle !== null) {
        r.title = e.accessibleTitle;
      } else {
        if (!e.accessibleHint || e.accessibleHint === null) {
          r.title = `container ${e.tabIndex}`;
        }
      }
      if (e.accessibleHint && e.accessibleHint !== null) {
        r.setAttribute("aria-label", e.accessibleHint);
      }
      if (e.interactive) {
        r.tabIndex = e.tabIndex;
      } else {
        r.tabIndex = 0;
      }
      if (this.debug) {
        this._updateDebugHTML(r);
      }
      e._accessibleActive = true;
      e._accessibleDiv = r;
      r.container = e;
      this._children.push(e);
      this._div.appendChild(e._accessibleDiv);
    }
    _dispatchEvent(e, t) {
      let { container: target } = e.target;
      let rootBoundary = this._renderer.events.rootBoundary;
      let s = Object.assign(new FederatedEvent(rootBoundary), { target });
      rootBoundary.rootTarget = this._renderer.lastObjectRendered;
      t.forEach((o) => rootBoundary.dispatchEvent(s, o));
    }
    _onClick(e) {
      this._dispatchEvent(e, ["click", "pointertap", "tap"]);
    }
    _onFocus(e) {
      if (!e.target.getAttribute("aria-live")) {
        e.target.setAttribute("aria-live", "assertive");
      }
      this._dispatchEvent(e, ["mouseover"]);
    }
    _onFocusOut(e) {
      if (!e.target.getAttribute("aria-live")) {
        e.target.setAttribute("aria-live", "polite");
      }
      this._dispatchEvent(e, ["mouseout"]);
    }
    _onKeyDown(e) {
      if (!(e.keyCode !== KEY_CODE_TAB || !this._activateOnTab)) {
        this._activate();
      }
    }
    _onMouseMove(e) {
      if (!(e.movementX === 0 && e.movementY === 0)) {
        this._deactivate();
      }
    }
    destroy() {
      this._deactivate();
      this._destroyTouchHook();
      this._canvasObserver?.destroy();
      this._canvasObserver = null;
      this._div = null;
      this._pools = null;
      this._children = null;
      this._renderer = null;
      this._hookDiv = null;
      globalThis.removeEventListener("keydown", this._boundOnKeyDown);
      this._boundOnKeyDown = null;
      globalThis.document.removeEventListener("mousemove", this._boundOnMouseMove, true);
      this._boundOnMouseMove = null;
    }
    setAccessibilityEnabled(e) {
      if (e) {
        this._activate();
      } else {
        this._deactivate();
      }
    }
    _getPool(e) {
      if (!this._pools[e]) {
        this._pools[e] = [];
      }
      return this._pools[e];
    }
  };
  AccessibilitySystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem],
    name: "accessibility",
  };
  AccessibilitySystem.defaultOptions = {
    enabledByDefault: false,
    debug: false,
    activateOnTab: true,
    deactivateOnMouseMove: true,
  };
  AccessibilitySystemExport = AccessibilitySystem;
});
