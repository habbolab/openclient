var TimeBasedCondition = class extends DefaultConditionType {
  static {
    __name(this, "TimeBasedCondition");
  }
  _lastTimezone = "";
  _timezoneDropdown = null;
  _timezoneSection = null;
  _timezoneValues = null;
  onEditStart(triggerable) {
    let timezone = triggerable.stringParam === "" ? this._lastTimezone : triggerable.stringParam;
    this.updateTimezoneOptions(timezone);
  }
  createTimezoneSection(presetManager) {
    this._timezoneDropdown = presetManager.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.timezone"), this.buildTimezoneOptions(this._lastTimezone)),
    );
    this._timezoneSection = presetManager.createSection(this.l("time.timezone_selection"), this._timezoneDropdown);
    this._timezoneSection.visible = this._timezoneValues != null && this._timezoneValues.length > 1;
    return this._timezoneSection;
  }
  updateTimezoneOptions(timezone) {
    if (this._timezoneDropdown == null) {
      this.buildTimezoneOptions(timezone);
      return;
    }
    let options = this.buildTimezoneOptions(timezone);
    let selectedId = options.length > 0 ? 0 : -1;
    this._timezoneDropdown.reinit(options, selectedId);
    if (this._timezoneSection != null) {
      this._timezoneSection.visible = options.length > 1;
    }
  }
  buildTimezoneOptions(firstTimezone) {
    let timezones = this.getTimezones(firstTimezone);
    this._timezoneValues = timezones;
    let options = [];
    for (let i = 0; i < timezones.length; i += 1) options.push(new ExpandableDropdownOption(i, timezones[i]));
    return options;
  }
  getTimezones(firstTimezone) {
    let roomEngine = this.roomEvents.roomEngine;
    let timezoneProperty = roomEngine == null ? null : roomEngine.getProperty("wired.timezones");
    let available = timezoneProperty == null || timezoneProperty === "" ? ["UTC"] : timezoneProperty.split(",");
    let timezones = [];
    if (firstTimezone !== "") {
      timezones.push(firstTimezone);
    }
    for (let timezone of available)
      if (timezone !== firstTimezone) {
        timezones.push(timezone);
      }
    return timezones;
  }
  readStringParamFromForm() {
    if (this._timezoneDropdown == null || this._timezoneValues == null) return "";
    let selectedId = this._timezoneDropdown.selectedId;
    if (selectedId < 0 || selectedId >= this._timezoneValues.length) return "";
    let timezone = this._timezoneValues[selectedId];
    this._lastTimezone = timezone;
    return timezone;
  }
};
