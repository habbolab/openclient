var ComponentDependency = class {
  constructor(e, t, r = true, a = null) {
    this._identifier = e;
    this._dependencySetter = t;
    this._isRequired = r;
    this._eventListeners = a;
  }
  static {
    __name(this, "ComponentDependency");
  }
  get identifier() {
    return this._identifier;
  }
  get dependencySetter() {
    return this._dependencySetter;
  }
  get isRequired() {
    return this._isRequired;
  }
  get eventListeners() {
    return this._eventListeners;
  }
};
