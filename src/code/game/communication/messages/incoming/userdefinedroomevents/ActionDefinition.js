var ActionDefinition = class extends Triggerable {
  static {
    __name(this, "ActionDefinition");
  }
  constructor(e) {
    super(e);
  }
  readDefinitionSpecifics(e) {
    this._delayInPulses = e.readInteger();
  }
  get delayInPulses() {
    return this._delayInPulses;
  }
  set delayInPulses(e) {
    this._delayInPulses = e;
  }
};
