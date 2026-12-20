var GuideOnDutyStatusMessageParser = class {
  static {
    __name(this, "GuideOnDutyStatusMessageParser");
  }
  _onDuty = false;
  _guidesOnDuty = 0;
  _helpersOnDuty = 0;
  _guardiansOnDuty = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._onDuty = wrapper.readBoolean();
    this._guidesOnDuty = wrapper.readInteger();
    this._helpersOnDuty = wrapper.readInteger();
    this._guardiansOnDuty = wrapper.readInteger();
    return true;
  }
  get onDuty() {
    return this._onDuty;
  }
  get helpersOnDuty() {
    return this._helpersOnDuty;
  }
  get guardiansOnDuty() {
    return this._guardiansOnDuty;
  }
  get guidesOnDuty() {
    return this._guidesOnDuty;
  }
};
