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
  buildInputs(e, t, r) {
    let a = this.l("time.skip");
    let s = this.l("time.exact");
    let o = this.l("time.range");
    this._hourFilter = e.createChronoRangeFilter(a, s, o, 0, 0, 23, 25);
    this._minuteFilter = e.createChronoRangeFilter(a, s, o, 0, 0, 59, 25);
    this._secondFilter = e.createChronoRangeFilter(a, s, o, 0, 0, 59, 25);
    let d = this.createTimezoneSection(e);
    r.addElements(
      e.createSection(this.l("time.hour_selection"), this._hourFilter),
      e.createSection(this.l("time.minute_selection"), this._minuteFilter),
      e.createSection(this.l("time.second_selection"), this._secondFilter),
      d,
    );
  }
  onEditStart(e) {
    super.onEditStart(e);
    let t = e.intParams[0];
    let r = e.intParams[1];
    let a = e.intParams[2];
    let s = e.intParams[3];
    let o = e.intParams[4];
    let d = e.intParams[5];
    let c = e.intParams[6];
    let f = e.intParams[7];
    let l = e.intParams[8];
    this._secondFilter.applyFilter(new ChronoFieldRangeFilter(TimeMatches.SECONDS_CONTAINER_NAME, t === 1, s, o, 0));
    this._minuteFilter.applyFilter(new ChronoFieldRangeFilter(TimeMatches.MINUTES_CONTAINER_NAME, r === 1, d, c, 0));
    this._hourFilter.applyFilter(new ChronoFieldRangeFilter(TimeMatches.HOURS_CONTAINER_NAME, a === 1, f, l, 0));
  }
  readIntParamsFromForm() {
    let e = this._secondFilter.getFilter(TimeMatches.SECONDS_CONTAINER_NAME);
    let t = this._minuteFilter.getFilter(TimeMatches.MINUTES_CONTAINER_NAME);
    let r = this._hourFilter.getFilter(TimeMatches.HOURS_CONTAINER_NAME);
    return [e.useFilter ? 1 : 0, t.useFilter ? 1 : 0, r.useFilter ? 1 : 0, e.min, e.max, t.min, t.max, r.min, r.max];
  }
};
