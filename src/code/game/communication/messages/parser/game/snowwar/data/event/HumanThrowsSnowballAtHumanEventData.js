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
  constructor(id) {
    super(id);
  }
  parse(wrapper) {
    this._humanGameObjectId = wrapper.readInteger();
    this._targetHumanGameObjectId = wrapper.readInteger();
    this._trajectory = wrapper.readInteger();
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.THROW_SNOWBALL_AT_HUMAN, HumanThrowsSnowballAtHumanEventData);
