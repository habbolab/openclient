var BuyGuildWidget = class extends CatalogWidget {
  static {
    __name(this, "BuyGuildWidget");
  }
  _button = null;
  constructor(window) {
    super(window);
  }
  init() {
    return super.init()
      ? ((this._button = this.window?.findChildByName("start_guild_purchase")),
        this._button?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked),
        true)
      : false;
  }
  dispose() {
    this._button?.removeEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._button = null;
    super.dispose();
  }
  onButtonClicked = __name((event) => {
    let catalog = this.page?.viewer.catalog;
    HabboTracking.getInstance()?.trackGoogle("groupPurchase", "catalogBuyClicked");
    catalog?.connection?.send(new GetGuildCreationInfoMessageComposer());
    catalog?.toggleCatalog(CatalogType.NORMAL);
  }, "onButtonClicked");
};
