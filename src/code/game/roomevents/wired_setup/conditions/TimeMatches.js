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
    let skipLabel = this.l("time.skip");
    let exactLabel = this.l("time.exact");
    let rangeLabel = this.l("time.range");
    this._hourFilter = presetManager.createChronoRangeFilter(skipLabel, exactLabel, rangeLabel, 0, 0, 23, 25);
    this._minuteFilter = presetManager.createChronoRangeFilter(skipLabel, exactLabel, rangeLabel, 0, 0, 59, 25);
    this._secondFilter = presetManager.createChronoRangeFilter(skipLabel, exactLabel, rangeLabel, 0, 0, 59, 25);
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
    let useSecond = triggerable.intParams[0];
    let useMinute = triggerable.intParams[1];
    let useHour = triggerable.intParams[2];
    let secondMin = triggerable.intParams[3];
    let secondMax = triggerable.intParams[4];
    let minuteMin = triggerable.intParams[5];
    let minuteMax = triggerable.intParams[6];
    let hourMin = triggerable.intParams[7];
    let hourMax = triggerable.intParams[8];
    this._secondFilter.applyFilter(
      new ChronoFieldRangeFilter(TimeMatches.SECONDS_CONTAINER_NAME, useSecond === 1, secondMin, secondMax, 0),
    );
    this._minuteFilter.applyFilter(
      new ChronoFieldRangeFilter(TimeMatches.MINUTES_CONTAINER_NAME, useMinute === 1, minuteMin, minuteMax, 0),
    );
    this._hourFilter.applyFilter(
      new ChronoFieldRangeFilter(TimeMatches.HOURS_CONTAINER_NAME, useHour === 1, hourMin, hourMax, 0),
    );
  }
  readIntParamsFromForm() {
    let filter = this._secondFilter.getFilter(TimeMatches.SECONDS_CONTAINER_NAME);
    let minuteFilter = this._minuteFilter.getFilter(TimeMatches.MINUTES_CONTAINER_NAME);
    let hourFilter = this._hourFilter.getFilter(TimeMatches.HOURS_CONTAINER_NAME);
    return [
      filter.useFilter ? 1 : 0,
      minuteFilter.useFilter ? 1 : 0,
      hourFilter.useFilter ? 1 : 0,
      filter.min,
      filter.max,
      minuteFilter.min,
      minuteFilter.max,
      hourFilter.min,
      hourFilter.max,
    ];
  }
};
