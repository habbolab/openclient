var ErrorDataTableObject = class ErrorDataTableObject {
  constructor(e, t, r) {
    this._monitorTab = e;
    this._data = t;
    this._localization = r;
  }
  static {
    __name(this, "ErrorDataTableObject");
  }
  get data() {
    return this._data;
  }
  get identifier() {
    return String(this._data.errorId);
  }
  isPropertyUpdated(e, t) {
    let r = t.data;
    switch (e) {
      case WiredMenuMonitorTab.LOG_COLUMN_QUANTITY:
        return this._data.throwCount !== r.throwCount;
      case WiredMenuMonitorTab.LOG_COLUMN_LATEST:
        return this._data.msSinceLastOccurrence !== r.msSinceLastOccurrence;
      default:
        return false;
    }
  }
  isUpdated(e) {
    let t = e.data;
    return this._data.msSinceLastOccurrence !== t.msSinceLastOccurrence || this._data.throwCount !== t.throwCount;
  }
  getTableCell(e) {
    switch (e) {
      case WiredMenuMonitorTab.LOG_COLUMN_TYPE:
        return new TableCell(TableCell.TYPE_LINK, this._data.errorName, false, false, null, this.onLinkClicked);
      case WiredMenuMonitorTab.LOG_COLUMN_CATEGORY:
        return new TableCell(TableCell.TYPE_TEXT, this._data.category);
      case WiredMenuMonitorTab.LOG_COLUMN_QUANTITY:
        return new TableCell(TableCell.TYPE_TEXT, String(this._data.throwCount));
      case WiredMenuMonitorTab.LOG_COLUMN_LATEST:
        return this._data.msSinceLastOccurrence < 0
          ? new TableCell(TableCell.TYPE_TEXT, "/")
          : new TableCell(
              TableCell.TYPE_TEXT,
              FriendlyTime.getFriendlyTime(this._localization, this._data.msSinceLastOccurrence / 1e3, ".ago", 3),
              false,
              false,
              null,
              null,
              false,
              this.timestampString,
            );
      default:
        return new TableCell(TableCell.TYPE_TEXT, "");
    }
  }
  onLinkClicked = __name(() => {
    this._monitorTab.onErrorLinkClicked(this._data);
  }, "onLinkClicked");
  get timestampString() {
    let e = Date.now() - this._data.msSinceLastOccurrence;
    e -= e % 1e3;
    return ErrorDataTableObject.convertTimestamp(e);
  }
  static convertTimestamp(e) {
    let t = new Date(e);
    let r = t.getFullYear();
    let a = t.getMonth() + 1;
    let s = t.getDate();
    let o = t.getHours();
    let d = t.getMinutes();
    let c = t.getSeconds();
    return `${r}-${ErrorDataTableObject.addLeadingZero(a)}-${ErrorDataTableObject.addLeadingZero(s)} ${ErrorDataTableObject.addLeadingZero(o)}:${ErrorDataTableObject.addLeadingZero(d)}:${ErrorDataTableObject.addLeadingZero(c)}`;
  }
  static addLeadingZero(e) {
    return e < 10 ? `0${e}` : String(e);
  }
};
