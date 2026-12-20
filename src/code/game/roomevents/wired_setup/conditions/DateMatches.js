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
    let a = this.l("time.skip");
    let s = this.l("time.exact");
    let o = this.l("time.range");
    this._weekdayFilter = presetManager.createChronoMaskFilter(this.buildWeekdayLabels(), 2);
    this._dayFilter = presetManager.createChronoRangeFilter(a, s, o, 1, 1, 31, 25);
    this._monthFilter = presetManager.createChronoMaskFilter(this.buildMonthLabels(), 3);
    this._yearFilter = presetManager.createChronoRangeFilter(a, s, o, 0, 0, 9999, 35);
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
    let t = triggerable.intParams[0];
    let r = triggerable.intParams[1];
    let a = triggerable.intParams[2];
    let s = triggerable.intParams[3];
    let o = triggerable.intParams[4];
    let d = triggerable.intParams[5];
    let c = triggerable.intParams[6];
    let f = triggerable.intParams[7];
    this._weekdayFilter.mask = a;
    this._dayFilter.applyFilter(new ChronoFieldRangeFilter("day", t === 1, s, o, 1));
    this._monthFilter.mask = d;
    this._yearFilter.applyFilter(new ChronoFieldRangeFilter("year", r === 1, c, f, 0));
  }
  readIntParamsFromForm() {
    let filter = this._dayFilter.getFilter("day");
    let filter2 = this._yearFilter.getFilter("year");
    return [
      filter.useFilter ? 1 : 0,
      filter2.useFilter ? 1 : 0,
      this._weekdayFilter.mask,
      filter.min,
      filter.max,
      this._monthFilter.mask,
      filter2.min,
      filter2.max,
    ];
  }
  buildWeekdayLabels() {
    let e = [];
    for (let i = 1; i <= 7; i += 1) e.push(this.l(`time.weekday.${i}`));
    return e;
  }
  buildMonthLabels() {
    let e = [];
    for (let i = 1; i <= 12; i += 1) e.push(this.l(`time.month.${i}`));
    return e;
  }
};
