var ClubGiftWidget = class ClubGiftWidget extends CatalogWidget {
  constructor(t, r, a) {
    super(t);
    this._controller = r;
    this._catalog = a;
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
    let t = this._window?.findChildByName("info_text");
    if (t == null) return;
    let r = this._controller.localization;
    let a = "";
    if (this._controller.giftsAvailable > 0) {
      a = "catalog.club_gift.available";
      r?.registerParameter(a, "amount", this._controller.giftsAvailable.toString());
    } else {
      if (this._controller.daysUntilNextGift > 0) {
        a = "catalog.club_gift.days_until_next";
        r?.registerParameter(a, "days", this._controller.daysUntilNextGift.toString());
      } else {
        if (this._controller.hasClub) {
          a = "catalog.club_gift.not_available";
        } else {
          a = "catalog.club_gift.no_club";
        }
      }
    }
    t.caption = r?.getLocalization(a) ?? a;
    let s = this._controller.purse;
    if (s == null) return;
    let o = this._window?.findChildByName("past_club_days");
    if (o != null) {
      let c = (s.pastClubDays ?? 0) + (s.pastVipDays ?? 0);
      let f = c >= ClubGiftWidget.DAYS_IN_MONTH ? "catalog.club_gift.past_club.long" : "catalog.club_gift.past_club";
      r?.registerParameter(f, "days", String(c % ClubGiftWidget.DAYS_IN_MONTH));
      r?.registerParameter(f, "months", String(Math.floor(c / ClubGiftWidget.DAYS_IN_MONTH)));
      o.caption = r?.getLocalization(f) ?? "";
    }
    let d = this._window?.findChildByName("past_vip_days");
    if (d != null) {
      let c = s.pastVipDays ?? 0;
      let f = c >= ClubGiftWidget.DAYS_IN_MONTH ? "catalog.club_gift.past_vip.long" : "catalog.club_gift.past_vip";
      r?.registerParameter(f, "days", String(c % ClubGiftWidget.DAYS_IN_MONTH));
      r?.registerParameter(f, "months", String(Math.floor(c / ClubGiftWidget.DAYS_IN_MONTH)));
      d.caption = r?.getLocalization(f) ?? "";
    }
  }
  updateList() {
    let t = this._controller.getOffers();
    let r = this._controller.getGiftData();
    let a = this._window?.findChildByName("gift_list");
    for (let s of this._offers.getValues()) s.dispose();
    this._offers.reset();
    a?.destroyListItems();
    if (!(r == null || a == null))
      for (let s of t) {
        let o = r.getValue(s.offerId) ?? null;
        let d = o != null ? this.createListItem(s, o) : null;
        if (d != null) {
          a.addListItem(d);
          this._offers.add(s.offerId, s);
        }
      }
  }
  createListItem(t, r) {
    let a = t.product;
    let s = a?.productData ?? null;
    let o = this._catalog.utils.createWindow("club_gift_list_item");
    let d = this._controller.purse;
    if (o == null || a == null || s == null || d == null) return null;
    o.procedure = this.windowProcedure;
    if (o.findChildByName("gift_name")) {
      o.findChildByName("gift_name").caption = s.name;
    }
    if (o.findChildByName("gift_desc")) {
      o.findChildByName("gift_desc").caption = s.description;
    }
    let c = r.isVip
      ? r.daysRequired - (d.pastVipDays ?? 0)
      : r.daysRequired - ((d.pastClubDays ?? 0) + (d.pastVipDays ?? 0));
    let f = "";
    if (!r.isSelectable && c > 0) {
      f = r.isVip ? "catalog.club_gift.vip_missing" : "catalog.club_gift.club_missing";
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
    let l = o.findChildByName("months_required");
    if (l != null) {
      l.caption = f.length > 0 ? (this._controller.localization?.getLocalization(f) ?? f) : "";
    }
    let b = o.findChildByName("vip_icon");
    if (b != null) {
      b.visible = r.isVip;
    }
    let _ = o.findChildByName("select_button");
    if (_ != null) {
      _.id = t.offerId;
      if (r.isSelectable && this._controller.giftsAvailable > 0) {
        _.enable();
      } else {
        _.disable();
      }
    }
    let u = o.findChildByName("image_container");
    if (u != null) {
      u.id = t.offerId;
      u.procedure = this.windowProcedure;
      if (t.productContainer != null) {
        t.productContainer.view = u;
        t.productContainer.initProductIcon(this.page?.viewer.roomEngine ?? null);
      }
    }
    return o;
  }
  windowProcedure = __name((t, r) => {
    let a = t;
    let s = r;
    if (!(s == null || a == null)) {
      if (s.name === "select_button" && a.type === WindowMouseEvent.CLICK) {
        let o = this._offers.getValue(s.id);
        if (o != null) {
          this._controller.selectGift(o);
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
