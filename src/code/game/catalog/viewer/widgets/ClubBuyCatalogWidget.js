var ClubBuyCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "ClubBuyCatalogWidget");
  }
  _controller = null;
  _offers = [];
  constructor(e) {
    super(e);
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
    if (!super.init()) return false;
    this._offers = [];
    this.attachWidgetView(CatalogWidgetEnum.CLUB_BUY);
    let e = this.catalog;
    return e == null
      ? false
      : ((this._controller = e.getClubBuyController()),
        this._controller.registerVisualization(this),
        this._controller.requestOffers(ClubOfferRequestSourceEnum.SOURCE_CATALOG_BUY_CLUB_PAGE),
        true);
  }
  reset() {
    for (let e of this._offers) e.dispose();
    this._offers = [];
  }
  initClubType(e) {
    if (this.disposed) return;
    let t = this.catalog;
    if (t != null) {
      let r = t.localization;
      let a = t.getPurse();
      if (a != null && r != null) {
        let s = (a.clubPeriods ?? 0) * 31 + (a.clubDays ?? 0);
        r.registerParameter("catalog.club.buy.remaining.hc", "days", String(s));
        r.registerParameter("catalog.club.buy.remaining.vip", "days", String(s));
      }
    }
    try {
      if (this._window != null)
        switch (e) {
          case HabboClubLevelEnum.NO_CLUB:
            this._window.findChildByName("club_header").caption = "${catalog.club.buy.header.none}";
            this._window.findChildByName("club_info").caption = "${catalog.club.buy.info.none}";
            this._window.findChildByName("club_remaining").visible = false;
            this._window.findChildByName("club_remaining_bg").visible = false;
            break;
          case HabboClubLevelEnum.CLUB:
            this._window.findChildByName("club_header").caption = "${catalog.club.buy.header.hc}";
            this._window.findChildByName("club_info").caption = "${catalog.club.buy.info.hc}";
            this._window.findChildByName("club_remaining").caption = "${catalog.club.buy.remaining.hc}";
            break;
          case HabboClubLevelEnum.VIP:
            this._window.findChildByName("club_header").caption = "${catalog.club.buy.header.vip}";
            this._window.findChildByName("club_info").caption = "${catalog.club.buy.info.vip}";
            this._window.findChildByName("club_remaining").caption = "${catalog.club.buy.remaining.vip}";
            this.showClubInfo();
            break;
        }
    } catch {
      ErrorReportStorage.addDebugData("ClubBuyCatalogWidget", "initClubType - Window not properly constructed!");
    }
    this.initLinks();
  }
  showOffer(e) {
    if (this.disposed) return;
    e.page = this.page;
    let t;
    try {
      t = new ClubBuyItem(e, this.page);
    } catch {
      ErrorReportStorage.addDebugData("ClubBuyCatalogWidget", `showOffer - new ClubBuyItem(${String(e)}) crashed!`);
      return;
    }
    let r = e.vip ? "item_list_vip" : "item_list_hc";
    let a = this._window?.findChildByName(r);
    if (a != null && t.window != null) {
      a.addListItem(t.window);
    }
    this._offers.push(t);
  }
  get catalog() {
    return this.page?.viewer.catalog;
  }
  initLinks() {
    let e = this._window?.findChildByName("club_link");
    if (e != null) {
      e.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR);
      e.mouseThreshold = 0;
      e.addEventListener(WindowMouseEvent.CLICK, this.onClickLink);
    }
  }
  onClickLink = __name((e) => {
    switch (e?.target?.name ?? "") {
      case "club_link": {
        let a = this.catalog?.getProperty("link.format.club", null) ?? "";
        this.openExternalLink(a);
        break;
      }
      default:
        break;
    }
  }, "onClickLink");
  openExternalLink(e) {
    if (e !== "") {
      this.catalog?.windowManager.alert(
        "${catalog.alert.external.link.title}",
        "${catalog.alert.external.link.desc}",
        0,
        this.onExternalLink,
      );
      HabboWebTools.openWebPage(e, "habboMain");
    }
  }
  onExternalLink = __name((...e) => {
    (e[0] ?? null)?.dispose();
  }, "onExternalLink");
  showClubInfo() {
    let e = this._window?.findChildByName("item_list_hc");
    let t = this.getAssetXML("club_buy_info_item");
    if (e == null || t == null || this.page == null) return;
    let r = this.catalog?.windowManager.buildFromXML(t) ?? null;
    if (r != null) {
      e.addListItem(r);
    }
  }
};
