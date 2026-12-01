var TrophyView = class {
  constructor(e) {
    this._widget = e;
  }
  static {
    __name(this, "TrophyView");
  }
  _window = null;
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._widget = null;
  }
  showInterface() {
    let e = this._widget?.assets?.getAssetByName("trophy");
    if (e?.content == null) return false;
    if (this._window == null) {
      this._window = this._widget?.windowManager?.buildFromXML(e.content);
    }
    this._window?.center();
    this._window?.findChildByName("close")?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    let r = this._window?.findChildByName("title_bg");
    if (r != null && this._widget != null) {
      r.color = this._widget.headerColor;
    }
    let a = this._window?.findChildByName("title");
    if (a != null && this._widget != null) {
      a.text = this._widget.frameTitle;
    }
    let s = this._window?.findChildByName("greeting");
    if (s != null && this._widget != null) {
      s.text = this._widget.message.replace(
        /\\r/g,
        `
`,
      );
    }
    let o = this._window?.findChildByName("date");
    if (o != null && this._widget != null) {
      o.text = this._widget.date;
    }
    let d = this._window?.findChildByName("name");
    if (d != null && this._widget != null) {
      d.text = this._widget.name;
    }
    let c = this._widget?.assets?.getAssetByName(
      TrophyTheme.getBackgroundAssetName(this._widget?.backgroundTheme ?? TrophyTheme.GOLD),
    );
    let f = this._window?.findChildByName("trophy_bg");
    if (f != null && this._widget != null) {
      f.color = this._widget.color;
    }
    if (c != null && f != null) {
      let l = c.content;
      if (l != null) {
        f.bitmap = l;
      }
    }
    return true;
  }
  disposeInterface() {
    this._window?.dispose();
    this._window = null;
  }
  onMouseEvent = __name((e) => {
    this.disposeInterface();
  }, "onMouseEvent");
};
