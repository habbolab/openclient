var ActiveActionData = class {
  static {
    __name(this, "ActiveActionData");
  }
  _actionType = "";
  _actionParameter = "";
  _definition = null;
  _startFrame = 0;
  _overridingAction = "";
  constructor(e, t = "", r = 0) {
    this._actionType = e;
    this._actionParameter = t;
    this._startFrame = r;
  }
  get actionType() {
    return this._actionType;
  }
  get actionParameter() {
    return this._actionParameter;
  }
  set actionParameter(e) {
    this._actionParameter = e;
  }
  get definition() {
    return this._definition;
  }
  set definition(e) {
    this._definition = e;
  }
  get id() {
    return this._definition == null ? "" : `${this._definition.id}_${this._actionParameter}`;
  }
  get startFrame() {
    return this._startFrame;
  }
  get overridingAction() {
    return this._overridingAction;
  }
  set overridingAction(e) {
    this._overridingAction = e;
  }
  dispose() {
    this._actionType = "";
    this._actionParameter = "";
    this._definition = null;
  }
  toString() {
    return `Action: ${this._actionType}  param: ${this._actionParameter}`;
  }
};
