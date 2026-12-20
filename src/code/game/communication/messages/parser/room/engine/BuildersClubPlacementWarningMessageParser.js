var BuildersClubPlacementWarningMessageParser = class BuildersClubPlacementWarningMessageParser {
  static {
    __name(this, "BuildersClubPlacementWarningMessageParser");
  }
  static PLACEMENT_TYPE_FLOOR = 0;
  static PLACEMENT_TYPE_WALL = 1;
  _typeCode = 0;
  _pageId = 0;
  _offerId = 0;
  _extraParam = "";
  _x = 0;
  _y = 0;
  _direction = 0;
  _wallLocation = "";
  get typeCode() {
    return this._typeCode;
  }
  get pageId() {
    return this._pageId;
  }
  get offerId() {
    return this._offerId;
  }
  get extraParam() {
    return this._extraParam;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get direction() {
    return this._direction;
  }
  get wallLocation() {
    return this._wallLocation;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    return wrapper
      ? ((this._typeCode = wrapper.readInteger()),
        (this._pageId = wrapper.readInteger()),
        (this._offerId = wrapper.readInteger()),
        (this._extraParam = wrapper.readString()),
        this._typeCode === BuildersClubPlacementWarningMessageParser.PLACEMENT_TYPE_FLOOR
          ? ((this._x = wrapper.readInteger()),
            (this._y = wrapper.readInteger()),
            (this._direction = wrapper.readInteger()))
          : (this._wallLocation = wrapper.readString()),
        true)
      : false;
  }
};
