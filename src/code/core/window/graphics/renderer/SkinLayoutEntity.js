var SkinLayoutEntity = class SkinLayoutEntity {
  static {
    __name(this, "SkinLayoutEntity");
  }
  static SCALE_TYPE_FIXED = 0;
  static SCALE_TYPE_MOVE = 1;
  static SCALE_TYPE_STRECH = 2;
  static SCALE_TYPE_TILED = 4;
  static SCALE_TYPE_CENTER = 8;
  static COLORIZE_METHOD_MULTIPLY = "multiply";
  static COLORIZE_METHOD_HSV_LAYER = "hsv_layer";
  color = 0;
  blend = 1;
  scaleH = SkinLayoutEntity.SCALE_TYPE_FIXED;
  scaleV = SkinLayoutEntity.SCALE_TYPE_FIXED;
  region = null;
  colorize = false;
  colorizeMethod = SkinLayoutEntity.COLORIZE_METHOD_MULTIPLY;
  shade = 0;
  _id;
  _name;
  constructor(id, name) {
    this._id = id;
    this._name = name;
  }
  get id() {
    return this._id;
  }
  get name() {
    return this._name;
  }
  get tags() {
    return null;
  }
  dispose() {
    this.region = null;
  }
};
