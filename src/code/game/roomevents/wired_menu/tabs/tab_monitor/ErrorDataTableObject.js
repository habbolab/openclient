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
  isPropertyUpdated(column, other) {
    let data = other.data;
    switch (column) {
      case WiredMenuMonitorTab.LOG_COLUMN_QUANTITY:
        return this._data.throwCount !== data.throwCount;
      case WiredMenuMonitorTab.LOG_COLUMN_LATEST:
        return this._data.msSinceLastOccurrence !== data.msSinceLastOccurrence;
      default:
        return false;
    }
  }
  isUpdated(other) {
    let data = other.data;
    return this._data.msSinceLastOccurrence !== data.msSinceLastOccurrence || this._data.throwCount !== data.throwCount;
  }
  getTableCell(column) {
    switch (column) {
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
    let timestamp = Date.now() - this._data.msSinceLastOccurrence;
    timestamp -= timestamp % 1e3;
    return ErrorDataTableObject.convertTimestamp(timestamp);
  }
  static convertTimestamp(timestamp) {
    let date = new Date(timestamp);
    let fullYear = date.getFullYear();
    let month = date.getMonth() + 1;
    let dayOfMonth = date.getDate();
    let hours = date.getHours();
    let minutes = date.getMinutes();
    let seconds = date.getSeconds();
    return `${fullYear}-${ErrorDataTableObject.addLeadingZero(month)}-${ErrorDataTableObject.addLeadingZero(dayOfMonth)} ${ErrorDataTableObject.addLeadingZero(hours)}:${ErrorDataTableObject.addLeadingZero(minutes)}:${ErrorDataTableObject.addLeadingZero(seconds)}`;
  }
  static addLeadingZero(value) {
    return value < 10 ? `0${value}` : String(value);
  }
};
