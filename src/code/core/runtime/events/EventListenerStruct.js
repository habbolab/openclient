var EventListenerStruct = class {
  static {
    __name(this, "EventListenerStruct");
  }
  _callback;
  useCapture;
  priority;
  useWeakReference;
  constructor(e, t = false, r = 0, a = false) {
    this._callback = e;
    this.useCapture = t;
    this.priority = r;
    this.useWeakReference = a;
  }
  get callback() {
    return this._callback;
  }
  set callback(e) {
    this._callback = e;
  }
};
