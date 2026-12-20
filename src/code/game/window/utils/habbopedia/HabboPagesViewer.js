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
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2)) {
      parts.shift();
      this.openPage(parts.join("/"));
    }
  }
  openPage(pagePath) {
    if (this._windowManager == null) return;
    let pageUrl = `${this._windowManager.getProperty("habbopages.url")}${pagePath}`;
    if (this._windowManager.assets.hasAsset(pageUrl)) {
      let assetByName = this._windowManager.assets.getAssetByName(pageUrl);
      if (assetByName != null) {
        this._windowManager.assets.removeAsset(assetByName);
      }
    }
    let assetFromFile = this._windowManager.assets.loadAssetFromFile(pageUrl, new URLRequest(pageUrl), "text/plain");
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, (...args) => {
      this.onDownloadComplete(args[0] ?? null);
    });
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, (...args) => {
      this.onDownloadError(args[0] ?? null);
    });
  }
  createStyleSheet() {
    let flashStyleSheet = new FlashStyleSheet();
    let assetByName = this._windowManager?.assets.getAssetByName("habbopedia_css");
    let css = typeof assetByName?.content == "string" ? assetByName.content : "";
    if (css.length > 0) {
      flashStyleSheet.parseCSS(css);
    }
    return flashStyleSheet;
  }
  set visible(visible) {
    if ((this._window == null || this._window.disposed) && visible) {
      let content = this._windowManager?.assets.getAssetByName("habbopedia_xml")?.content;
      if (
        content == null ||
        this._windowManager == null ||
        ((this._window = this._windowManager.buildFromXML(content)), this._window == null)
      )
        return;
      this._window.procedure = (...args) => {
        let [windowEvent, windowModel] = args;
        this.windowProcedure(windowEvent, windowModel);
      };
      let childByName = this._window.findChildByName("content");
      childByName.styleSheet = this._styleSheet;
      childByName?.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, (...args) => {
        this.onChanged(args[0]);
      });
    }
    if (this._window != null) {
      this._window.visible = visible;
    }
  }
  parseAndSetHtml(html, caption) {
    if (this._window == null) return;
    this._window.caption = caption;
    let childByName = this._window.findChildByName("content");
    if (childByName != null) {
      childByName.htmlText = html;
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
  onChanged = __name((windowEvent) => {
    let childByName = this._window?.findChildByName("scroller");
    if (childByName != null) {
      childByName.scrollV = 0;
    }
  }, "onChanged");
  onDownloadError = __name((assetLoaderEvent = null) => {
    let errorEvent = assetLoaderEvent;
    HabboWebTools.logEventLog(`habbopages download error ${errorEvent?.status ?? 0}`);
  }, "onDownloadError");
  onDownloadComplete = __name((assetLoaderEvent = null) => {
    let target = assetLoaderEvent?.target;
    if (target == null) return;
    let content = target.assetLoader.content;
    if (content == null) return;
    let lines = content.split(/\n\r|\n|\r/gm);
    let title = lines.shift() ?? "";
    let html = lines.join("");
    this.visible = true;
    this.parseAndSetHtml(html, title);
    this._window?.activate();
  }, "onDownloadComplete");
};
