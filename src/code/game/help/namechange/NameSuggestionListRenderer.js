var NameSuggestionListRenderer = class NameSuggestionListRenderer {
  constructor(main) {
    this._main = main;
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
      let item = this.createItem(r);
      if (item != null) {
        if (this.fit(item)) {
          t.addChild(item);
        } else {
          item.dispose();
        }
      }
    }
    return t.numChildren === 0 ? 0 : (t.getChildAt(t.numChildren - 1)?.bottom ?? 0);
  }
  fit(windowModel) {
    return this._rect == null ||
      windowModel.width > this._rect.width ||
      windowModel.width < 2 ||
      this._offsetY + windowModel.height > this._rect.height
      ? false
      : this._offsetX + windowModel.width > this._rect.width
        ? ((this._offsetX = 0),
          (this._offsetY += windowModel.height + NameSuggestionListRenderer.MARGIN_Y),
          this.fit(windowModel))
        : ((windowModel.x += this._offsetX),
          (windowModel.y += this._offsetY),
          (this._offsetX += windowModel.width + NameSuggestionListRenderer.MARGIN_X),
          true);
  }
  createItem(e) {
    let t = this._main?.buildXmlWindow("welcome_name_suggestion_item");
    return t == null ? null : ((t.text = e), t);
  }
};
