var VariableLeaderboardColumnHeaderView = class VariableLeaderboardColumnHeaderView {
  static {
    __name(this, "VariableLeaderboardColumnHeaderView");
  }
  static USERNAME_TEXT_OFFSET = 0;
  _window;
  _disposed = false;
  constructor(headerTemplate) {
    this._window = headerTemplate.clone();
  }
  setColumn(columnType, label, sortMode, x, width) {
    columnType |= 0;
    x |= 0;
    width |= 0;
    this._window.x = x;
    this._window.width = width;
    let isUsername = columnType === VariableLeaderboardColumnType.USERNAME;
    let headerText = this.headerText;
    headerText.x = isUsername ? VariableLeaderboardColumnHeaderView.USERNAME_TEXT_OFFSET : 0;
    headerText.width = width - headerText.x;
    headerText.text = label;
    headerText.autoSize = isUsername ? TextFieldAutoSize.NONE : TextFieldAutoSize.CENTER;
    this._window.visible = true;
  }
  hide() {
    this._window.visible = false;
  }
  get window() {
    return this._window;
  }
  dispose() {
    if (!this._disposed) {
      if (this._window != null && !this._window.disposed) {
        this._window.dispose();
      }
      this._window = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get headerText() {
    return this._window.findChildByName("header_text");
  }
};
