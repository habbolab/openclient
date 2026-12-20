var VariableLeaderboardColumnHeaderView = class VariableLeaderboardColumnHeaderView {
  static {
    __name(this, "VariableLeaderboardColumnHeaderView");
  }
  static USERNAME_TEXT_OFFSET = 0;
  _window;
  _disposed = false;
  constructor(e) {
    this._window = e.clone();
  }
  setColumn(e, t, r, a, s) {
    e |= 0;
    a |= 0;
    s |= 0;
    this._window.x = a;
    this._window.width = s;
    let o = e === VariableLeaderboardColumnType.USERNAME;
    let headerText = this.headerText;
    headerText.x = o ? VariableLeaderboardColumnHeaderView.USERNAME_TEXT_OFFSET : 0;
    headerText.width = s - headerText.x;
    headerText.text = t;
    headerText.autoSize = o ? TextFieldAutoSize.NONE : TextFieldAutoSize.CENTER;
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
