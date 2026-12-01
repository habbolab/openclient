var TimeBasedCondition = class extends DefaultConditionType {
  static {
    __name(this, "TimeBasedCondition");
  }
  _lastTimezone = "";
  _timezoneDropdown = null;
  _timezoneSection = null;
  _timezoneValues = null;
  onEditStart(e) {
    let t = e.stringParam === "" ? this._lastTimezone : e.stringParam;
    this.updateTimezoneOptions(t);
  }
  createTimezoneSection(e) {
    this._timezoneDropdown = e.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.timezone"), this.buildTimezoneOptions(this._lastTimezone)),
    );
    this._timezoneSection = e.createSection(this.l("time.timezone_selection"), this._timezoneDropdown);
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
    let t = this.getTimezones(e);
    this._timezoneValues = t;
    let r = [];
    for (let a = 0; a < t.length; a += 1) r.push(new ExpandableDropdownOption(a, t[a]));
    return r;
  }
  getTimezones(e) {
    let t = this.roomEvents.roomEngine;
    let r = t == null ? null : t.getProperty("wired.timezones");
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
    let e = this._timezoneDropdown.selectedId;
    if (e < 0 || e >= this._timezoneValues.length) return "";
    let t = this._timezoneValues[e];
    this._lastTimezone = t;
    return t;
  }
};
