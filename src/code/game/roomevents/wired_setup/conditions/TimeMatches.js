var TimeMatches = class TimeMatches extends TimeBasedCondition {
  static {
    __name(this, "TimeMatches");
  }
  static SECONDS_CONTAINER_NAME = "second";
  static MINUTES_CONTAINER_NAME = "minute";
  static HOURS_CONTAINER_NAME = "hour";
  _secondFilter = null;
  _minuteFilter = null;
  _hourFilter = null;
  get code() {
    return ConditionCodes.TIME_MATCHES;
  }
  get inputMode() {
    return TimeBasedCondition.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let a = this.l("time.skip");
    let s = this.l("time.exact");
    let o = this.l("time.range");
    this._hourFilter = presetManager.createChronoRangeFilter(a, s, o, 0, 0, 23, 25);
    this._minuteFilter = presetManager.createChronoRangeFilter(a, s, o, 0, 0, 59, 25);
    this._secondFilter = presetManager.createChronoRangeFilter(a, s, o, 0, 0, 59, 25);
    let timezoneSection = this.createTimezoneSection(presetManager);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("time.hour_selection"), this._hourFilter),
      presetManager.createSection(this.l("time.minute_selection"), this._minuteFilter),
      presetManager.createSection(this.l("time.second_selection"), this._secondFilter),
      timezoneSection,
    );
  }
  onEditStart(triggerable) {
    super.onEditStart(triggerable);
    let t = triggerable.intParams[0];
    let r = triggerable.intParams[1];
    let a = triggerable.intParams[2];
    let s = triggerable.intParams[3];
    let o = triggerable.intParams[4];
    let d = triggerable.intParams[5];
    let c = triggerable.intParams[6];
    let f = triggerable.intParams[7];
    let l = triggerable.intParams[8];
    this._secondFilter.applyFilter(new ChronoFieldRangeFilter(TimeMatches.SECONDS_CONTAINER_NAME, t === 1, s, o, 0));
    this._minuteFilter.applyFilter(new ChronoFieldRangeFilter(TimeMatches.MINUTES_CONTAINER_NAME, r === 1, d, c, 0));
    this._hourFilter.applyFilter(new ChronoFieldRangeFilter(TimeMatches.HOURS_CONTAINER_NAME, a === 1, f, l, 0));
  }
  readIntParamsFromForm() {
    let filter = this._secondFilter.getFilter(TimeMatches.SECONDS_CONTAINER_NAME);
    let filter2 = this._minuteFilter.getFilter(TimeMatches.MINUTES_CONTAINER_NAME);
    let filter3 = this._hourFilter.getFilter(TimeMatches.HOURS_CONTAINER_NAME);
    return [
      filter.useFilter ? 1 : 0,
      filter2.useFilter ? 1 : 0,
      filter3.useFilter ? 1 : 0,
      filter.min,
      filter.max,
      filter2.min,
      filter2.max,
      filter3.min,
      filter3.max,
    ];
  }
};
