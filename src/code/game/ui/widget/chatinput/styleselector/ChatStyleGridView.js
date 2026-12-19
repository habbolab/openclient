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
  static _r6015a853ce0cd6 = 8;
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
    let t = this._window.findChildByName("font_size_title");
    let r = this.fontSizeList;
    let a = this.grid;
    if (t && r && a && r.x < t.right + ChatStyleGridView._r6015a853ce0cd6) {
      this._window.width += t.right + ChatStyleGridView._r6015a853ce0cd6 - r.x;
      a.x = Math.floor((this._window.width - a.width) / 2);
    }
    let s = new FlashRectangle();
    e.getGlobalRectangle(s);
    let o = this._window.parent;
    o.x = s.right - this._window.width;
    o.y = s.bottom - this._window.height;
    let d = new FlashPoint();
    o.getGlobalPosition(d);
    if (d.x < ChatStyleGridView.SCREEN_LEFT_BORDER) {
      o.x += ChatStyleGridView.SCREEN_LEFT_BORDER - d.x;
    }
    o.x = s.x;
    o.y = s.bottom - ChatStyleGridView.CHAT_BAR_POPUP_OFFSET - this._window.height;
  }
};
