var SkinTemplate = class extends ChildEntityArray {
  static {
    __name(this, "SkinTemplate");
  }
  _name;
  _asset;
  constructor(name, asset) {
    super();
    this._name = name;
    this._asset = asset;
  }
  get id() {
    return 0;
  }
  get name() {
    return this._name;
  }
  get asset() {
    return this._asset;
  }
  dispose() {
    let numChildren = this.numChildren;
    for (let i = 0; i < numChildren; i++) this.removeChildAt(0);
    this._asset = null;
    this._name = "";
  }
};
