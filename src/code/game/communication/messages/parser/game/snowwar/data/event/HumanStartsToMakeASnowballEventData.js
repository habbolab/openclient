var HumanStartsToMakeASnowballEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "HumanStartsToMakeASnowballEventData");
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
SnowWarGameEventData.register(
  SnowWarGameEventData.HUMAN_STARTS_TO_MAKE_A_SNOWBALL,
  HumanStartsToMakeASnowballEventData,
);
