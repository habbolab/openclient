var CameraSlotData = class {
  static {
    __name(this, "CameraSlotData");
  }
  image = null;
  isEmpty = false;
  _date = null;
  setDate(date) {
    this._date = date;
  }
  get dateString() {
    return this._date == null
      ? ""
      : `${this._date.getDate()}/${this._date.getMonth() + 1}/${this._date.getFullYear()} ${this._date.getHours()}:${this.addLeadingZero(this._date.getMinutes())}`;
  }
  getDateTime() {
    return this._date?.getTime() ?? 0;
  }
  addLeadingZero(value) {
    let text = value.toString();
    return text.length === 1 ? `0${text}` : text;
  }
};
