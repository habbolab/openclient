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
  buildInputs(e, t, r) {
    let a = this.l("time.skip");
    let s = this.l("time.exact");
    let o = this.l("time.range");
    this._weekdayFilter = e.createChronoMaskFilter(this.buildWeekdayLabels(), 2);
    this._dayFilter = e.createChronoRangeFilter(a, s, o, 1, 1, 31, 25);
    this._monthFilter = e.createChronoMaskFilter(this.buildMonthLabels(), 3);
    this._yearFilter = e.createChronoRangeFilter(a, s, o, 0, 0, 9999, 35);
    let d = this.createTimezoneSection(e);
    r.addElements(
      e.createSection(this.l("time.weekday_selection"), this._weekdayFilter),
      e.createSection(this.l("time.day_selection"), this._dayFilter),
      e.createSection(this.l("time.month_selection"), this._monthFilter),
      e.createSection(this.l("time.year_selection"), this._yearFilter),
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
    this._weekdayFilter.mask = a;
    this._dayFilter.applyFilter(new ChronoFieldRangeFilter("day", t === 1, s, o, 1));
    this._monthFilter.mask = d;
    this._yearFilter.applyFilter(new ChronoFieldRangeFilter("year", r === 1, c, f, 0));
  }
  readIntParamsFromForm() {
    let e = this._dayFilter.getFilter("day");
    let t = this._yearFilter.getFilter("year");
    return [
      e.useFilter ? 1 : 0,
      t.useFilter ? 1 : 0,
      this._weekdayFilter.mask,
      e.min,
      e.max,
      this._monthFilter.mask,
      t.min,
      t.max,
    ];
  }
  buildWeekdayLabels() {
    let e = [];
    for (let t = 1; t <= 7; t += 1) e.push(this.l(`time.weekday.${t}`));
    return e;
  }
  buildMonthLabels() {
    let e = [];
    for (let t = 1; t <= 12; t += 1) e.push(this.l(`time.month.${t}`));
    return e;
  }
};
