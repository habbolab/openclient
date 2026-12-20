var DateRangeActive = class DateRangeActive extends DefaultConditionType {
  static {
    __name(this, "DateRangeActive");
  }
  static DATE_FORMAT = "yyyy/MM/dd HH:mm";
  _startDateInput = null;
  _endDateInput = null;
  get code() {
    return ConditionCodes.DATE_RANGE_ACTIVE;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let a = "YYYY/MM/DD HH:MM";
    this._startDateInput = presetManager.createTextInput(new TextInputParam("", 1e3, null, -1, null, true, a));
    this._endDateInput = presetManager.createTextInput(new TextInputParam("", 1e3, null, -1, null, true, a));
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("startdate"), this._startDateInput),
      presetManager.createSection(this.l("enddate"), this._endDateInput),
    );
  }
  readIntParamsFromForm() {
    let e = [];
    let t = DateRangeActive.parseDate(this._startDateInput.text);
    if (!Number.isNaN(t)) {
      e.push(Math.trunc(t / 1e3));
      let r = DateRangeActive.parseDate(this._endDateInput.text);
      if (!Number.isNaN(r)) {
        e.push(Math.trunc(r / 1e3));
      }
    }
    return e;
  }
  onEditStart(triggerable) {
    if (triggerable.intParams.length > 0) {
      let date = new Date(triggerable.intParams[0] * 1e3);
      this._startDateInput.text = DateRangeActive.formatDate(date);
    } else this._startDateInput.text = "";
    if (triggerable.intParams.length > 1) {
      let date = new Date(triggerable.intParams[1] * 1e3);
      this._endDateInput.text = DateRangeActive.formatDate(date);
    } else this._endDateInput.text = "";
  }
  static parseDate(e) {
    return Date.parse(e);
  }
  static formatDate(e) {
    let t = e.getFullYear().toString().padStart(4, "0");
    let r = (e.getMonth() + 1).toString().padStart(2, "0");
    let a = e.getDate().toString().padStart(2, "0");
    let s = e.getHours().toString().padStart(2, "0");
    let o = e.getMinutes().toString().padStart(2, "0");
    return `${t}/${r}/${a} ${s}:${o}`;
  }
};
