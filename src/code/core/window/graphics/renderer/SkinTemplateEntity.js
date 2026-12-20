var SkinTemplateEntity = class {
  static {
    __name(this, "SkinTemplateEntity");
  }
  _id;
  _name;
  _type;
  _rect;
  constructor(name, type, r, rect) {
    this._id = r;
    this._name = name;
    this._type = type;
    this._rect = rect;
  }
  get id() {
    return this._id;
  }
  get name() {
    return this._name;
  }
  get type() {
    return this._type;
  }
  get region() {
    return this._rect;
  }
};
