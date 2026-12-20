var InfoStandBotView = class {
  static {
    __name(this, "InfoStandBotView");
  }
  ITEM_SPACER = 5;
  MOTTO_TEXT_OFFSET = 3;
  MAX_MOTTO_HEIGHT = 50;
  MIN_MOTTO_HEIGHT = 23;
  _widget;
  _window = null;
  _infostandElementList = null;
  _border = null;
  _badgeDetails = null;
  constructor(widget, t) {
    this._widget = widget;
    this.createWindow(t);
  }
  dispose() {
    this._widget = null;
    this._window?.dispose();
    this._window = null;
    this._infostandElementList = null;
    this._border = null;
    this._re3c3095a67286b();
  }
  get window() {
    return this._window;
  }
  update(roomWidgetUserInfoUpdateEvent) {
    this.clearBadges();
    this.updateInfo(roomWidgetUserInfoUpdateEvent);
  }
  set name(e) {
    let listItemByName = this._infostandElementList?.getListItemByName("name_text");
    if (listItemByName != null) {
      listItemByName.text = e;
      listItemByName.visible = true;
    }
  }
  set achievementScore(e) {
    if (!this._widget?.isActivityDisplayEnabled) return;
    let listItemByName = this._infostandElementList?.getListItemByName("score_value");
    if (listItemByName != null) {
      listItemByName.text = String(e);
    }
  }
  set carryItem(e) {
    let listItemByName = this._infostandElementList?.getListItemByName("handitem_txt");
    let listItemByName2 = this._infostandElementList?.getListItemByName("handitem_spacer");
    if (listItemByName == null || listItemByName2 == null || this._widget == null) return;
    if (e > 0 && e < 999999) {
      let localization = this._widget.localizations?.getLocalization(`handitem${e}`, `handitem${e}`) ?? `handitem${e}`;
      this._widget.localizations?.registerParameter("infostand.text.handitem", "item", localization);
      listItemByName.text = this._widget.localizations?.getLocalization("infostand.text.handitem") ?? "";
    }
    listItemByName.height = listItemByName.textHeight + this.ITEM_SPACER;
    let visible = listItemByName.visible;
    let s = e > 0 && e < 999999;
    listItemByName.visible = s;
    listItemByName2.visible = s;
    if (s !== visible) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  setFigure(e) {
    let widget = this._border?.findChildByName("avatar_image")?.widget;
    if (widget != null) {
      widget.figure = e;
    }
  }
  setMotto(e) {
    let listItemByName = this._infostandElementList?.getListItemByName("motto_container");
    let childByName = listItemByName?.findChildByName("motto_text");
    let listItemByName2 = this._infostandElementList?.getListItemByName("motto_spacer");
    if (!(listItemByName == null || childByName == null || listItemByName2 == null)) {
      childByName.text = e ?? "";
      childByName.height = Math.min(childByName.textHeight + this.ITEM_SPACER, this.MAX_MOTTO_HEIGHT);
      childByName.height = Math.max(childByName.height, this.MIN_MOTTO_HEIGHT);
      listItemByName.height = childByName.height + this.MOTTO_TEXT_OFFSET;
      this.updateWindow();
    }
  }
  setBadge(e, t) {
    let widget = this._border?.findChildByName(`badge_${e}`)?.widget;
    if (widget != null) {
      widget.badgeId = t;
    }
  }
  clearBadges() {
    for (let i = 0; i < 5; i++) {
      let widget = this._border?.findChildByName(`badge_${i}`)?.widget;
      if (widget != null) {
        widget.badgeId = "";
      }
    }
  }
  updateInfo(roomWidgetUserInfoUpdateEvent) {
    this.name = roomWidgetUserInfoUpdateEvent.name;
    this.setMotto(roomWidgetUserInfoUpdateEvent.motto);
    this.achievementScore = roomWidgetUserInfoUpdateEvent.achievementScore;
    this.carryItem = roomWidgetUserInfoUpdateEvent.carryItem;
    this.setFigure(roomWidgetUserInfoUpdateEvent.figure);
    this.updateBadges(roomWidgetUserInfoUpdateEvent.badges);
  }
  updateBadges(e) {
    if (e != null)
      for (let i = 0; i < e.length; i++) {
        let r = e[i];
        if (typeof r == "string") {
          this.setBadge(i, r);
        }
      }
  }
  updateWindow() {
    if (!(this._infostandElementList == null || this._border == null || this._window == null)) {
      this._infostandElementList.height = this._infostandElementList.scrollableRegion.height;
      this._border.height = this._infostandElementList.height + 20;
      this._window.width = this._border.width;
      this._window.height = this._window.scrollableRegion.height;
      this._widget?.refreshContainer();
    }
  }
  createWindow(e) {
    let assetByName = this._widget?.assets?.getAssetByName("bot_view");
    this._window = this._widget?.windowManager?.buildFromXML(assetByName?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    this._infostandElementList = this._border?.findChildByName("infostand_element_list");
    this._window.name = e;
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    for (let i = 0; i < 5; i++) {
      let childByName = this._border?.findChildByName(`badge_${i}`);
      childByName?.addEventListener(WindowMouseEvent.OVER, this.showBadgeInfo);
      childByName?.addEventListener(WindowMouseEvent.OUT, this.hideBadgeInfo);
    }
  }
  createBadgeDetails() {
    if (this._badgeDetails != null) return;
    let assetByName = this._widget?.assets?.getAssetByName("badge_details");
    if (
      assetByName != null &&
      ((this._badgeDetails = this._widget?.windowManager?.buildFromXML(assetByName.content)),
      this._badgeDetails == null)
    )
      throw new Error("Failed to construct window from XML!");
  }
  _re3c3095a67286b() {
    this._badgeDetails?.dispose();
    this._badgeDetails = null;
  }
  onClose = __name((e) => {
    this._widget?.close();
  }, "onClose");
  showBadgeInfo = __name((e) => {
    if (e.window == null) return;
    let t = Number(e.window.name.replace("badge_", ""));
    if (t < 0) return;
    let badgeId = this._border?.findChildByName(`badge_${t}`)?.widget?.badgeId ?? "";
    if (badgeId === "") return;
    this.createBadgeDetails();
    let badgeDetails = this._badgeDetails;
    if (badgeDetails == null) return;
    let childByName = badgeDetails.findChildByName("details_list");
    let childByName2 = badgeDetails.findChildByName("name");
    let childByName3 = badgeDetails.findChildByName("description");
    if (childByName2 != null) {
      childByName2.text = this._widget?.localizations?.getBadgeName(badgeId) ?? "";
    }
    if (childByName3 != null) {
      childByName3.text = this._widget?.localizations?.getBadgeDesc(badgeId) ?? "";
      childByName3.visible = childByName3.text !== "";
    }
    if (childByName != null) {
      childByName.arrangeListItems();
      badgeDetails.height = childByName.y + childByName.height + 6;
    }
    let flashRectangle = new FlashRectangle();
    e.window.getGlobalRectangle(flashRectangle);
    badgeDetails.x = flashRectangle.left - badgeDetails.width;
    badgeDetails.y = flashRectangle.top + (flashRectangle.height - badgeDetails.height) / 2;
  }, "showBadgeInfo");
  hideBadgeInfo = __name((e) => {
    this._re3c3095a67286b();
  }, "hideBadgeInfo");
};
