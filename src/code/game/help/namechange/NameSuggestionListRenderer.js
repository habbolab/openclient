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
  render(suggestions, container) {
    for (; container.numChildren > 0;) container.removeChildAt(0)?.dispose();
    container.parent?.invalidate();
    this._offsetX = 0;
    this._offsetY = 0;
    this._rect = container.rectangle.clone();
    this._rect.height = 150;
    for (let suggestion of suggestions) {
      let item = this.createItem(suggestion);
      if (item != null) {
        if (this.fit(item)) {
          container.addChild(item);
        } else {
          item.dispose();
        }
      }
    }
    return container.numChildren === 0 ? 0 : (container.getChildAt(container.numChildren - 1)?.bottom ?? 0);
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
  createItem(suggestion) {
    let item = this._main?.buildXmlWindow("welcome_name_suggestion_item");
    return item == null ? null : ((item.text = suggestion), item);
  }
};
