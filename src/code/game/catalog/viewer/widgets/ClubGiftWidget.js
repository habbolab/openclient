var ClubGiftWidget = class ClubGiftWidget extends CatalogWidget {
  constructor(t, controller, catalog) {
    super(t);
    this._controller = controller;
    this._catalog = catalog;
  }
  static {
    __name(this, "ClubGiftWidget");
  }
  _offers = new HabboMap();
  static DAYS_IN_MONTH = 31;
  dispose() {
    for (let t of this._offers.getValues()) t.dispose();
    this._offers.dispose();
    this._controller.widget = null;
    this._controller = null;
    this._catalog = null;
    super.dispose();
  }
  init() {
    return !this.window || !super.init()
      ? false
      : ((this._controller.widget = this),
        this.attachWidgetView(CatalogWidgetEnum.CLUB_GIFTS),
        this._window?.findChildByName("info_text") && (this._window.findChildByName("info_text").caption = ""),
        this._window?.findChildByName("past_club_days") &&
          (this._window.findChildByName("past_club_days").caption = ""),
        this._window?.findChildByName("past_vip_days") && (this._window.findChildByName("past_vip_days").caption = ""),
        this.update(),
        true);
  }
  update() {
    this.updateInfo();
    this.updateList();
  }
  updateInfo() {
    let childByName = this._window?.findChildByName("info_text");
    if (childByName == null) return;
    let localization = this._controller.localization;
    let a = "";
    if (this._controller.giftsAvailable > 0) {
      a = "catalog.club_gift.available";
      localization?.registerParameter(a, "amount", this._controller.giftsAvailable.toString());
    } else {
      if (this._controller.daysUntilNextGift > 0) {
        a = "catalog.club_gift.days_until_next";
        localization?.registerParameter(a, "days", this._controller.daysUntilNextGift.toString());
      } else {
        if (this._controller.hasClub) {
          a = "catalog.club_gift.not_available";
        } else {
          a = "catalog.club_gift.no_club";
        }
      }
    }
    childByName.caption = localization?.getLocalization(a) ?? a;
    let purse = this._controller.purse;
    if (purse == null) return;
    let childByName2 = this._window?.findChildByName("past_club_days");
    if (childByName2 != null) {
      let c = (purse.pastClubDays ?? 0) + (purse.pastVipDays ?? 0);
      let f = c >= ClubGiftWidget.DAYS_IN_MONTH ? "catalog.club_gift.past_club.long" : "catalog.club_gift.past_club";
      localization?.registerParameter(f, "days", String(c % ClubGiftWidget.DAYS_IN_MONTH));
      localization?.registerParameter(f, "months", String(Math.floor(c / ClubGiftWidget.DAYS_IN_MONTH)));
      childByName2.caption = localization?.getLocalization(f) ?? "";
    }
    let childByName3 = this._window?.findChildByName("past_vip_days");
    if (childByName3 != null) {
      let pastVipDays = purse.pastVipDays ?? 0;
      let f =
        pastVipDays >= ClubGiftWidget.DAYS_IN_MONTH ? "catalog.club_gift.past_vip.long" : "catalog.club_gift.past_vip";
      localization?.registerParameter(f, "days", String(pastVipDays % ClubGiftWidget.DAYS_IN_MONTH));
      localization?.registerParameter(f, "months", String(Math.floor(pastVipDays / ClubGiftWidget.DAYS_IN_MONTH)));
      childByName3.caption = localization?.getLocalization(f) ?? "";
    }
  }
  updateList() {
    let offers = this._controller.getOffers();
    let giftData = this._controller.getGiftData();
    let childByName = this._window?.findChildByName("gift_list");
    for (let s of this._offers.getValues()) s.dispose();
    this._offers.reset();
    childByName?.destroyListItems();
    if (!(giftData == null || childByName == null))
      for (let s of offers) {
        let value = giftData.getValue(s.offerId) ?? null;
        let d = value != null ? this.createListItem(s, value) : null;
        if (d != null) {
          childByName.addListItem(d);
          this._offers.add(s.offerId, s);
        }
      }
  }
  createListItem(unknownIHabboCatalog1, clubGiftData) {
    let product = unknownIHabboCatalog1.product;
    let productData = product?.productData ?? null;
    let window = this._catalog.utils.createWindow("club_gift_list_item");
    let purse = this._controller.purse;
    if (window == null || product == null || productData == null || purse == null) return null;
    window.procedure = this.windowProcedure;
    if (window.findChildByName("gift_name")) {
      window.findChildByName("gift_name").caption = productData.name;
    }
    if (window.findChildByName("gift_desc")) {
      window.findChildByName("gift_desc").caption = productData.description;
    }
    let c = clubGiftData.isVip
      ? clubGiftData.daysRequired - (purse.pastVipDays ?? 0)
      : clubGiftData.daysRequired - ((purse.pastClubDays ?? 0) + (purse.pastVipDays ?? 0));
    let f = "";
    if (!clubGiftData.isSelectable && c > 0) {
      f = clubGiftData.isVip ? "catalog.club_gift.vip_missing" : "catalog.club_gift.club_missing";
      if (c >= ClubGiftWidget.DAYS_IN_MONTH) {
        f += ".long";
      }
      this._controller.localization?.registerParameter(f, "days", String(c % ClubGiftWidget.DAYS_IN_MONTH));
      this._controller.localization?.registerParameter(
        f,
        "months",
        String(Math.floor(c / ClubGiftWidget.DAYS_IN_MONTH)),
      );
    } else {
      if (this._controller.giftsAvailable > 0) {
        f = "catalog.club_gift.selectable";
      }
    }
    let childByName = window.findChildByName("months_required");
    if (childByName != null) {
      childByName.caption = f.length > 0 ? (this._controller.localization?.getLocalization(f) ?? f) : "";
    }
    let childByName2 = window.findChildByName("vip_icon");
    if (childByName2 != null) {
      childByName2.visible = clubGiftData.isVip;
    }
    let childByName3 = window.findChildByName("select_button");
    if (childByName3 != null) {
      childByName3.id = unknownIHabboCatalog1.offerId;
      if (clubGiftData.isSelectable && this._controller.giftsAvailable > 0) {
        childByName3.enable();
      } else {
        childByName3.disable();
      }
    }
    let u = window.findChildByName("image_container");
    if (u != null) {
      u.id = unknownIHabboCatalog1.offerId;
      u.procedure = this.windowProcedure;
      if (unknownIHabboCatalog1.productContainer != null) {
        unknownIHabboCatalog1.productContainer.view = u;
        unknownIHabboCatalog1.productContainer.initProductIcon(this.page?.viewer.roomEngine ?? null);
      }
    }
    return window;
  }
  windowProcedure = __name((t, r) => {
    let a = t;
    let s = r;
    if (!(s == null || a == null)) {
      if (s.name === "select_button" && a.type === WindowMouseEvent.CLICK) {
        let value = this._offers.getValue(s.id);
        if (value != null) {
          this._controller.selectGift(value);
        }
        return;
      }
      if (s.name === "image_container" && a.type === WindowMouseEvent.OUT) {
        this.hideImagePreview();
      }
    }
  }, "windowProcedure");
  hideImagePreview() {}
};
