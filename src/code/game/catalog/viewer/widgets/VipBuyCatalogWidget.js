var VipBuyCatalogWidget = class extends CatalogWidget {
  constructor(t, r, a = false) {
    super(t);
    this._isGift = a;
    this._catalog = r;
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
    for (let t of this._offers) t.dispose();
    this._offers = [];
  }
  initClubType(t) {
    if (this.disposed) return;
    let r = this._catalog.localization;
    let a = this._catalog.getPurse();
    if (a != null && r != null) {
      let o = (a.clubPeriods ?? 0) * 31 + (a.clubDays ?? 0);
      r.registerParameter("catalog.vip.extend.info", "days", String(o));
    }
    if (this._window != null && t === HabboClubLevelEnum.VIP && !this._isGift) {
      this._window.findChildByName("vip_title").caption = "${catalog.vip.extend.title}";
      this._window.findChildByName("vip_info").caption = "${catalog.vip.extend.info}";
    }
    let s = this._window?.findChildByName("hccenter_link");
    if (s != null && this._controller != null) {
      s.text =
        this._controller.localization?.getLocalization("catalog.vip.buy.hccenter", "catalog.vip.buy.hccenter") ??
        "catalog.vip.buy.hccenter";
      s.underline = true;
    }
    this.initLinks();
  }
  onBenefits = __name((t) => {
    this._catalog.utils.showVipBenefits();
  }, "onBenefits");
  showOffer(t) {
    if (this.disposed || !t.vip) return;
    t.page = this.page;
    let r;
    try {
      r = new VipBuyItem(t, this._catalog, this._isGift ? "HabboCatalogGift" : "HabboCatalogBuy");
    } catch {
      ErrorReportStorage.addDebugData("ClubBuyCatalogWidget", `showOffer - new VipBuyItem(${String(t)}) crashed!`);
      return;
    }
    let a = this._window?.findChildByName("item_list_vip");
    if (a != null && r.window != null) {
      a.addListItem(r.window);
    }
    this._offers.push(r);
  }
  initLinks() {
    let t = this._window?.findChildByName("vip_link");
    if (t != null) {
      t.addEventListener(WindowMouseEvent.CLICK, this.onBenefits);
      t.mouseThreshold = 0;
    }
  }
};
