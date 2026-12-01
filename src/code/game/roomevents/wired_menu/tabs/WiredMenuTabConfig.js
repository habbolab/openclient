var WiredMenuTabConfig = class {
  constructor(e, t, r = true, a = true, s = true) {
    this._id = e;
    this._tabClass = t;
    this._isCreateImmediately = r;
    this._isReusable = a;
    this._isEnabled = s;
  }
  static {
    __name(this, "WiredMenuTabConfig");
  }
  get id() {
    return this._id;
  }
  get tabButtonName() {
    return `top_view_${this._id}_button`;
  }
  get containerName() {
    return `${this._id}_container`;
  }
  get titleLocalizationKey() {
    return `wiredmenu.${this._id}.title`;
  }
  createTab(e, t) {
    return new this._tabClass(e, t);
  }
  get isCreateImmediately() {
    return this._isCreateImmediately;
  }
  get isReusable() {
    return this._isReusable;
  }
  get isEnabled() {
    return this._isEnabled;
  }
};
