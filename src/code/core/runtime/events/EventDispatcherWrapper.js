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
  constructor(eventDispatcher = null) {
    this._eventDispatcher = new EventDispatcher(eventDispatcher ?? this);
  }
  get disposed() {
    return this._disposed;
  }
  get error() {
    return this._error;
  }
  addEventListener(type, callback, useCapture = false, priority = 0, useWeakReference = false) {
    let listeners = this._eventListenerTable.get(type);
    let eventListenerStruct = new EventListenerStruct(callback, useCapture, priority, useWeakReference);
    if (!listeners) {
      this._eventListenerTable.set(type, [eventListenerStruct]);
      this._eventDispatcher.addEventListener(type, this.eventProcessor);
      return;
    }
    for (let existing of listeners) {
      if (existing.callback === callback && existing.useCapture === useCapture) return;
      if (priority > existing.priority) {
        listeners.splice(listeners.indexOf(existing), 0, eventListenerStruct);
        return;
      }
    }
    listeners.push(eventListenerStruct);
  }
  removeEventListener(type, callback, useCapture = false) {
    if (this._disposed) return;
    let listeners = this._eventListenerTable.get(type);
    if (!listeners) return;
    let index = 0;
    for (let existing of listeners) {
      if (existing.callback === callback && existing.useCapture === useCapture) {
        listeners.splice(index, 1);
        existing.callback = null;
        if (listeners.length === 0) {
          this._eventListenerTable.delete(type);
          this._eventDispatcher.removeEventListener(type, this.eventProcessor);
        }
        return;
      }
      index++;
    }
  }
  dispatchEvent(event) {
    return this._disposed
      ? false
      : ((this._result = EventDispatcherWrapper.EVENT_RESULT_DEFAULT),
        this._eventDispatcher.dispatchEvent(event),
        this._result === EventDispatcherWrapper.EVENT_RESULT_DEFAULT);
  }
  hasEventListener(type) {
    return this._disposed ? false : this._eventListenerTable.has(type);
  }
  callEventListeners(type) {
    let listeners = this._eventListenerTable.get(type);
    if (listeners) for (let listener of listeners) listener.callback?.(null);
  }
  willTrigger(type) {
    return this._disposed ? false : this._eventListenerTable.has(type);
  }
  dispose() {
    if (!this._disposed) {
      for (let [type, listeners] of this._eventListenerTable) {
        for (let listener of listeners) listener.callback = null;
        this._eventDispatcher.removeEventListener(type, this.eventProcessor);
      }
      this._eventListenerTable.clear();
      this._disposed = true;
    }
  }
  eventProcessor = __name((event) => {
    let listeners = this._eventListenerTable.get(event.type);
    if (listeners) {
      let callbacks = listeners.map((listener) => listener.callback).filter((callback) => callback != null);
      for (; callbacks.length > 0;)
        try {
          callbacks.shift()(event);
        } catch (error) {
          this._result = EventDispatcherWrapper.EVENT_RESULT_ERROR;
          this._error = error instanceof Error ? error : new Error(String(error));
          return;
        }
    }
    this._result = event.isDefaultPrevented()
      ? EventDispatcherWrapper.EVENT_RESULT_PREVENTED
      : EventDispatcherWrapper.EVENT_RESULT_DEFAULT;
  }, "eventProcessor");
};
