var HumanLeftGameEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "HumanLeftGameEventData");
  }
  _humanGameObjectId = 0;
  get humanGameObjectId() {
    return this._humanGameObjectId;
  }
  constructor(e) {
    super(e);
  }
  parse(e) {
    this._humanGameObjectId = e.readInteger();
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.HUMAN_LEFT_GAME, HumanLeftGameEventData);
