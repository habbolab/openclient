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
        for (let child of this._children) {
          if (child._accessibleDiv?.parentNode) {
            child._accessibleDiv.parentNode.removeChild(child._accessibleDiv);
            child._accessibleDiv = null;
          }
          child._accessibleActive = false;
        }
        for (let poolKey in this._pools) {
          this._pools[poolKey].forEach((element) => {
            if (element.parentNode) {
              element.parentNode.removeChild(element);
            }
          });
          delete this._pools[poolKey];
        }
        if (this._div?.parentNode) {
          this._div.parentNode.removeChild(this._div);
        }
        this._pools = {};
        this._children = [];
      }
    }
    _updateAccessibleObjects(container) {
      if (!container.visible || !container.accessibleChildren) return;
      if (container.accessible) {
        if (!container._accessibleActive) {
          this._addChild(container);
        }
        container._renderId = this._renderId;
      }
      let children = container.children;
      if (children) for (let i = 0; i < children.length; i++) this._updateAccessibleObjects(children[i]);
    }
    init(options) {
      let config = {
        accessibilityOptions: { ...AccessibilitySystem.defaultOptions, ...(options?.accessibilityOptions || {}) },
      };
      this.debug = config.accessibilityOptions.debug;
      this._activateOnTab = config.accessibilityOptions.activateOnTab;
      this._deactivateOnMouseMove = config.accessibilityOptions.deactivateOnMouseMove;
      if (this._activateOnTab) {
        globalThis.addEventListener("keydown", this._boundOnKeyDown, false);
      }
      if (config.accessibilityOptions.enabledByDefault) {
        this._activate();
      }
      this._renderer.runners.postrender.remove(this);
    }
    postrender() {
      let now = performance.now();
      if (
        (this._mobileInfo.android.device && now < this._androidUpdateCount) ||
        ((this._androidUpdateCount = now + this._androidUpdateFrequency),
        (!this._renderer.renderingToScreen || !this._renderer.view.canvas) && !this._isRunningTests)
      )
        return;
      let activeIndices = new Set();
      if (this._renderer.lastObjectRendered) {
        this._updateAccessibleObjects(this._renderer.lastObjectRendered);
        for (let child of this._children)
          if (child._renderId === this._renderId) {
            activeIndices.add(this._children.indexOf(child));
          }
      }
      for (let i = this._children.length - 1; i >= 0; i--) {
        let child = this._children[i];
        if (!activeIndices.has(i)) {
          if (child._accessibleDiv && child._accessibleDiv.parentNode) {
            child._accessibleDiv.parentNode.removeChild(child._accessibleDiv);
            this._getPool(child.accessibleType).push(child._accessibleDiv);
            child._accessibleDiv = null;
          }
          child._accessibleActive = false;
          removeItems(this._children, i, 1);
        }
      }
      if (this._renderer.renderingToScreen) {
        this._canvasObserver.ensureAttached();
      }
      for (let i = 0; i < this._children.length; i++) {
        let child = this._children[i];
        if (!child._accessibleActive || !child._accessibleDiv) continue;
        let accessibleDiv = child._accessibleDiv;
        let hitArea = child.hitArea || child.getBounds().rectangle;
        if (child.hitArea) {
          let worldTransform = child.worldTransform;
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
    _updateDebugHTML(element) {
      element.innerHTML = `type: ${element.type}</br> title : ${element.title}</br> tabIndex: ${element.tabIndex}`;
    }
    _capHitArea(hitArea) {
      if (hitArea.x < 0) {
        hitArea.width += hitArea.x;
        hitArea.x = 0;
      }
      if (hitArea.y < 0) {
        hitArea.height += hitArea.y;
        hitArea.y = 0;
      }
      let { width: rendererWidth, height: rendererHeight } = this._renderer;
      if (hitArea.x + hitArea.width > rendererWidth) {
        hitArea.width = rendererWidth - hitArea.x;
      }
      if (hitArea.y + hitArea.height > rendererHeight) {
        hitArea.height = rendererHeight - hitArea.y;
      }
    }
    _addChild(container) {
      let element = this._getPool(container.accessibleType).pop();
      if (element) {
        element.innerHTML = "";
        element.removeAttribute("title");
        element.removeAttribute("aria-label");
        element.tabIndex = 0;
      } else {
        if (container.accessibleType === "button") {
          element = document.createElement("button");
          if (!this.debug) {
            element.style.color = "transparent";
          }
        } else {
          element = document.createElement(container.accessibleType);
          element.style.cssText = `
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
        element.style.width = `${DIV_TOUCH_SIZE}px`;
        element.style.height = `${DIV_TOUCH_SIZE}px`;
        element.style.backgroundColor = this.debug ? "rgba(255,255,255,0.5)" : "transparent";
        element.style.position = "absolute";
        element.style.zIndex = DIV_TOUCH_ZINDEX.toString();
        element.style.borderStyle = "none";
        if (navigator.userAgent.toLowerCase().includes("chrome")) {
          element.setAttribute("aria-live", "off");
        } else {
          element.setAttribute("aria-live", "polite");
        }
        if (navigator.userAgent.match(/rv:.*Gecko\//)) {
          element.setAttribute("aria-relevant", "additions");
        } else {
          element.setAttribute("aria-relevant", "text");
        }
        element.addEventListener("click", this._onClick.bind(this));
        element.addEventListener("focus", this._onFocus.bind(this));
        element.addEventListener("focusout", this._onFocusOut.bind(this));
      }
      element.style.pointerEvents = container.accessiblePointerEvents;
      element.type = container.accessibleType;
      if (container.accessibleText) {
        element.innerText = container.accessibleText;
      }
      if (container.accessibleTitle && container.accessibleTitle !== null) {
        element.title = container.accessibleTitle;
      } else {
        if (!container.accessibleHint || container.accessibleHint === null) {
          element.title = `container ${container.tabIndex}`;
        }
      }
      if (container.accessibleHint && container.accessibleHint !== null) {
        element.setAttribute("aria-label", container.accessibleHint);
      }
      if (container.interactive) {
        element.tabIndex = container.tabIndex;
      } else {
        element.tabIndex = 0;
      }
      if (this.debug) {
        this._updateDebugHTML(element);
      }
      container._accessibleActive = true;
      container._accessibleDiv = element;
      element.container = container;
      this._children.push(container);
      this._div.appendChild(container._accessibleDiv);
    }
    _dispatchEvent(event, eventTypes) {
      let { container: target } = event.target;
      let rootBoundary = this._renderer.events.rootBoundary;
      let federatedEvent = Object.assign(new FederatedEvent(rootBoundary), { target });
      rootBoundary.rootTarget = this._renderer.lastObjectRendered;
      eventTypes.forEach((eventType) => rootBoundary.dispatchEvent(federatedEvent, eventType));
    }
    _onClick(event) {
      this._dispatchEvent(event, ["click", "pointertap", "tap"]);
    }
    _onFocus(event) {
      if (!event.target.getAttribute("aria-live")) {
        event.target.setAttribute("aria-live", "assertive");
      }
      this._dispatchEvent(event, ["mouseover"]);
    }
    _onFocusOut(event) {
      if (!event.target.getAttribute("aria-live")) {
        event.target.setAttribute("aria-live", "polite");
      }
      this._dispatchEvent(event, ["mouseout"]);
    }
    _onKeyDown(event) {
      if (!(event.keyCode !== KEY_CODE_TAB || !this._activateOnTab)) {
        this._activate();
      }
    }
    _onMouseMove(event) {
      if (!(event.movementX === 0 && event.movementY === 0)) {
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
    setAccessibilityEnabled(enabled) {
      if (enabled) {
        this._activate();
      } else {
        this._deactivate();
      }
    }
    _getPool(accessibleType) {
      if (!this._pools[accessibleType]) {
        this._pools[accessibleType] = [];
      }
      return this._pools[accessibleType];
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
