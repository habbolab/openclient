var HumanGetsSnowballsFromMachineEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "HumanGetsSnowballsFromMachineEventData");
  }
  _humanGameObjectId = 0;
  _snowBallMachineReference = 0;
  get humanGameObjectId() {
    return this._humanGameObjectId;
  }
  get snowBallMachineReference() {
    return this._snowBallMachineReference;
  }
  constructor(id) {
    super(id);
  }
  parse(wrapper) {
    this._humanGameObjectId = wrapper.readInteger();
    this._snowBallMachineReference = wrapper.readInteger();
  }
};
SnowWarGameEventData.register(
  SnowWarGameEventData.HUMAN_GETS_SNOWBALLS_FROM_MACHINE,
  HumanGetsSnowballsFromMachineEventData,
);
