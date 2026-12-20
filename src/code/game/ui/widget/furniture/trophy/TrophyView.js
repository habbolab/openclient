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
    let trophy = this._widget?.assets?.getAssetByName("trophy");
    if (trophy?.content == null) return false;
    if (this._window == null) {
      this._window = this._widget?.windowManager?.buildFromXML(trophy.content);
    }
    this._window?.center();
    this._window?.findChildByName("close")?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    let titleBackground = this._window?.findChildByName("title_bg");
    if (titleBackground != null && this._widget != null) {
      titleBackground.color = this._widget.headerColor;
    }
    let title = this._window?.findChildByName("title");
    if (title != null && this._widget != null) {
      title.text = this._widget.frameTitle;
    }
    let greeting = this._window?.findChildByName("greeting");
    if (greeting != null && this._widget != null) {
      greeting.text = this._widget.message.replace(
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
    let backgroundAsset = this._widget?.assets?.getAssetByName(
      TrophyTheme.getBackgroundAssetName(this._widget?.backgroundTheme ?? TrophyTheme.GOLD),
    );
    let backgroundImage = this._window?.findChildByName("trophy_bg");
    if (backgroundImage != null && this._widget != null) {
      backgroundImage.color = this._widget.color;
    }
    if (backgroundAsset != null && backgroundImage != null) {
      let content = backgroundAsset.content;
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
