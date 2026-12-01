var FlatCategory = class {
  static {
    __name(this, "FlatCategory");
  }
  _nodeId;
  _nodeName;
  _visible;
  _automatic;
  _automaticCategoryKey;
  _globalCategoryKey;
  _staffOnly;
  constructor(e) {
    this._nodeId = e.readInteger();
    this._nodeName = e.readString();
    this._visible = e.readBoolean();
    this._automatic = e.readBoolean();
    this._automaticCategoryKey = e.readString();
    this._globalCategoryKey = e.readString();
    this._staffOnly = e.readBoolean();
  }
  get nodeId() {
    return this._nodeId;
  }
  get nodeName() {
    return this._nodeName;
  }
  get visible() {
    return this._visible;
  }
  get automatic() {
    return this._automatic;
  }
  get staffOnly() {
    return this._staffOnly;
  }
  get automaticCategoryKey() {
    return this._automaticCategoryKey;
  }
  get globalCategoryKey() {
    return this._globalCategoryKey;
  }
  get visibleName() {
    return this._globalCategoryKey === ""
      ? this._nodeName
      : "${navigator.flatcategory.global." + this._globalCategoryKey + "}";
  }
};
