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
  parse(e) {
    return e
      ? ((this._typeCode = e.readInteger()),
        (this._pageId = e.readInteger()),
        (this._offerId = e.readInteger()),
        (this._extraParam = e.readString()),
        this._typeCode === BuildersClubPlacementWarningMessageParser.PLACEMENT_TYPE_FLOOR
          ? ((this._x = e.readInteger()), (this._y = e.readInteger()), (this._direction = e.readInteger()))
          : (this._wallLocation = e.readString()),
        true)
      : false;
  }
};
