var HumanStartsToMakeASnowballEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "HumanStartsToMakeASnowballEventData");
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
SnowWarGameEventData.register(
  SnowWarGameEventData.HUMAN_STARTS_TO_MAKE_A_SNOWBALL,
  HumanStartsToMakeASnowballEventData,
);
