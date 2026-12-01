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
  parse(e) {
    this._onDuty = e.readBoolean();
    this._guidesOnDuty = e.readInteger();
    this._helpersOnDuty = e.readInteger();
    this._guardiansOnDuty = e.readInteger();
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
