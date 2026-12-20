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
  constructor(id) {
    super(id);
  }
  parse(wrapper) {
    this._humanGameObjectId = wrapper.readInteger();
    this._x = wrapper.readInteger();
    this._y = wrapper.readInteger();
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.NEW_MOVE_TARGET, NewMoveTargetEventData);
