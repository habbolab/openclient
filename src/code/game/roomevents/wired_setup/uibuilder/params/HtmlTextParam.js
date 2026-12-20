var HtmlTextParam = class HtmlTextParam extends TextParam {
  constructor(mode, selectable = false, maxLines = 0) {
    super(mode, false, maxLines);
    this._selectable = selectable;
  }
  static {
    __name(this, "HtmlTextParam");
  }
  static DEFAULT = new HtmlTextParam(TextParam.MODE_MULTILINE);
  get selectable() {
    return this._selectable;
  }
};
