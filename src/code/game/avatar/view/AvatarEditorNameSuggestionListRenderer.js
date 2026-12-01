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
  constructor(e) {
    this._manager = e;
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
        ? ((this._offsetX = 0),
          (this._offsetY += e.height + AvatarEditorNameSuggestionListRenderer.MARGIN_Y),
          this.fit(e))
        : ((e.x += this._offsetX),
          (e.y += this._offsetY),
          (this._offsetX += e.width + AvatarEditorNameSuggestionListRenderer.MARGIN_X),
          true);
  }
  createItem(e) {
    let t = this._manager?.assets.getAssetByName("avatar_editor_name_change_item");
    let r = t != null ? this._manager?.windowManager.buildFromXML(t.content) : null;
    return r == null ? null : ((r.text = e), (r.name = `name_suggestion_${this._suggestionCount++}`), r);
  }
};
