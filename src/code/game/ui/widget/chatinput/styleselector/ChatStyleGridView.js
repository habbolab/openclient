var ChatStyleGridView = class ChatStyleGridView {
  constructor(selector) {
    this._selector = selector;
    let content = this._selector?.chatInputView.widget.assets?.getAssetByName("styleselector_menu_new_xml")?.content;
    this._window = content != null ? this._selector?.chatInputView.widget.windowManager?.buildFromXML(content) : null;
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  static {
    __name(this, "ChatStyleGridView");
  }
  static CHAT_BAR_POPUP_OFFSET = 55;
  static FONT_SIZE_TITLE_SPACING = 8;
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
  alignToSelector(selectorWindow) {
    if (this._window == null || this._window.parent == null) return;
    let fontSizeTitle = this._window.findChildByName("font_size_title");
    let fontSizeList = this.fontSizeList;
    let grid = this.grid;
    if (
      fontSizeTitle &&
      fontSizeList &&
      grid &&
      fontSizeList.x < fontSizeTitle.right + ChatStyleGridView.FONT_SIZE_TITLE_SPACING
    ) {
      this._window.width += fontSizeTitle.right + ChatStyleGridView.FONT_SIZE_TITLE_SPACING - fontSizeList.x;
      grid.x = Math.floor((this._window.width - grid.width) / 2);
    }
    let flashRectangle = new FlashRectangle();
    selectorWindow.getGlobalRectangle(flashRectangle);
    let parent = this._window.parent;
    parent.x = flashRectangle.right - this._window.width;
    parent.y = flashRectangle.bottom - this._window.height;
    let flashPoint = new FlashPoint();
    parent.getGlobalPosition(flashPoint);
    if (flashPoint.x < ChatStyleGridView.SCREEN_LEFT_BORDER) {
      parent.x += ChatStyleGridView.SCREEN_LEFT_BORDER - flashPoint.x;
    }
    parent.x = flashRectangle.x;
    parent.y = flashRectangle.bottom - ChatStyleGridView.CHAT_BAR_POPUP_OFFSET - this._window.height;
  }
};
