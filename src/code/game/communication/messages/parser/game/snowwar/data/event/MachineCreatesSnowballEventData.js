var MachineCreatesSnowballEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "MachineCreatesSnowballEventData");
  }
  _snowBallMachineReference = 0;
  get snowBallMachineReference() {
    return this._snowBallMachineReference;
  }
  constructor(id) {
    super(id);
  }
  parse(wrapper) {
    this._snowBallMachineReference = wrapper.readInteger();
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.MACHINE_CREATES_SNOWBALL, MachineCreatesSnowballEventData);
