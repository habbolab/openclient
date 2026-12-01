var WindowEventDispatcher = class WindowEventDispatcher {
  static {
    __name(this, "WindowEventDispatcher");
  }
  _disposed = false;
  _eventListenerTable = new Map();
  _result = 0;
  _error = null;
  static EVENT_RESULT_DEFAULT = 0;
  static EVENT_RESULT_PREVENTED = 1;
  static EVENT_RESULT_ERROR = 2;
  constructor(e) {}
  get disposed() {
    return this._disposed;
  }
  get error() {
    return this._error;
  }
  addEventListener(e, t, r = 0) {
    let a = this._eventListenerTable.get(e);
    let s = new EventListenerStruct(t, false, r);
    if (!a) {
      a = [s];
      this._eventListenerTable.set(e, a);
      return;
    }
    for (let o of a) {
      if (o.callback === t) return;
      if (r > o.priority) {
        a.splice(a.indexOf(o), 0, s);
        return;
      }
    }
    a.push(s);
  }
  removeEventListener(e, t) {
    if (this._disposed) return;
    let r = this._eventListenerTable.get(e);
    if (!r) return;
    let a = 0;
    for (let s of r) {
      if (s.callback === t) {
        r.splice(a, 1);
        s.callback = null;
        if (r.length === 0) {
          this._eventListenerTable.delete(e);
        }
        return;
      }
      a++;
    }
  }
  dispatchEvent(e) {
    if (this._disposed) return false;
    this._result = WindowEventDispatcher.EVENT_RESULT_DEFAULT;
    let t = this._eventListenerTable.get(e.type);
    if (t) {
      let r = [];
      for (let a of t) r.push(a.callback);
      for (; r.length > 0;) {
        let a = r.shift();
        if (a)
          try {
            a(e);
          } catch (s) {
            this._result = WindowEventDispatcher.EVENT_RESULT_ERROR;
            this._error = s instanceof Error ? s : new Error(String(s));
            return false;
          }
      }
    }
    this._result = e.isDefaultPrevented()
      ? WindowEventDispatcher.EVENT_RESULT_PREVENTED
      : WindowEventDispatcher.EVENT_RESULT_DEFAULT;
    return this._result === WindowEventDispatcher.EVENT_RESULT_DEFAULT;
  }
  hasEventListener(e) {
    return this._disposed ? false : this._eventListenerTable.has(e);
  }
  dispose() {
    if (!this._disposed) {
      for (let [e, t] of this._eventListenerTable.entries()) {
        for (let r of t) r.callback = null;
        this._eventListenerTable.delete(e);
      }
      this._disposed = true;
    }
  }
};
