var EventListenerStruct = class {
  static {
    __name(this, "EventListenerStruct");
  }
  _callback;
  useCapture;
  priority;
  useWeakReference;
  constructor(callback, useCapture = false, priority = 0, useWeakReference = false) {
    this._callback = callback;
    this.useCapture = useCapture;
    this.priority = priority;
    this.useWeakReference = useWeakReference;
  }
  get callback() {
    return this._callback;
  }
  set callback(callback) {
    this._callback = callback;
  }
};
