var HabboPagesViewer = class {
  constructor(windowManager) {
    this._windowManager = windowManager;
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
      let assetByName = this._windowManager.assets.getAssetByName(r);
      if (assetByName != null) {
        this._windowManager.assets.removeAsset(assetByName);
      }
    }
    let assetFromFile = this._windowManager.assets.loadAssetFromFile(r, new URLRequest(r), "text/plain");
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, (...s) => {
      this.onDownloadComplete(s[0] ?? null);
    });
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, (...s) => {
      this.onDownloadError(s[0] ?? null);
    });
  }
  createStyleSheet() {
    let flashStyleSheet = new FlashStyleSheet();
    let assetByName = this._windowManager?.assets.getAssetByName("habbopedia_css");
    let r = typeof assetByName?.content == "string" ? assetByName.content : "";
    if (r.length > 0) {
      flashStyleSheet.parseCSS(r);
    }
    return flashStyleSheet;
  }
  set visible(e) {
    if ((this._window == null || this._window.disposed) && e) {
      let content = this._windowManager?.assets.getAssetByName("habbopedia_xml")?.content;
      if (
        content == null ||
        this._windowManager == null ||
        ((this._window = this._windowManager.buildFromXML(content)), this._window == null)
      )
        return;
      this._window.procedure = (...s) => {
        let [o, d] = s;
        this.windowProcedure(o, d);
      };
      let childByName = this._window.findChildByName("content");
      childByName.styleSheet = this._styleSheet;
      childByName?.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, (...s) => {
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
    let childByName = this._window.findChildByName("content");
    if (childByName != null) {
      childByName.htmlText = e;
      childByName.styleSheet = this._styleSheet;
    }
  }
  windowProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (windowModel.name) {
        case "header_button_close":
        case "close":
          this.visible = false;
          break;
      }
  }
  onChanged = __name((e) => {
    let childByName = this._window?.findChildByName("scroller");
    if (childByName != null) {
      childByName.scrollV = 0;
    }
  }, "onChanged");
  onDownloadError = __name((e = null) => {
    let t = e;
    HabboWebTools.logEventLog(`habbopages download error ${t?.status ?? 0}`);
  }, "onDownloadError");
  onDownloadComplete = __name((e = null) => {
    let target = e?.target;
    if (target == null) return;
    let content = target.assetLoader.content;
    if (content == null) return;
    let a = content.split(/\n\r|\n|\r/gm);
    let s = a.shift() ?? "";
    let o = a.join("");
    this.visible = true;
    this.parseAndSetHtml(o, s);
    this._window?.activate();
  }, "onDownloadComplete");
};
