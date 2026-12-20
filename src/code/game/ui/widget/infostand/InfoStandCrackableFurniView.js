var InfoStandCrackableFurniView = class extends InfoStandFurniView {
  static {
    __name(this, "InfoStandCrackableFurniView");
  }
  constructor(widget, windowName) {
    super(widget, windowName);
  }
  update(roomWidgetFurniInfoUpdateEvent) {
    super.update(roomWidgetFurniInfoUpdateEvent);
    let stuffData = roomWidgetFurniInfoUpdateEvent.stuffData;
    this.showButton("use", true);
    if (this._buttons != null) {
      this._buttons.visible = true;
    }
    this.setHitsAndTarget(stuffData?.hits ?? 0, stuffData?.target ?? 0);
  }
  createWindow(windowName) {
    let assetByName = this._widget?.assets?.getAssetByName("crackable_furni_view");
    this._window = this._widget?.windowManager?.buildFromXML(assetByName?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    this._buttons = this._window.getListItemByName("button_list");
    this._infostandElementList = this._border?.findChildByName("infostand_element_list");
    this._window.name = windowName;
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    if (this._buttons != null)
      for (let i = 0; i < this._buttons.numListItems; i++)
        this._buttons.getListItemAt(i)?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._catalogButton = this._border?.findChildByTag("catalog") ?? null;
    this._catalogButton?.addEventListener(WindowMouseEvent.CLICK, this.onCatalogButtonClicked);
    this._rentButton = this._border?.findChildByName("rent_button") ?? null;
    this._rentButton?.addEventListener(WindowMouseEvent.CLICK, this.onRentButtonClicked);
    this._extendButton = this._border?.findChildByName("extend_button") ?? null;
    this._extendButton?.addEventListener(WindowMouseEvent.CLICK, this.onExtendButtonClicked);
    this._buyoutButton = this._border?.findChildByName("buyout_button") ?? null;
    this._buyoutButton?.addEventListener(WindowMouseEvent.CLICK, this.onBuyoutButtonClicked);
    let listItemByName = this._infostandElementList?.getListItemByName("owner_region");
    listItemByName?.addEventListener(WindowMouseEvent.CLICK, this.onOwnerRegion);
    listItemByName?.addEventListener(WindowMouseEvent.OVER, this.onOwnerRegion);
    listItemByName?.addEventListener(WindowMouseEvent.OUT, this.onOwnerRegion);
  }
  setHitsAndTarget(hits, target) {
    let listItemByName = this._infostandElementList?.getListItemByName("hits_remaining");
    if (listItemByName != null) {
      this._widget?.localizations?.registerParameter("infostand.crackable_furni.hits_remaining", "hits", String(hits));
      this._widget?.localizations?.registerParameter(
        "infostand.crackable_furni.hits_remaining",
        "target",
        String(target),
      );
      listItemByName.visible = true;
      this.updateWindow();
    }
  }
};
