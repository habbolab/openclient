var InfoStandCrackableFurniView = class extends InfoStandFurniView {
  static {
    __name(this, "InfoStandCrackableFurniView");
  }
  constructor(e, t) {
    super(e, t);
  }
  update(e) {
    super.update(e);
    let t = e.stuffData;
    this.showButton("use", true);
    if (this._buttons != null) {
      this._buttons.visible = true;
    }
    this.setHitsAndTarget(t?.hits ?? 0, t?.target ?? 0);
  }
  createWindow(e) {
    let t = this._widget?.assets?.getAssetByName("crackable_furni_view");
    this._window = this._widget?.windowManager?.buildFromXML(t?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    this._buttons = this._window.getListItemByName("button_list");
    this._infostandElementList = this._border?.findChildByName("infostand_element_list");
    this._window.name = e;
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    if (this._buttons != null)
      for (let s = 0; s < this._buttons.numListItems; s++)
        this._buttons.getListItemAt(s)?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._catalogButton = this._border?.findChildByTag("catalog") ?? null;
    this._catalogButton?.addEventListener(WindowMouseEvent.CLICK, this.onCatalogButtonClicked);
    this._rentButton = this._border?.findChildByName("rent_button") ?? null;
    this._rentButton?.addEventListener(WindowMouseEvent.CLICK, this.onRentButtonClicked);
    this._extendButton = this._border?.findChildByName("extend_button") ?? null;
    this._extendButton?.addEventListener(WindowMouseEvent.CLICK, this.onExtendButtonClicked);
    this._buyoutButton = this._border?.findChildByName("buyout_button") ?? null;
    this._buyoutButton?.addEventListener(WindowMouseEvent.CLICK, this.onBuyoutButtonClicked);
    let a = this._infostandElementList?.getListItemByName("owner_region");
    a?.addEventListener(WindowMouseEvent.CLICK, this.onOwnerRegion);
    a?.addEventListener(WindowMouseEvent.OVER, this.onOwnerRegion);
    a?.addEventListener(WindowMouseEvent.OUT, this.onOwnerRegion);
  }
  setHitsAndTarget(e, t) {
    let r = this._infostandElementList?.getListItemByName("hits_remaining");
    if (r != null) {
      this._widget?.localizations?.registerParameter("infostand.crackable_furni.hits_remaining", "hits", String(e));
      this._widget?.localizations?.registerParameter("infostand.crackable_furni.hits_remaining", "target", String(t));
      r.visible = true;
      this.updateWindow();
    }
  }
};
