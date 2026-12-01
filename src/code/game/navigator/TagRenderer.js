var TagRenderer = class {
  constructor(e, t = null) {
    this._navigator = e;
    this._tagClickCallback = t;
  }
  static {
    __name(this, "TagRenderer");
  }
  _tagClickCallback;
  _useHashTags = false;
  set useHashTags(e) {
    this._useHashTags = e;
  }
  dispose() {
    this._navigator = null;
    this._tagClickCallback = null;
  }
  refreshTags(e, t) {
    let r = e.findChildByName("tags");
    if (r == null) return;
    for (let s = 0; s < 4; s++) this.refreshTag(r, s, t[s]);
    let a = e.width - r.x;
    NavigatorUtil.layoutChildrenInArea(r, a, 14);
    r.height = NavigatorUtil.getLowestPoint(r);
    r.visible = t.length > 0;
  }
  refreshTag(e, t, r) {
    let a = `tag.${t}`;
    let s = e.getChildByName(a);
    if (r == null || r === "") {
      if (s != null) {
        s.visible = false;
      }
      return;
    }
    if (s == null) {
      s = this._navigator?.getXmlWindow("iro_tag");
      if (s == null) return;
      s.name = a;
      e.addChild(s);
      s.procedure = this.tagProcedure;
    }
    let o = s.findChildByName("txt");
    if (o != null) {
      o.text = `${this._useHashTags ? "#" : ""}${r}`;
      o.width = o.textWidth + 5;
      s.width = o.width + 3;
      this.refreshTagBg(s, false);
      s.visible = true;
    }
  }
  refreshTagBg(e, t) {
    this.refreshBgPiece(e, "l", t);
    this.refreshBgPiece(e, "m", t);
    this.refreshBgPiece(e, "r", t);
  }
  tagProcedure = __name((...e) => {
    let t = e[0];
    let a = e[1];
    if (a != null) {
      if (t.type === WindowMouseEvent.OVER) this.refreshTagBg(a, true);
      else if (t.type === WindowMouseEvent.OUT) this.refreshTagBg(a, false);
      else if (t.type === WindowMouseEvent.CLICK) {
        let s = a.findChildByName("txt");
        let o = s == null ? "" : this._useHashTags ? s.text.substring(1) : s.text;
        this._navigator?.performTagSearch(o);
        this._tagClickCallback?.();
      }
    }
  }, "tagProcedure");
  refreshBgPiece(e, t, r) {
    let a = e.findChildByName(`bg_${t}`);
    if (a == null || a.tags[0] === `${r}`) return;
    a.tags.splice(0, a.tags.length);
    a.tags.push(`${r}`);
    let s = `tag_${t}${r ? "_reactive" : ""}`;
    a.bitmap = this._navigator?.getButtonImage(s) ?? null;
    a.disposesBitmap = false;
    a.invalidate();
  }
};
