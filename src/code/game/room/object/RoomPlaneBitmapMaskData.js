var RoomPlaneBitmapMaskData = class {
  static {
    __name(this, "RoomPlaneBitmapMaskData");
  }
  static MASK_CATEGORY_WINDOW = "window";
  static MASK_CATEGORY_HOLE = "hole";
  _loc = null;
  _type = null;
  _category = null;
  constructor(type, loc, category) {
    this.type = type;
    this.loc = loc;
    this.category = category;
  }
  get loc() {
    return this._loc;
  }
  set loc(vector3d) {
    if (vector3d == null) {
      this._loc = null;
      return;
    }
    if (this._loc == null) {
      this._loc = new Vector3d();
    }
    this._loc.assign(vector3d);
  }
  get type() {
    return this._type;
  }
  set type(type) {
    this._type = type;
  }
  get category() {
    return this._category;
  }
  set category(category) {
    this._category = category;
  }
  dispose() {
    this._loc = null;
  }
};
