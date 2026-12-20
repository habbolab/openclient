var VipBuyCatalogWidget = class extends CatalogWidget {
  constructor(widgetWindow, catalog, isGift = false) {
    super(widgetWindow);
    this._isGift = isGift;
    this._catalog = catalog;
  }
  static {
    __name(this, "VipBuyCatalogWidget");
  }
  _controller = null;
  _offers = [];
  _catalog;
  get isGift() {
    return this._isGift;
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
        this._controller.requestOffers(
          this._isGift
            ? ClubOfferRequestSourceEnum.SOURCE_CATALOG_GIFT_VIP_PAGE
            : ClubOfferRequestSourceEnum.SOURCE_CATALOG_BUY_VIP_PAGE,
        ),
        true)
      : false;
  }
  reset() {
    for (let offerItem of this._offers) offerItem.dispose();
    this._offers = [];
  }
  initClubType(clubLevel) {
    if (this.disposed) return;
    let localization = this._catalog.localization;
    let purse = this._catalog.getPurse();
    if (purse != null && localization != null) {
      let remainingDays = (purse.clubPeriods ?? 0) * 31 + (purse.clubDays ?? 0);
      localization.registerParameter("catalog.vip.extend.info", "days", String(remainingDays));
    }
    if (this._window != null && clubLevel === HabboClubLevelEnum.VIP && !this._isGift) {
      this._window.findChildByName("vip_title").caption = "${catalog.vip.extend.title}";
      this._window.findChildByName("vip_info").caption = "${catalog.vip.extend.info}";
    }
    let childByName = this._window?.findChildByName("hccenter_link");
    if (childByName != null && this._controller != null) {
      childByName.text =
        this._controller.localization?.getLocalization("catalog.vip.buy.hccenter", "catalog.vip.buy.hccenter") ??
        "catalog.vip.buy.hccenter";
      childByName.underline = true;
    }
    this.initLinks();
  }
  onBenefits = __name((event) => {
    this._catalog.utils.showVipBenefits();
  }, "onBenefits");
  showOffer(clubBuyOfferData) {
    if (this.disposed || !clubBuyOfferData.vip) return;
    clubBuyOfferData.page = this.page;
    let vipBuyItem;
    try {
      vipBuyItem = new VipBuyItem(
        clubBuyOfferData,
        this._catalog,
        this._isGift ? "HabboCatalogGift" : "HabboCatalogBuy",
      );
    } catch {
      ErrorReportStorage.addDebugData(
        "ClubBuyCatalogWidget",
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
  initLinks() {
    let childByName = this._window?.findChildByName("vip_link");
    if (childByName != null) {
      childByName.addEventListener(WindowMouseEvent.CLICK, this.onBenefits);
      childByName.mouseThreshold = 0;
    }
  }
};
