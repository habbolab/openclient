var NikoTrophyView = class {
  constructor(widget, viewType) {
    this._widget = widget;
    this._viewType = viewType;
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
    let assetByName = this._widget?.assets?.getAssetByName("niko_trophy");
    if (assetByName?.content == null) return false;
    if (this._window == null) {
      this._window = this._widget?.windowManager?.buildFromXML(assetByName.content);
    }
    this._window?.center();
    this._window?.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onCloseElem);
    let childByName = this._window?.findChildByName("html_textbox");
    if (childByName != null && this._widget?.localizations != null)
      switch (this._viewType) {
        case TrophyFurniWidget.VIEW_NIKO_GOLD:
          childByName.text = this._widget.localizations.getLocalization("niko.trophy.description.gold");
          break;
        case TrophyFurniWidget.VIEW_NIKO_SILVER:
          childByName.text = this._widget.localizations.getLocalization("niko.trophy.description.silver");
          break;
      }
    this._window?.findChildByName("store_link")?.addEventListener(WindowMouseEvent.CLICK, this.onAppstoreLink);
    let childByName2 = this._window?.findChildByName("date");
    if (childByName2 != null && this._widget?.localizations != null) {
      this._widget.localizations.registerParameter("trophy.niko.date", "date", this._widget.date);
      childByName2.text = this._widget.localizations.getLocalization("trophy.niko.date");
    }
    let image = this._window?.findChildByName("preview_image");
    if (image != null) {
      image.assetUri =
        this._viewType === TrophyFurniWidget.VIEW_NIKO_GOLD
          ? "${image.library.url}niko/niko_trophy_gold.png"
          : "${image.library.url}niko/niko_trophy_silver.png";
    }
    image = this._window?.findChildByName("store_image");
    if (image != null && this._widget?.configuration != null) {
      image.assetUri = `\${image.library.url}niko/${this._widget.configuration.getProperty("niko.trophy.appstore.image")}.png`;
    }
    this._window?.findChildByName("appstore_region")?.addEventListener(WindowMouseEvent.CLICK, this.onAppstoreLink);
    return true;
  }
  disposeInterface() {
    this._window?.dispose();
    this._window = null;
  }
  onAppstoreLink = __name((windowMouseEvent) => {
    let property = this._widget?.configuration?.getProperty("niko.appstore.link.url") ?? "";
    HabboWebTools.openWebPage(property, "habboMain");
  }, "onAppstoreLink");
  onCloseElem = __name((windowMouseEvent) => {
    this.disposeInterface();
  }, "onCloseElem");
};
