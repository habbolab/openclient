var NikoTrophyView = class {
  constructor(e, t) {
    this._widget = e;
    this._viewType = t;
  }
  static {
    __name(this, "NikoTrophyView");
  }
  _window = null;
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._widget = null;
  }
  showInterface() {
    let e = this._widget?.assets?.getAssetByName("niko_trophy");
    if (e?.content == null) return false;
    if (this._window == null) {
      this._window = this._widget?.windowManager?.buildFromXML(e.content);
    }
    this._window?.center();
    this._window?.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onCloseElem);
    let r = this._window?.findChildByName("html_textbox");
    if (r != null && this._widget?.localizations != null)
      switch (this._viewType) {
        case TrophyFurniWidget.VIEW_NIKO_GOLD:
          r.text = this._widget.localizations.getLocalization("niko.trophy.description.gold");
          break;
        case TrophyFurniWidget.VIEW_NIKO_SILVER:
          r.text = this._widget.localizations.getLocalization("niko.trophy.description.silver");
          break;
      }
    this._window?.findChildByName("store_link")?.addEventListener(WindowMouseEvent.CLICK, this.onAppstoreLink);
    let s = this._window?.findChildByName("date");
    if (s != null && this._widget?.localizations != null) {
      this._widget.localizations.registerParameter("trophy.niko.date", "date", this._widget.date);
      s.text = this._widget.localizations.getLocalization("trophy.niko.date");
    }
    let o = this._window?.findChildByName("preview_image");
    if (o != null) {
      o.assetUri =
        this._viewType === TrophyFurniWidget.VIEW_NIKO_GOLD
          ? "${image.library.url}niko/niko_trophy_gold.png"
          : "${image.library.url}niko/niko_trophy_silver.png";
    }
    o = this._window?.findChildByName("store_image");
    if (o != null && this._widget?.configuration != null) {
      o.assetUri = `\${image.library.url}niko/${this._widget.configuration.getProperty("niko.trophy.appstore.image")}.png`;
    }
    this._window?.findChildByName("appstore_region")?.addEventListener(WindowMouseEvent.CLICK, this.onAppstoreLink);
    return true;
  }
  disposeInterface() {
    this._window?.dispose();
    this._window = null;
  }
  onAppstoreLink = __name((e) => {
    let t = this._widget?.configuration?.getProperty("niko.appstore.link.url") ?? "";
    HabboWebTools.openWebPage(t, "habboMain");
  }, "onAppstoreLink");
  onCloseElem = __name((e) => {
    this.disposeInterface();
  }, "onCloseElem");
};
