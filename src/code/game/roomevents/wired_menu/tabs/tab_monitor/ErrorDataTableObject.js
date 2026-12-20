var ErrorDataTableObject = class ErrorDataTableObject {
  constructor(monitorTab, data, localization) {
    this._monitorTab = monitorTab;
    this._data = data;
    this._localization = localization;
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
    let data = t.data;
    switch (e) {
      case WiredMenuMonitorTab.LOG_COLUMN_QUANTITY:
        return this._data.throwCount !== data.throwCount;
      case WiredMenuMonitorTab.LOG_COLUMN_LATEST:
        return this._data.msSinceLastOccurrence !== data.msSinceLastOccurrence;
      default:
        return false;
    }
  }
  isUpdated(e) {
    let data = e.data;
    return this._data.msSinceLastOccurrence !== data.msSinceLastOccurrence || this._data.throwCount !== data.throwCount;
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
    let date = new Date(e);
    let fullYear = date.getFullYear();
    let a = date.getMonth() + 1;
    let date2 = date.getDate();
    let hours = date.getHours();
    let minutes = date.getMinutes();
    let seconds = date.getSeconds();
    return `${fullYear}-${ErrorDataTableObject.addLeadingZero(a)}-${ErrorDataTableObject.addLeadingZero(date2)} ${ErrorDataTableObject.addLeadingZero(hours)}:${ErrorDataTableObject.addLeadingZero(minutes)}:${ErrorDataTableObject.addLeadingZero(seconds)}`;
  }
  static addLeadingZero(e) {
    return e < 10 ? `0${e}` : String(e);
  }
};
