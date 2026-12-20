var EventDispatcher = class {
  constructor(dispatchTarget = null) {
    this._dispatchTarget = dispatchTarget;
  }
  static {
    __name(this, "EventDispatcher");
  }
  _listeners = new globalThis.Map();
  addEventListener(type, listener, useCapture = false, priority = 0, useWeakReference = false) {
    let listeners = this._listeners.get(type) ?? [];
    if (!listeners.some((entry) => entry.listener === listener && entry.useCapture === useCapture)) {
      listeners.push({ listener, useCapture, priority: priority | 0 });
      listeners.sort((first, second) => second.priority - first.priority);
      this._listeners.set(type, listeners);
    }
  }
  removeEventListener(type, listener, useCapture = false) {
    let listeners = this._listeners.get(type);
    if (!listeners) return;
    let index = listeners.findIndex((entry) => entry.listener === listener && entry.useCapture === useCapture);
    if (index >= 0) {
      listeners.splice(index, 1);
    }
    if (listeners.length === 0) {
      this._listeners.delete(type);
    }
  }
  hasEventListener(type) {
    return (this._listeners.get(type)?.length ?? 0) > 0;
  }
  dispatchEvent(event) {
    return this.dispatchToListeners(event, false);
  }
  dispatchCaptureEvent(event) {
    return this.dispatchToListeners(event, true);
  }
  hasCaptureListener(type) {
    return this._listeners.get(type)?.some((entry) => entry.useCapture) ?? false;
  }
  dispatchToListeners(event, useCapture) {
    if (!(event instanceof FlashEvent)) return false;
    if (event.target == null) {
      event.target = this._dispatchTarget ?? this;
    }
    event.currentTarget = this._dispatchTarget ?? this;
    for (let entry of [...(this._listeners.get(event.type) ?? [])]) {
      if (entry.useCapture !== useCapture) continue;
      let listener = entry.listener;
      listener(event);
      if (event.isImmediatePropagationStopped) break;
    }
    return !event.isDefaultPrevented();
  }
  willTrigger(type) {
    return this.hasEventListener(type);
  }
};
