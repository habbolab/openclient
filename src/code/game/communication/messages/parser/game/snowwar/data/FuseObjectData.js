var FuseObjectData = class {
  static {
    __name(this, "FuseObjectData");
  }
  _name = "";
  _id = 0;
  _x = 0;
  _y = 0;
  _xDimension = 0;
  _yDimension = 0;
  _height = 0;
  _direction = 0;
  _altitude = 0;
  _canStandOn = false;
  _stuffData = null;
  parse(e) {
    this._name = e.readString();
    this._id = e.readInteger();
    this._x = e.readInteger();
    this._y = e.readInteger();
    this._xDimension = e.readInteger();
    this._yDimension = e.readInteger();
    this._height = e.readInteger();
    this._direction = e.readInteger();
    this._altitude = e.readInteger();
    this._canStandOn = e.readBoolean();
    this._stuffData = ObjectDataParser.parseStuffData(e);
  }
  get name() {
    return this._name;
  }
  get id() {
    return this._id;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get xDimension() {
    return this._xDimension;
  }
  get yDimension() {
    return this._yDimension;
  }
  get height() {
    return this._height;
  }
  get direction() {
    return this._direction;
  }
  get altitude() {
    return this._altitude;
  }
  get canStandOn() {
    return this._canStandOn;
  }
  get stuffData() {
    return this._stuffData;
  }
};
