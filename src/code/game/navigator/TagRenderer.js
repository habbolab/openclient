var TagRenderer = class {
  constructor(navigator, tagClickCallback = null) {
    this._navigator = navigator;
    this._tagClickCallback = tagClickCallback;
  }
  static {
    __name(this, "TagRenderer");
  }
  _tagClickCallback;
  _useHashTags = false;
  set useHashTags(useHashTags) {
    this._useHashTags = useHashTags;
  }
  dispose() {
    this._navigator = null;
    this._tagClickCallback = null;
  }
  refreshTags(e, t) {
    let childByName = e.findChildByName("tags");
    if (childByName == null) return;
    for (let i = 0; i < 4; i++) this.refreshTag(childByName, i, t[i]);
    let a = e.width - childByName.x;
    NavigatorUtil.layoutChildrenInArea(childByName, a, 14);
    childByName.height = NavigatorUtil.getLowestPoint(childByName);
    childByName.visible = t.length > 0;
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
    let childByName = s.findChildByName("txt");
    if (childByName != null) {
      childByName.text = `${this._useHashTags ? "#" : ""}${r}`;
      childByName.width = childByName.textWidth + 5;
      s.width = childByName.width + 3;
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
        let childByName = a.findChildByName("txt");
        let o = childByName == null ? "" : this._useHashTags ? childByName.text.substring(1) : childByName.text;
        this._navigator?.performTagSearch(o);
        this._tagClickCallback?.();
      }
    }
  }, "tagProcedure");
  refreshBgPiece(e, t, r) {
    let childByName = e.findChildByName(`bg_${t}`);
    if (childByName == null || childByName.tags[0] === `${r}`) return;
    childByName.tags.splice(0, childByName.tags.length);
    childByName.tags.push(`${r}`);
    let s = `tag_${t}${r ? "_reactive" : ""}`;
    childByName.bitmap = this._navigator?.getButtonImage(s) ?? null;
    childByName.disposesBitmap = false;
    childByName.invalidate();
  }
};
