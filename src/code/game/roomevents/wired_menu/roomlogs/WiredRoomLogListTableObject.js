var WiredRoomLogListTableObject = class WiredRoomLogListTableObject {
  constructor(controller, element) {
    this._controller = controller;
    this._element = element;
  }
  static {
    __name(this, "WiredRoomLogListTableObject");
  }
  static COLOR_INFO = 4607;
  static COLOR_WARN = 11757568;
  static COLOR_ERROR = 14362624;
  static COLOR_DEBUG = 10158534;
  static COLORS = [
    WiredRoomLogListTableObject.COLOR_INFO,
    WiredRoomLogListTableObject.COLOR_WARN,
    WiredRoomLogListTableObject.COLOR_ERROR,
    WiredRoomLogListTableObject.COLOR_DEBUG,
  ];
  get identifier() {
    return String(this._element.id);
  }
  get element() {
    return this._element;
  }
  getTableCell(column) {
    let color = WiredRoomLogListTableObject.COLORS[this._element.logLevel] ?? WiredRoomLogListTableObject.COLOR_INFO;
    switch (column) {
      case WiredRoomLogListView.LOG_COLUMN_TIMESTAMP:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this._element.timestampStr,
          false,
          true,
          null,
          null,
          false,
          null,
          color,
        );
      case WiredRoomLogListView.LOG_COLUMN_SOURCE:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this.localize(`wiredmenu.logs_overview.log_source.${this._element.logSource}`),
          false,
          false,
          null,
          null,
          false,
          null,
          color,
        );
      case WiredRoomLogListView.LOG_COLUMN_LEVEL:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this.localize(`wiredmenu.logs_overview.log_level.${this._element.logLevel}`),
          false,
          false,
          null,
          null,
          false,
          null,
          color,
        );
      case WiredRoomLogListView.LOG_COLUMN_MESSAGE:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this._element.logMessage,
          false,
          true,
          null,
          null,
          false,
          null,
          color,
        );
      default:
        return new TableCell(TableCell.TYPE_TEXT, "", false, false, null, null, false, null, color);
    }
  }
  isPropertyUpdated(column, other) {
    return false;
  }
  isUpdated(other) {
    return false;
  }
  localize(key) {
    return this._controller.localizationManager.getLocalization(key);
  }
};
