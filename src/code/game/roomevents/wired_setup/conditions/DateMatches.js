var DateMatches = class extends TimeBasedCondition {
  static {
    __name(this, "DateMatches");
  }
  _weekdayFilter = null;
  _dayFilter = null;
  _monthFilter = null;
  _yearFilter = null;
  get code() {
    return ConditionCodes.DATE_MATCHES;
  }
  get inputMode() {
    return TimeBasedCondition.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let skipLabel = this.l("time.skip");
    let exactLabel = this.l("time.exact");
    let rangeLabel = this.l("time.range");
    this._weekdayFilter = presetManager.createChronoMaskFilter(this.buildWeekdayLabels(), 2);
    this._dayFilter = presetManager.createChronoRangeFilter(skipLabel, exactLabel, rangeLabel, 1, 1, 31, 25);
    this._monthFilter = presetManager.createChronoMaskFilter(this.buildMonthLabels(), 3);
    this._yearFilter = presetManager.createChronoRangeFilter(skipLabel, exactLabel, rangeLabel, 0, 0, 9999, 35);
    let timezoneSection = this.createTimezoneSection(presetManager);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("time.weekday_selection"), this._weekdayFilter),
      presetManager.createSection(this.l("time.day_selection"), this._dayFilter),
      presetManager.createSection(this.l("time.month_selection"), this._monthFilter),
      presetManager.createSection(this.l("time.year_selection"), this._yearFilter),
      timezoneSection,
    );
  }
  onEditStart(triggerable) {
    super.onEditStart(triggerable);
    let dayUsesFilter = triggerable.intParams[0];
    let yearUsesFilter = triggerable.intParams[1];
    let weekdayMask = triggerable.intParams[2];
    let dayMin = triggerable.intParams[3];
    let dayMax = triggerable.intParams[4];
    let monthMask = triggerable.intParams[5];
    let yearMin = triggerable.intParams[6];
    let yearMax = triggerable.intParams[7];
    this._weekdayFilter.mask = weekdayMask;
    this._dayFilter.applyFilter(new ChronoFieldRangeFilter("day", dayUsesFilter === 1, dayMin, dayMax, 1));
    this._monthFilter.mask = monthMask;
    this._yearFilter.applyFilter(new ChronoFieldRangeFilter("year", yearUsesFilter === 1, yearMin, yearMax, 0));
  }
  readIntParamsFromForm() {
    let filter = this._dayFilter.getFilter("day");
    let yearFilter = this._yearFilter.getFilter("year");
    return [
      filter.useFilter ? 1 : 0,
      yearFilter.useFilter ? 1 : 0,
      this._weekdayFilter.mask,
      filter.min,
      filter.max,
      this._monthFilter.mask,
      yearFilter.min,
      yearFilter.max,
    ];
  }
  buildWeekdayLabels() {
    let labels = [];
    for (let i = 1; i <= 7; i += 1) labels.push(this.l(`time.weekday.${i}`));
    return labels;
  }
  buildMonthLabels() {
    let labels = [];
    for (let i = 1; i <= 12; i += 1) labels.push(this.l(`time.month.${i}`));
    return labels;
  }
};
