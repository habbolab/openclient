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
  constructor(e, t) {
    this._widget = e;
    this._messageListener = t;
  }
  dispose() {
    this._widget = null;
    this._messageListener = null;
  }
  renderTags(e, t, r) {
    this._highlightedTags = r;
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
      let o = this.createTag(s);
      if (o != null) {
        if (this.fit(o)) {
          t.addChild(o);
        } else {
          o.dispose();
        }
      }
    }
    return t.numChildren === 0 ? 0 : (t.getChildAt(t.numChildren - 1)?.bottom ?? 0);
  }
  fit(e) {
    return this._rect == null || e.width > this._rect.width || this._offsetY + e.height > this._rect.height
      ? false
      : this._offsetX + e.width > this._rect.width
        ? ((this._offsetX = 0), (this._offsetY += e.height + this.MARGIN_Y), this.fit(e))
        : (e.offset(this._offsetX, this._offsetY), (this._offsetX += e.width + this.MARGIN_X), true);
  }
  createTag(e) {
    let t = this._widget?.assets;
    let r = this._widget?.windowManager;
    if (t == null || r == null) return null;
    let a =
      this._highlightedTags != null && this._highlightedTags.indexOf(e) !== -1
        ? t.getAssetByName("user_tag_highlighted")
        : t.getAssetByName("user_tag");
    if (a == null) return null;
    let s = r.buildFromXML(a.content);
    if (s == null) throw new Error("Failed to construct window from XML!");
    if (this._messageListener != null) {
      s.addEventListener(WindowMouseEvent.CLICK, this._messageListener);
    }
    s.caption = e;
    return s;
  }
};
