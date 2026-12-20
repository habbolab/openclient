var HumanLeftGameEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "HumanLeftGameEventData");
  }
  _humanGameObjectId = 0;
  get humanGameObjectId() {
    return this._humanGameObjectId;
  }
  constructor(id) {
    super(id);
  }
  parse(wrapper) {
    this._humanGameObjectId = wrapper.readInteger();
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.HUMAN_LEFT_GAME, HumanLeftGameEventData);
