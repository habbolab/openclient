var SkinTemplateEntity = class {
  static {
    __name(this, "SkinTemplateEntity");
  }
  _id;
  _name;
  _type;
  _rect;
  constructor(e, t, r, a) {
    this._id = r;
    this._name = e;
    this._type = t;
    this._rect = a;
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
