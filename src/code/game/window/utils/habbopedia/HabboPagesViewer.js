var HabboPagesViewer = class {
  constructor(e) {
    this._windowManager = e;
    this._styleSheet = this.createStyleSheet();
    this._windowManager?.context.addLinkEventTracker(this);
  }
  static {
    __name(this, "HabboPagesViewer");
  }
  _window = null;
  _styleSheet;
  get disposed() {
    return this._windowManager == null;
  }
  get linkPattern() {
    return "habbopages/";
  }
  get styleSheet() {
    return this._styleSheet;
  }
  dispose() {
    if (!this.disposed) {
      this._windowManager?.context.removeLinkEventTracker(this);
      this._window?.dispose();
      this._window = null;
      this._windowManager = null;
    }
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2)) {
      t.shift();
      this.openPage(t.join("/"));
    }
  }
  openPage(e) {
    if (this._windowManager == null) return;
    let r = `${this._windowManager.getProperty("habbopages.url")}${e}`;
    if (this._windowManager.assets.hasAsset(r)) {
      let s = this._windowManager.assets.getAssetByName(r);
      if (s != null) {
        this._windowManager.assets.removeAsset(s);
      }
    }
    let a = this._windowManager.assets.loadAssetFromFile(r, new URLRequest(r), "text/plain");
    a.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, (...s) => {
      this.onDownloadComplete(s[0] ?? null);
    });
    a.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, (...s) => {
      this.onDownloadError(s[0] ?? null);
    });
  }
  createStyleSheet() {
    let e = new FlashStyleSheet();
    let t = this._windowManager?.assets.getAssetByName("habbopedia_css");
    let r = typeof t?.content == "string" ? t.content : "";
    if (r.length > 0) {
      e.parseCSS(r);
    }
    return e;
  }
  set visible(e) {
    if ((this._window == null || this._window.disposed) && e) {
      let r = this._windowManager?.assets.getAssetByName("habbopedia_xml")?.content;
      if (
        r == null ||
        this._windowManager == null ||
        ((this._window = this._windowManager.buildFromXML(r)), this._window == null)
      )
        return;
      this._window.procedure = (...s) => {
        let [o, d] = s;
        this.windowProcedure(o, d);
      };
      let a = this._window.findChildByName("content");
      a.styleSheet = this._styleSheet;
      a?.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, (...s) => {
        this.onChanged(s[0]);
      });
    }
    if (this._window != null) {
      this._window.visible = e;
    }
  }
  parseAndSetHtml(e, t) {
    if (this._window == null) return;
    this._window.caption = t;
    let r = this._window.findChildByName("content");
    if (r != null) {
      r.htmlText = e;
      r.styleSheet = this._styleSheet;
    }
  }
  windowProcedure(e, t) {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "header_button_close":
        case "close":
          this.visible = false;
          break;
      }
  }
  onChanged = __name((e) => {
    let t = this._window?.findChildByName("scroller");
    if (t != null) {
      t.scrollV = 0;
    }
  }, "onChanged");
  onDownloadError = __name((e = null) => {
    let t = e;
    HabboWebTools.logEventLog(`habbopages download error ${t?.status ?? 0}`);
  }, "onDownloadError");
  onDownloadComplete = __name((e = null) => {
    let t = e?.target;
    if (t == null) return;
    let r = t.assetLoader.content;
    if (r == null) return;
    let a = r.split(/\n\r|\n|\r/gm);
    let s = a.shift() ?? "";
    let o = a.join("");
    this.visible = true;
    this.parseAndSetHtml(o, s);
    this._window?.activate();
  }, "onDownloadComplete");
};
