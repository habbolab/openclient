var ClubGiftWidget = class ClubGiftWidget extends CatalogWidget {
  constructor(window, controller, catalog) {
    super(window);
    this._controller = controller;
    this._catalog = catalog;
  }
  static {
    __name(this, "ClubGiftWidget");
  }
  _offers = new HabboMap();
  static DAYS_IN_MONTH = 31;
  dispose() {
    for (let offer of this._offers.getValues()) offer.dispose();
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
    let infoText = this._window?.findChildByName("info_text");
    if (infoText == null) return;
    let localization = this._controller.localization;
    let localizationKey = "";
    if (this._controller.giftsAvailable > 0) {
      localizationKey = "catalog.club_gift.available";
      localization?.registerParameter(localizationKey, "amount", this._controller.giftsAvailable.toString());
    } else {
      if (this._controller.daysUntilNextGift > 0) {
        localizationKey = "catalog.club_gift.days_until_next";
        localization?.registerParameter(localizationKey, "days", this._controller.daysUntilNextGift.toString());
      } else {
        if (this._controller.hasClub) {
          localizationKey = "catalog.club_gift.not_available";
        } else {
          localizationKey = "catalog.club_gift.no_club";
        }
      }
    }
    infoText.caption = localization?.getLocalization(localizationKey) ?? localizationKey;
    let purse = this._controller.purse;
    if (purse == null) return;
    let pastClubDays = this._window?.findChildByName("past_club_days");
    if (pastClubDays != null) {
      let pastDays = (purse.pastClubDays ?? 0) + (purse.pastVipDays ?? 0);
      let pastClubKey =
        pastDays >= ClubGiftWidget.DAYS_IN_MONTH ? "catalog.club_gift.past_club.long" : "catalog.club_gift.past_club";
      localization?.registerParameter(pastClubKey, "days", String(pastDays % ClubGiftWidget.DAYS_IN_MONTH));
      localization?.registerParameter(
        pastClubKey,
        "months",
        String(Math.floor(pastDays / ClubGiftWidget.DAYS_IN_MONTH)),
      );
      pastClubDays.caption = localization?.getLocalization(pastClubKey) ?? "";
    }
    let pastVipDaysText = this._window?.findChildByName("past_vip_days");
    if (pastVipDaysText != null) {
      let pastVipDays = purse.pastVipDays ?? 0;
      let pastVipKey =
        pastVipDays >= ClubGiftWidget.DAYS_IN_MONTH ? "catalog.club_gift.past_vip.long" : "catalog.club_gift.past_vip";
      localization?.registerParameter(pastVipKey, "days", String(pastVipDays % ClubGiftWidget.DAYS_IN_MONTH));
      localization?.registerParameter(
        pastVipKey,
        "months",
        String(Math.floor(pastVipDays / ClubGiftWidget.DAYS_IN_MONTH)),
      );
      pastVipDaysText.caption = localization?.getLocalization(pastVipKey) ?? "";
    }
  }
  updateList() {
    let offers = this._controller.getOffers();
    let giftData = this._controller.getGiftData();
    let giftList = this._window?.findChildByName("gift_list");
    for (let offer of this._offers.getValues()) offer.dispose();
    this._offers.reset();
    giftList?.destroyListItems();
    if (!(giftData == null || giftList == null))
      for (let offer of offers) {
        let value = giftData.getValue(offer.offerId) ?? null;
        let listItem = value != null ? this.createListItem(offer, value) : null;
        if (listItem != null) {
          giftList.addListItem(listItem);
          this._offers.add(offer.offerId, offer);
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
    let missingDays = clubGiftData.isVip
      ? clubGiftData.daysRequired - (purse.pastVipDays ?? 0)
      : clubGiftData.daysRequired - ((purse.pastClubDays ?? 0) + (purse.pastVipDays ?? 0));
    let localizationKey = "";
    if (!clubGiftData.isSelectable && missingDays > 0) {
      localizationKey = clubGiftData.isVip ? "catalog.club_gift.vip_missing" : "catalog.club_gift.club_missing";
      if (missingDays >= ClubGiftWidget.DAYS_IN_MONTH) {
        localizationKey += ".long";
      }
      this._controller.localization?.registerParameter(
        localizationKey,
        "days",
        String(missingDays % ClubGiftWidget.DAYS_IN_MONTH),
      );
      this._controller.localization?.registerParameter(
        localizationKey,
        "months",
        String(Math.floor(missingDays / ClubGiftWidget.DAYS_IN_MONTH)),
      );
    } else {
      if (this._controller.giftsAvailable > 0) {
        localizationKey = "catalog.club_gift.selectable";
      }
    }
    let monthsRequired = window.findChildByName("months_required");
    if (monthsRequired != null) {
      monthsRequired.caption =
        localizationKey.length > 0
          ? (this._controller.localization?.getLocalization(localizationKey) ?? localizationKey)
          : "";
    }
    let vipIcon = window.findChildByName("vip_icon");
    if (vipIcon != null) {
      vipIcon.visible = clubGiftData.isVip;
    }
    let selectButton = window.findChildByName("select_button");
    if (selectButton != null) {
      selectButton.id = unknownIHabboCatalog1.offerId;
      if (clubGiftData.isSelectable && this._controller.giftsAvailable > 0) {
        selectButton.enable();
      } else {
        selectButton.disable();
      }
    }
    let imageContainer = window.findChildByName("image_container");
    if (imageContainer != null) {
      imageContainer.id = unknownIHabboCatalog1.offerId;
      imageContainer.procedure = this.windowProcedure;
      if (unknownIHabboCatalog1.productContainer != null) {
        unknownIHabboCatalog1.productContainer.view = imageContainer;
        unknownIHabboCatalog1.productContainer.initProductIcon(this.page?.viewer.roomEngine ?? null);
      }
    }
    return window;
  }
  windowProcedure = __name((event, target) => {
    let windowEvent = event;
    let targetWindow = target;
    if (!(targetWindow == null || windowEvent == null)) {
      if (targetWindow.name === "select_button" && windowEvent.type === WindowMouseEvent.CLICK) {
        let value = this._offers.getValue(targetWindow.id);
        if (value != null) {
          this._controller.selectGift(value);
        }
        return;
      }
      if (targetWindow.name === "image_container" && windowEvent.type === WindowMouseEvent.OUT) {
        this.hideImagePreview();
      }
    }
  }, "windowProcedure");
  hideImagePreview() {}
};
