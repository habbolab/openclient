var SkinTemplate = class extends ChildEntityArray {
  static {
    __name(this, "SkinTemplate");
  }
  _name;
  _asset;
  constructor(e, t) {
    super();
    this._name = e;
    this._asset = t;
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
    let e = this.numChildren;
    for (let t = 0; t < e; t++) this.removeChildAt(0);
    this._asset = null;
    this._name = "";
  }
};
