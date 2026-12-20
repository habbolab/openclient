var EventDispatcher = class {
  constructor(dispatchTarget = null) {
    this._dispatchTarget = dispatchTarget;
  }
  static {
    __name(this, "EventDispatcher");
  }
  _listeners = new globalThis.Map();
  addEventListener(e, t, r = false, a = 0, s = false) {
    let o = this._listeners.get(e) ?? [];
    if (!o.some((d) => d.listener === t && d.useCapture === r)) {
      o.push({ listener: t, useCapture: r, priority: a | 0 });
      o.sort((d, c) => c.priority - d.priority);
      this._listeners.set(e, o);
    }
  }
  removeEventListener(e, t, r = false) {
    let a = this._listeners.get(e);
    if (!a) return;
    let index = a.findIndex((o) => o.listener === t && o.useCapture === r);
    if (index >= 0) {
      a.splice(index, 1);
    }
    if (a.length === 0) {
      this._listeners.delete(e);
    }
  }
  hasEventListener(e) {
    return (this._listeners.get(e)?.length ?? 0) > 0;
  }
  dispatchEvent(e) {
    return this.dispatchToListeners(e, false);
  }
  dispatchCaptureEvent(e) {
    return this.dispatchToListeners(e, true);
  }
  hasCaptureListener(e) {
    return this._listeners.get(e)?.some((t) => t.useCapture) ?? false;
  }
  dispatchToListeners(e, t) {
    if (!(e instanceof FlashEvent)) return false;
    if (e.target == null) {
      e.target = this._dispatchTarget ?? this;
    }
    e.currentTarget = this._dispatchTarget ?? this;
    for (let r of [...(this._listeners.get(e.type) ?? [])]) {
      if (r.useCapture !== t) continue;
      let listener = r.listener;
      listener(e);
      if (e.isImmediatePropagationStopped) break;
    }
    return !e.isDefaultPrevented();
  }
  willTrigger(e) {
    return this.hasEventListener(e);
  }
};
