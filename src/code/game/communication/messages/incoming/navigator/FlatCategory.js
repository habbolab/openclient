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
  constructor(wrapper) {
    this._nodeId = wrapper.readInteger();
    this._nodeName = wrapper.readString();
    this._visible = wrapper.readBoolean();
    this._automatic = wrapper.readBoolean();
    this._automaticCategoryKey = wrapper.readString();
    this._globalCategoryKey = wrapper.readString();
    this._staffOnly = wrapper.readBoolean();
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
