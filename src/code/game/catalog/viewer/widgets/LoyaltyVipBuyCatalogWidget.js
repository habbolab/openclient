var LoyaltyVipBuyCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "LoyaltyVipBuyCatalogWidget");
  }
  _controller = null;
  _offers = [];
  _catalog;
  constructor(e, t) {
    super(e);
    this._catalog = t;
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
    for (let e of this._offers) e.dispose();
    this._offers = [];
  }
  initClubType(e) {
    if (this.disposed) return;
    let t = this._catalog.localization;
    let r = this._catalog.getPurse();
    if (r != null && t != null) {
      let s = (r.clubPeriods ?? 0) * 31 + (r.clubDays ?? 0);
      t.registerParameter("catalog.vip.extend.info", "days", String(s));
    }
    if (this._window != null && e === HabboClubLevelEnum.VIP) {
      if (this._window.findChildByName("vip_title")) {
        this._window.findChildByName("vip_title").caption = "${catalog.vip.extend.title}";
      }
      if (this._window.findChildByName("vip_info")) {
        this._window.findChildByName("vip_info").caption = "${catalog.vip.extend.info}";
      }
    }
    let a = this._window?.findChildByName("vip_link");
    if (a != null) {
      a.underline = true;
      a.addEventListener(WindowMouseEvent.CLICK, this.onBenefits);
      a.mouseThreshold = 0;
    }
  }
  onBenefits = __name((e) => {
    this._catalog.utils.showVipBenefits();
  }, "onBenefits");
  showOffer(e) {
    if (this.disposed || !e.vip) return;
    e.page = this.page;
    let t;
    try {
      t = new VipBuyItem(e, this._catalog, "HabboCatalogBuy");
    } catch {
      ErrorReportStorage.addDebugData(
        "LoyaltyVipBuyCatalogWidget",
        `showOffer - new VipBuyItem(${String(e)}) crashed!`,
      );
      return;
    }
    let r = this._window?.findChildByName("item_list_vip");
    if (r != null && t.window != null) {
      r.addListItem(t.window);
    }
    this._offers.push(t);
  }
};
