var ActiveActionData = class {
  static {
    __name(this, "ActiveActionData");
  }
  _actionType = "";
  _actionParameter = "";
  _definition = null;
  _startFrame = 0;
  _overridingAction = "";
  constructor(actionType, actionParameter = "", startFrame = 0) {
    this._actionType = actionType;
    this._actionParameter = actionParameter;
    this._startFrame = startFrame;
  }
  get actionType() {
    return this._actionType;
  }
  get actionParameter() {
    return this._actionParameter;
  }
  set actionParameter(actionParameter) {
    this._actionParameter = actionParameter;
  }
  get definition() {
    return this._definition;
  }
  set definition(definition) {
    this._definition = definition;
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
  set overridingAction(overridingAction) {
    this._overridingAction = overridingAction;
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
