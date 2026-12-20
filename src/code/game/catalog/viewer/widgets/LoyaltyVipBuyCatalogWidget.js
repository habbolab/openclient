var LoyaltyVipBuyCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "LoyaltyVipBuyCatalogWidget");
  }
  _controller = null;
  _offers = [];
  _catalog;
  constructor(window, catalog) {
    super(window);
    this._catalog = catalog;
  }
  get isGift() {
    return false;
  }
  dispose() {
    this._controller?.unRegisterVisualization(this);
    this._controller = null;
    this.reset();
    super.dispose();
  }
  init() {
    return super.init()
      ? ((this._offers = []),
        (this._controller = this._catalog.getClubBuyController()),
        this._controller.registerVisualization(this),
        this._controller.requestOffers(ClubOfferRequestSourceEnum.SOURCE_CATALOG_LOYALTY_PAGE),
        true)
      : false;
  }
  reset() {
    for (let offer of this._offers) offer.dispose();
    this._offers = [];
  }
  initClubType(clubLevel) {
    if (this.disposed) return;
    let localization = this._catalog.localization;
    let purse = this._catalog.getPurse();
    if (purse != null && localization != null) {
      let totalDays = (purse.clubPeriods ?? 0) * 31 + (purse.clubDays ?? 0);
      localization.registerParameter("catalog.vip.extend.info", "days", String(totalDays));
    }
    if (this._window != null && clubLevel === HabboClubLevelEnum.VIP) {
      if (this._window.findChildByName("vip_title")) {
        this._window.findChildByName("vip_title").caption = "${catalog.vip.extend.title}";
      }
      if (this._window.findChildByName("vip_info")) {
        this._window.findChildByName("vip_info").caption = "${catalog.vip.extend.info}";
      }
    }
    let childByName = this._window?.findChildByName("vip_link");
    if (childByName != null) {
      childByName.underline = true;
      childByName.addEventListener(WindowMouseEvent.CLICK, this.onBenefits);
      childByName.mouseThreshold = 0;
    }
  }
  onBenefits = __name((event) => {
    this._catalog.utils.showVipBenefits();
  }, "onBenefits");
  showOffer(clubBuyOfferData) {
    if (this.disposed || !clubBuyOfferData.vip) return;
    clubBuyOfferData.page = this.page;
    let vipBuyItem;
    try {
      vipBuyItem = new VipBuyItem(clubBuyOfferData, this._catalog, "HabboCatalogBuy");
    } catch {
      ErrorReportStorage.addDebugData(
        "LoyaltyVipBuyCatalogWidget",
        `showOffer - new VipBuyItem(${String(clubBuyOfferData)}) crashed!`,
      );
      return;
    }
    let childByName = this._window?.findChildByName("item_list_vip");
    if (childByName != null && vipBuyItem.window != null) {
      childByName.addListItem(vipBuyItem.window);
    }
    this._offers.push(vipBuyItem);
  }
};
