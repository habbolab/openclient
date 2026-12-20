var HtmlTextParam = class HtmlTextParam extends TextParam {
  constructor(t, selectable = false, a = 0) {
    super(t, false, a);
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
