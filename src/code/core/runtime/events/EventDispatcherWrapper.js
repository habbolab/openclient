var EventDispatcherWrapper = class EventDispatcherWrapper {
  static {
    __name(this, "EventDispatcherWrapper");
  }
  _disposed = false;
  _eventDispatcher;
  _eventListenerTable = new globalThis.Map();
  _result = 0;
  _error = null;
  static EVENT_RESULT_DEFAULT = 0;
  static EVENT_RESULT_PREVENTED = 1;
  static EVENT_RESULT_ERROR = 2;
  constructor(e = null) {
    this._eventDispatcher = new EventDispatcher(e ?? this);
  }
  get disposed() {
    return this._disposed;
  }
  get error() {
    return this._error;
  }
  addEventListener(e, t, r = false, a = 0, s = false) {
    let o = this._eventListenerTable.get(e);
    let d = new EventListenerStruct(t, r, a, s);
    if (!o) {
      this._eventListenerTable.set(e, [d]);
      this._eventDispatcher.addEventListener(e, this.eventProcessor);
      return;
    }
    for (let c of o) {
      if (c.callback === t && c.useCapture === r) return;
      if (a > c.priority) {
        o.splice(o.indexOf(c), 0, d);
        return;
      }
    }
    o.push(d);
  }
  removeEventListener(e, t, r = false) {
    if (this._disposed) return;
    let a = this._eventListenerTable.get(e);
    if (!a) return;
    let s = 0;
    for (let o of a) {
      if (o.callback === t && o.useCapture === r) {
        a.splice(s, 1);
        o.callback = null;
        if (a.length === 0) {
          this._eventListenerTable.delete(e);
          this._eventDispatcher.removeEventListener(e, this.eventProcessor);
        }
        return;
      }
      s++;
    }
  }
  dispatchEvent(e) {
    return this._disposed
      ? false
      : ((this._result = EventDispatcherWrapper.EVENT_RESULT_DEFAULT),
        this._eventDispatcher.dispatchEvent(e),
        this._result === EventDispatcherWrapper.EVENT_RESULT_DEFAULT);
  }
  hasEventListener(e) {
    return this._disposed ? false : this._eventListenerTable.has(e);
  }
  callEventListeners(e) {
    let t = this._eventListenerTable.get(e);
    if (t) for (let r of t) r.callback?.(null);
  }
  willTrigger(e) {
    return this._disposed ? false : this._eventListenerTable.has(e);
  }
  dispose() {
    if (!this._disposed) {
      for (let [e, t] of this._eventListenerTable) {
        for (let r of t) r.callback = null;
        this._eventDispatcher.removeEventListener(e, this.eventProcessor);
      }
      this._eventListenerTable.clear();
      this._disposed = true;
    }
  }
  eventProcessor = __name((e) => {
    let t = this._eventListenerTable.get(e.type);
    if (t) {
      let r = t.map((a) => a.callback).filter((a) => a != null);
      for (; r.length > 0;)
        try {
          r.shift()(e);
        } catch (a) {
          this._result = EventDispatcherWrapper.EVENT_RESULT_ERROR;
          this._error = a instanceof Error ? a : new Error(String(a));
          return;
        }
    }
    this._result = e.isDefaultPrevented()
      ? EventDispatcherWrapper.EVENT_RESULT_PREVENTED
      : EventDispatcherWrapper.EVENT_RESULT_DEFAULT;
  }, "eventProcessor");
};
