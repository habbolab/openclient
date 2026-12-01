var JsonMaskDrawingData = class {
  static {
    __name(this, "JsonMaskDrawingData");
  }
  _name;
  _location;
  _flipH;
  _flipV;
  constructor(e, t, r, a) {
    this._name = e;
    this._location = t;
    this._flipH = r;
    this._flipV = a;
  }
  get name() {
    return this._name;
  }
  get location() {
    return this._location;
  }
  get flipH() {
    return this._flipH;
  }
  get flipV() {
    return this._flipV;
  }
  toJSON() {
    return { name: this._name, location: this._location, flipH: this._flipH, flipV: this._flipV };
  }
};
