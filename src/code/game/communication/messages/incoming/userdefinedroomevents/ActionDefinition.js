var ActionDefinition = class extends Triggerable {
  static {
    __name(this, "ActionDefinition");
  }
  constructor(wrapper) {
    super(wrapper);
  }
  readDefinitionSpecifics(wrapper) {
    this._delayInPulses = wrapper.readInteger();
  }
  get delayInPulses() {
    return this._delayInPulses;
  }
  set delayInPulses(delayInPulses) {
    this._delayInPulses = delayInPulses;
  }
};
