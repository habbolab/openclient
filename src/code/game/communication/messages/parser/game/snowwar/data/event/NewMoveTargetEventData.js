var NewMoveTargetEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "NewMoveTargetEventData");
  }
  _humanGameObjectId = 0;
  _x = 0;
  _y = 0;
  get humanGameObjectId() {
    return this._humanGameObjectId;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  constructor(e) {
    super(e);
  }
  parse(e) {
    this._humanGameObjectId = e.readInteger();
    this._x = e.readInteger();
    this._y = e.readInteger();
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.NEW_MOVE_TARGET, NewMoveTargetEventData);
