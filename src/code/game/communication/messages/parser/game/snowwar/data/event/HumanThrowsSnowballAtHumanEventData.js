var HumanThrowsSnowballAtHumanEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "HumanThrowsSnowballAtHumanEventData");
  }
  _humanGameObjectId = 0;
  _targetHumanGameObjectId = 0;
  _trajectory = 0;
  get humanGameObjectId() {
    return this._humanGameObjectId;
  }
  get targetHumanGameObjectId() {
    return this._targetHumanGameObjectId;
  }
  get trajectory() {
    return this._trajectory;
  }
  constructor(e) {
    super(e);
  }
  parse(e) {
    this._humanGameObjectId = e.readInteger();
    this._targetHumanGameObjectId = e.readInteger();
    this._trajectory = e.readInteger();
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.THROW_SNOWBALL_AT_HUMAN, HumanThrowsSnowballAtHumanEventData);
