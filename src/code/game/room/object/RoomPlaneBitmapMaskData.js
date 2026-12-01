var RoomPlaneBitmapMaskData = class {
  static {
    __name(this, "RoomPlaneBitmapMaskData");
  }
  static MASK_CATEGORY_WINDOW = "window";
  static MASK_CATEGORY_HOLE = "hole";
  _loc = null;
  _type = null;
  _category = null;
  constructor(e, t, r) {
    this.type = e;
    this.loc = t;
    this.category = r;
  }
  get loc() {
    return this._loc;
  }
  set loc(e) {
    if (e == null) {
      this._loc = null;
      return;
    }
    if (this._loc == null) {
      this._loc = new Vector3d();
    }
    this._loc.assign(e);
  }
  get type() {
    return this._type;
  }
  set type(e) {
    this._type = e;
  }
  get category() {
    return this._category;
  }
  set category(e) {
    this._category = e;
  }
  dispose() {
    this._loc = null;
  }
};
