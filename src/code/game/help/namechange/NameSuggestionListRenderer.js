var NameSuggestionListRenderer = class NameSuggestionListRenderer {
  constructor(e) {
    this._main = e;
  }
  static {
    __name(this, "NameSuggestionListRenderer");
  }
  static MARGIN_X = 5;
  static MARGIN_Y = 5;
  _offsetX = 0;
  _offsetY = 0;
  _rect = null;
  dispose() {
    this._main = null;
  }
  render(e, t) {
    for (; t.numChildren > 0;) t.removeChildAt(0)?.dispose();
    t.parent?.invalidate();
    this._offsetX = 0;
    this._offsetY = 0;
    this._rect = t.rectangle.clone();
    this._rect.height = 150;
    for (let r of e) {
      let a = this.createItem(r);
      if (a != null) {
        if (this.fit(a)) {
          t.addChild(a);
        } else {
          a.dispose();
        }
      }
    }
    return t.numChildren === 0 ? 0 : (t.getChildAt(t.numChildren - 1)?.bottom ?? 0);
  }
  fit(e) {
    return this._rect == null ||
      e.width > this._rect.width ||
      e.width < 2 ||
      this._offsetY + e.height > this._rect.height
      ? false
      : this._offsetX + e.width > this._rect.width
        ? ((this._offsetX = 0), (this._offsetY += e.height + NameSuggestionListRenderer.MARGIN_Y), this.fit(e))
        : ((e.x += this._offsetX),
          (e.y += this._offsetY),
          (this._offsetX += e.width + NameSuggestionListRenderer.MARGIN_X),
          true);
  }
  createItem(e) {
    let t = this._main?.buildXmlWindow("welcome_name_suggestion_item");
    return t == null ? null : ((t.text = e), t);
  }
};
