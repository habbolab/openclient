var JsonMaskDrawingData = class {
  static {
    __name(this, "JsonMaskDrawingData");
  }
  _name;
  _location;
  _flipH;
  _flipV;
  constructor(name, location, flipH, flipV) {
    this._name = name;
    this._location = location;
    this._flipH = flipH;
    this._flipV = flipV;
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
