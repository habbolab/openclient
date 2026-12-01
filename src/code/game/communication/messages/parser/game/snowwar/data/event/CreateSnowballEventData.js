var CreateSnowballEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "CreateSnowballEventData");
  }
  _snowBallGameObjectId = 0;
  _humanGameObjectId = 0;
  _targetX = 0;
  _targetY = 0;
  _trajectory = 0;
  get snowBallGameObjectId() {
    return this._snowBallGameObjectId;
  }
  get humanGameObjectId() {
    return this._humanGameObjectId;
  }
  get targetX() {
    return this._targetX;
  }
  get targetY() {
    return this._targetY;
  }
  get trajectory() {
    return this._trajectory;
  }
  constructor(e) {
    super(e);
  }
  parse(e) {
    this._snowBallGameObjectId = e.readInteger();
    this._humanGameObjectId = e.readInteger();
    this._targetX = e.readInteger();
    this._targetY = e.readInteger();
    this._trajectory = e.readInteger();
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.CREATE_SNOWBALL, CreateSnowballEventData);
