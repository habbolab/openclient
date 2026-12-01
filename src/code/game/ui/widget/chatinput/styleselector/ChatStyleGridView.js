var ChatStyleGridView = class ChatStyleGridView {
  constructor(e) {
    this._selector = e;
    let r = this._selector?.chatInputView.widget.assets?.getAssetByName("styleselector_menu_new_xml")?.content;
    this._window = r != null ? this._selector?.chatInputView.widget.windowManager?.buildFromXML(r) : null;
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  static {
    __name(this, "ChatStyleGridView");
  }
  static CHAT_BAR_POPUP_OFFSET = 55;
  static SCREEN_LEFT_BORDER = 92;
  _window;
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._selector = null;
  }
  get disposed() {
    return this._window == null;
  }
  get grid() {
    return this._window?.findChildByName("itemgrid");
  }
  get fontSizeList() {
    return this._window?.findChildByName("font_size_list");
  }
  get window() {
    return this._window;
  }
  alignToSelector(e) {
    if (this._window == null || this._window.parent == null) return;
    let t = new FlashRectangle();
    e.getGlobalRectangle(t);
    let r = this._window.parent;
    r.x = t.right - this._window.width;
    r.y = t.bottom - this._window.height;
    let a = new FlashPoint();
    r.getGlobalPosition(a);
    if (a.x < ChatStyleGridView.SCREEN_LEFT_BORDER) {
      r.x += ChatStyleGridView.SCREEN_LEFT_BORDER - a.x;
    }
    r.x = t.x;
    r.y = t.bottom - ChatStyleGridView.CHAT_BAR_POPUP_OFFSET - this._window.height;
  }
};
