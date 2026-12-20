var TagListRenderer = class {
  static {
    __name(this, "TagListRenderer");
  }
  MARGIN_X = 5;
  MARGIN_Y = 5;
  _widget;
  _messageListener;
  _offsetX = 0;
  _offsetY = 0;
  _rect = null;
  _suggestionCount = 0;
  _highlightedTags = null;
  constructor(widget, messageListener) {
    this._widget = widget;
    this._messageListener = messageListener;
  }
  dispose() {
    this._widget = null;
    this._messageListener = null;
  }
  renderTags(e, t, highlightedTags) {
    this._highlightedTags = highlightedTags;
    if (this._highlightedTags != null) {
      let s = [];
      let o = e.slice();
      for (; o.length > 0;) {
        let d = o.pop();
        if (d != null) {
          if (this._highlightedTags.indexOf(d) !== -1) {
            s.unshift(d);
          } else {
            s.push(d);
          }
        }
      }
      e = s;
    }
    for (; t.removeChildAt(0) != null;);
    this._suggestionCount = 0;
    this._offsetX = 0;
    this._offsetY = 0;
    this._rect = t.rectangle;
    this._rect.height = 150;
    for (let s of e) {
      let tag = this.createTag(s);
      if (tag != null) {
        if (this.fit(tag)) {
          t.addChild(tag);
        } else {
          tag.dispose();
        }
      }
    }
    return t.numChildren === 0 ? 0 : (t.getChildAt(t.numChildren - 1)?.bottom ?? 0);
  }
  fit(windowModel) {
    return this._rect == null ||
      windowModel.width > this._rect.width ||
      this._offsetY + windowModel.height > this._rect.height
      ? false
      : this._offsetX + windowModel.width > this._rect.width
        ? ((this._offsetX = 0), (this._offsetY += windowModel.height + this.MARGIN_Y), this.fit(windowModel))
        : (windowModel.offset(this._offsetX, this._offsetY),
          (this._offsetX += windowModel.width + this.MARGIN_X),
          true);
  }
  createTag(e) {
    let assets = this._widget?.assets;
    let windowManager = this._widget?.windowManager;
    if (assets == null || windowManager == null) return null;
    let a =
      this._highlightedTags != null && this._highlightedTags.indexOf(e) !== -1
        ? assets.getAssetByName("user_tag_highlighted")
        : assets.getAssetByName("user_tag");
    if (a == null) return null;
    let s = windowManager.buildFromXML(a.content);
    if (s == null) throw new Error("Failed to construct window from XML!");
    if (this._messageListener != null) {
      s.addEventListener(WindowMouseEvent.CLICK, this._messageListener);
    }
    s.caption = e;
    return s;
  }
};
