var TrophyView = class {
  constructor(widget) {
    this._widget = widget;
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
    let assetByName = this._widget?.assets?.getAssetByName("trophy");
    if (assetByName?.content == null) return false;
    if (this._window == null) {
      this._window = this._widget?.windowManager?.buildFromXML(assetByName.content);
    }
    this._window?.center();
    this._window?.findChildByName("close")?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    let childByName = this._window?.findChildByName("title_bg");
    if (childByName != null && this._widget != null) {
      childByName.color = this._widget.headerColor;
    }
    let childByName2 = this._window?.findChildByName("title");
    if (childByName2 != null && this._widget != null) {
      childByName2.text = this._widget.frameTitle;
    }
    let childByName3 = this._window?.findChildByName("greeting");
    if (childByName3 != null && this._widget != null) {
      childByName3.text = this._widget.message.replace(
        /\\r/g,
        `
`,
      );
    }
    let dateText = this._window?.findChildByName("date");
    if (dateText != null && this._widget != null) {
      dateText.text = this._widget.date;
    }
    let nameText = this._window?.findChildByName("name");
    if (nameText != null && this._widget != null) {
      nameText.text = this._widget.name;
    }
    let assetByName2 = this._widget?.assets?.getAssetByName(
      TrophyTheme.getBackgroundAssetName(this._widget?.backgroundTheme ?? TrophyTheme.GOLD),
    );
    let backgroundImage = this._window?.findChildByName("trophy_bg");
    if (backgroundImage != null && this._widget != null) {
      backgroundImage.color = this._widget.color;
    }
    if (assetByName2 != null && backgroundImage != null) {
      let content = assetByName2.content;
      if (content != null) {
        backgroundImage.bitmap = content;
      }
    }
    return true;
  }
  disposeInterface() {
    this._window?.dispose();
    this._window = null;
  }
  onMouseEvent = __name((windowMouseEvent) => {
    this.disposeInterface();
  }, "onMouseEvent");
};
