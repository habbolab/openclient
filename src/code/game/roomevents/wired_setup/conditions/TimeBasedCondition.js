var TimeBasedCondition = class extends DefaultConditionType {
  static {
    __name(this, "TimeBasedCondition");
  }
  _lastTimezone = "";
  _timezoneDropdown = null;
  _timezoneSection = null;
  _timezoneValues = null;
  onEditStart(triggerable) {
    let t = triggerable.stringParam === "" ? this._lastTimezone : triggerable.stringParam;
    this.updateTimezoneOptions(t);
  }
  createTimezoneSection(presetManager) {
    this._timezoneDropdown = presetManager.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.timezone"), this.buildTimezoneOptions(this._lastTimezone)),
    );
    this._timezoneSection = presetManager.createSection(this.l("time.timezone_selection"), this._timezoneDropdown);
    this._timezoneSection.visible = this._timezoneValues != null && this._timezoneValues.length > 1;
    return this._timezoneSection;
  }
  updateTimezoneOptions(e) {
    if (this._timezoneDropdown == null) {
      this.buildTimezoneOptions(e);
      return;
    }
    let t = this.buildTimezoneOptions(e);
    let r = t.length > 0 ? 0 : -1;
    this._timezoneDropdown.reinit(t, r);
    if (this._timezoneSection != null) {
      this._timezoneSection.visible = t.length > 1;
    }
  }
  buildTimezoneOptions(e) {
    let timezones = this.getTimezones(e);
    this._timezoneValues = timezones;
    let r = [];
    for (let i = 0; i < timezones.length; i += 1) r.push(new ExpandableDropdownOption(i, timezones[i]));
    return r;
  }
  getTimezones(e) {
    let roomEngine = this.roomEvents.roomEngine;
    let r = roomEngine == null ? null : roomEngine.getProperty("wired.timezones");
    let a = r == null || r === "" ? ["UTC"] : r.split(",");
    let s = [];
    if (e !== "") {
      s.push(e);
    }
    for (let o of a)
      if (o !== e) {
        s.push(o);
      }
    return s;
  }
  readStringParamFromForm() {
    if (this._timezoneDropdown == null || this._timezoneValues == null) return "";
    let selectedId = this._timezoneDropdown.selectedId;
    if (selectedId < 0 || selectedId >= this._timezoneValues.length) return "";
    let t = this._timezoneValues[selectedId];
    this._lastTimezone = t;
    return t;
  }
};
