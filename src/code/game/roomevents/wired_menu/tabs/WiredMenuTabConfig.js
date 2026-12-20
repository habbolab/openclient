var WiredMenuTabConfig = class {
  constructor(e, tabClass, isCreateImmediately = true, isReusable = true, isEnabled = true) {
    this._id = e;
    this._tabClass = tabClass;
    this._isCreateImmediately = isCreateImmediately;
    this._isReusable = isReusable;
    this._isEnabled = isEnabled;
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
  createTab(wiredMenuController, t) {
    return new this._tabClass(wiredMenuController, t);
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
