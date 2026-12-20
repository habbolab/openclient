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
  constructor(windowModel) {}
  get disposed() {
    return this._disposed;
  }
  get error() {
    return this._error;
  }
  addEventListener(eventType, callback, priority = 0) {
    let listeners = this._eventListenerTable.get(eventType);
    let eventListenerStruct = new EventListenerStruct(callback, false, priority);
    if (!listeners) {
      listeners = [eventListenerStruct];
      this._eventListenerTable.set(eventType, listeners);
      return;
    }
    for (let listener of listeners) {
      if (listener.callback === callback) return;
      if (priority > listener.priority) {
        listeners.splice(listeners.indexOf(listener), 0, eventListenerStruct);
        return;
      }
    }
    listeners.push(eventListenerStruct);
  }
  removeEventListener(eventType, callback) {
    if (this._disposed) return;
    let listeners = this._eventListenerTable.get(eventType);
    if (!listeners) return;
    let index = 0;
    for (let listener of listeners) {
      if (listener.callback === callback) {
        listeners.splice(index, 1);
        listener.callback = null;
        if (listeners.length === 0) {
          this._eventListenerTable.delete(eventType);
        }
        return;
      }
      index++;
    }
  }
  dispatchEvent(windowEvent) {
    if (this._disposed) return false;
    this._result = WindowEventDispatcher.EVENT_RESULT_DEFAULT;
    let listeners = this._eventListenerTable.get(windowEvent.type);
    if (listeners) {
      let callbacks = [];
      for (let listener of listeners) callbacks.push(listener.callback);
      for (; callbacks.length > 0;) {
        let callback = callbacks.shift();
        if (callback)
          try {
            callback(windowEvent);
          } catch (error) {
            this._result = WindowEventDispatcher.EVENT_RESULT_ERROR;
            this._error = error instanceof Error ? error : new Error(String(error));
            return false;
          }
      }
    }
    this._result = windowEvent.isDefaultPrevented()
      ? WindowEventDispatcher.EVENT_RESULT_PREVENTED
      : WindowEventDispatcher.EVENT_RESULT_DEFAULT;
    return this._result === WindowEventDispatcher.EVENT_RESULT_DEFAULT;
  }
  hasEventListener(eventType) {
    return this._disposed ? false : this._eventListenerTable.has(eventType);
  }
  dispose() {
    if (!this._disposed) {
      for (let [eventType, listeners] of this._eventListenerTable.entries()) {
        for (let listener of listeners) listener.callback = null;
        this._eventListenerTable.delete(eventType);
      }
      this._disposed = true;
    }
  }
};
