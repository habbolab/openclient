var ComponentDependency = class {
  constructor(identifier, dependencySetter, isRequired = true, eventListeners = null) {
    this._identifier = identifier;
    this._dependencySetter = dependencySetter;
    this._isRequired = isRequired;
    this._eventListeners = eventListeners;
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
