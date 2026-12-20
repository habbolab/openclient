var NativeApplicationProxy = class NativeApplicationProxy extends EventDispatcher {
  static {
    __name(this, "NativeApplicationProxy");
  }
  static isDeactivated = false;
  static isSuspended = false;
  _browserListenersAttached = false;
  #applicationBridge;
  constructor(applicationBridge = null) {
    super();
    this.#applicationBridge = applicationBridge;
    this.#applicationBridge?.initializeBridge?.();
    this.#applicationBridge?.addEventListener?.("activate", this.onApplicationActivate);
    this.#applicationBridge?.addEventListener?.("deactivate", this.onApplicationDeactivate);
    this.#applicationBridge?.addEventListener?.("suspend", this.onApplicationSuspend);
    this.attachBrowserListeners();
  }
  dispose() {
    this.#applicationBridge?.removeEventListener?.("activate", this.onApplicationActivate);
    this.#applicationBridge?.removeEventListener?.("deactivate", this.onApplicationDeactivate);
    this.#applicationBridge?.removeEventListener?.("suspend", this.onApplicationSuspend);
    this.detachBrowserListeners();
  }
  allowBackgroundExecution(allowed) {
    this.#applicationBridge?.setBackgroundExecutionAllowed?.(allowed);
  }
  onApplicationActivate = __name(() => {
    this.dispatchEvent(new FlashEvent(NativeApplicationEvents.APPLICATION_ACTIVE));
    NativeApplicationProxy.isDeactivated = false;
    NativeApplicationProxy.isSuspended = false;
  }, "onApplicationActivate");
  onApplicationSuspend = __name(() => {
    this.dispatchEvent(new FlashEvent(NativeApplicationEvents.APPLICATION_SUSPEND));
    NativeApplicationProxy.isSuspended = true;
  }, "onApplicationSuspend");
  onApplicationDeactivate = __name(() => {
    this.dispatchEvent(new FlashEvent(NativeApplicationEvents.APPLICATION_DEACTIVE));
    NativeApplicationProxy.isDeactivated = true;
  }, "onApplicationDeactivate");
  attachBrowserListeners() {
    if (!(this._browserListenersAttached || typeof window > "u")) {
      window.addEventListener("focus", this.onApplicationActivate);
      window.addEventListener("blur", this.onApplicationDeactivate);
      if (typeof document < "u") {
        document.addEventListener("visibilitychange", this.onDocumentVisibilityChange);
      }
      this._browserListenersAttached = true;
    }
  }
  detachBrowserListeners() {
    if (!(!this._browserListenersAttached || typeof window > "u")) {
      window.removeEventListener("focus", this.onApplicationActivate);
      window.removeEventListener("blur", this.onApplicationDeactivate);
      if (typeof document < "u") {
        document.removeEventListener("visibilitychange", this.onDocumentVisibilityChange);
      }
      this._browserListenersAttached = false;
    }
  }
  onDocumentVisibilityChange = __name(() => {
    if (!(typeof document > "u")) {
      if (document.visibilityState === "hidden") {
        this.onApplicationSuspend();
        return;
      }
      this.onApplicationActivate();
    }
  }, "onDocumentVisibilityChange");
};
