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
    let placeholder = "YYYY/MM/DD HH:MM";
    this._startDateInput = presetManager.createTextInput(
      new TextInputParam("", 1e3, null, -1, null, true, placeholder),
    );
    this._endDateInput = presetManager.createTextInput(new TextInputParam("", 1e3, null, -1, null, true, placeholder));
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("startdate"), this._startDateInput),
      presetManager.createSection(this.l("enddate"), this._endDateInput),
    );
  }
  readIntParamsFromForm() {
    let params = [];
    let startTime = DateRangeActive.parseDate(this._startDateInput.text);
    if (!Number.isNaN(startTime)) {
      params.push(Math.trunc(startTime / 1e3));
      let endTime = DateRangeActive.parseDate(this._endDateInput.text);
      if (!Number.isNaN(endTime)) {
        params.push(Math.trunc(endTime / 1e3));
      }
    }
    return params;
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
  static parseDate(text) {
    return Date.parse(text);
  }
  static formatDate(date) {
    let year = date.getFullYear().toString().padStart(4, "0");
    let month = (date.getMonth() + 1).toString().padStart(2, "0");
    let day = date.getDate().toString().padStart(2, "0");
    let hours = date.getHours().toString().padStart(2, "0");
    let minutes = date.getMinutes().toString().padStart(2, "0");
    return `${year}/${month}/${day} ${hours}:${minutes}`;
  }
};
