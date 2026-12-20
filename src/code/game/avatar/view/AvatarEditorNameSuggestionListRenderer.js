var AvatarEditorNameSuggestionListRenderer = class AvatarEditorNameSuggestionListRenderer {
  static {
    __name(this, "AvatarEditorNameSuggestionListRenderer");
  }
  static MARGIN_X = 5;
  static MARGIN_Y = 5;
  _manager;
  _offsetX = 0;
  _offsetY = 0;
  _suggestionCount = 0;
  _rect = null;
  constructor(manager) {
    this._manager = manager;
  }
  dispose() {
    this._manager = null;
  }
  render(e, t) {
    for (; t.numChildren > 0;) t.removeChildAt(0)?.dispose();
    t.parent?.invalidate();
    this._suggestionCount = 0;
    this._offsetX = 0;
    this._offsetY = 0;
    this._rect = t.rectangle;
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
          (this._offsetY += windowModel.height + AvatarEditorNameSuggestionListRenderer.MARGIN_Y),
          this.fit(windowModel))
        : ((windowModel.x += this._offsetX),
          (windowModel.y += this._offsetY),
          (this._offsetX += windowModel.width + AvatarEditorNameSuggestionListRenderer.MARGIN_X),
          true);
  }
  createItem(e) {
    let assetByName = this._manager?.assets.getAssetByName("avatar_editor_name_change_item");
    let r = assetByName != null ? this._manager?.windowManager.buildFromXML(assetByName.content) : null;
    return r == null ? null : ((r.text = e), (r.name = `name_suggestion_${this._suggestionCount++}`), r);
  }
};
