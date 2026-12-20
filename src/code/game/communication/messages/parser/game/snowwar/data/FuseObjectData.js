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
  parse(wrapper) {
    this._name = wrapper.readString();
    this._id = wrapper.readInteger();
    this._x = wrapper.readInteger();
    this._y = wrapper.readInteger();
    this._xDimension = wrapper.readInteger();
    this._yDimension = wrapper.readInteger();
    this._height = wrapper.readInteger();
    this._direction = wrapper.readInteger();
    this._altitude = wrapper.readInteger();
    this._canStandOn = wrapper.readBoolean();
    this._stuffData = ObjectDataParser.parseStuffData(wrapper);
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
