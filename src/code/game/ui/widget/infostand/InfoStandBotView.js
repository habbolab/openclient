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
  constructor(widget, windowName) {
    this._widget = widget;
    this.createWindow(windowName);
  }
  dispose() {
    this._widget = null;
    this._window?.dispose();
    this._window = null;
    this._infostandElementList = null;
    this._border = null;
    this.disposeBotBadgeDetails();
  }
  get window() {
    return this._window;
  }
  update(roomWidgetUserInfoUpdateEvent) {
    this.clearBadges();
    this.updateInfo(roomWidgetUserInfoUpdateEvent);
  }
  set name(name) {
    let nameText = this._infostandElementList?.getListItemByName("name_text");
    if (nameText != null) {
      nameText.text = name;
      nameText.visible = true;
    }
  }
  set achievementScore(score) {
    if (!this._widget?.isActivityDisplayEnabled) return;
    let scoreValue = this._infostandElementList?.getListItemByName("score_value");
    if (scoreValue != null) {
      scoreValue.text = String(score);
    }
  }
  set carryItem(carryItemId) {
    let handitemText = this._infostandElementList?.getListItemByName("handitem_txt");
    let handitemSpacer = this._infostandElementList?.getListItemByName("handitem_spacer");
    if (handitemText == null || handitemSpacer == null || this._widget == null) return;
    if (carryItemId > 0 && carryItemId < 999999) {
      let localization =
        this._widget.localizations?.getLocalization(`handitem${carryItemId}`, `handitem${carryItemId}`) ??
        `handitem${carryItemId}`;
      this._widget.localizations?.registerParameter("infostand.text.handitem", "item", localization);
      handitemText.text = this._widget.localizations?.getLocalization("infostand.text.handitem") ?? "";
    }
    handitemText.height = handitemText.textHeight + this.ITEM_SPACER;
    let visible = handitemText.visible;
    let hasCarryItem = carryItemId > 0 && carryItemId < 999999;
    handitemText.visible = hasCarryItem;
    handitemSpacer.visible = hasCarryItem;
    if (hasCarryItem !== visible) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  setFigure(figure) {
    let widget = this._border?.findChildByName("avatar_image")?.widget;
    if (widget != null) {
      widget.figure = figure;
    }
  }
  setMotto(motto) {
    let mottoContainer = this._infostandElementList?.getListItemByName("motto_container");
    let mottoText = mottoContainer?.findChildByName("motto_text");
    let mottoSpacer = this._infostandElementList?.getListItemByName("motto_spacer");
    if (!(mottoContainer == null || mottoText == null || mottoSpacer == null)) {
      mottoText.text = motto ?? "";
      mottoText.height = Math.min(mottoText.textHeight + this.ITEM_SPACER, this.MAX_MOTTO_HEIGHT);
      mottoText.height = Math.max(mottoText.height, this.MIN_MOTTO_HEIGHT);
      mottoContainer.height = mottoText.height + this.MOTTO_TEXT_OFFSET;
      this.updateWindow();
    }
  }
  setBadge(badgeIndex, badgeId) {
    let widget = this._border?.findChildByName(`badge_${badgeIndex}`)?.widget;
    if (widget != null) {
      widget.badgeId = badgeId;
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
  updateBadges(badges) {
    if (badges != null)
      for (let i = 0; i < badges.length; i++) {
        let badge = badges[i];
        if (typeof badge == "string") {
          this.setBadge(i, badge);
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
  createWindow(windowName) {
    let botView = this._widget?.assets?.getAssetByName("bot_view");
    this._window = this._widget?.windowManager?.buildFromXML(botView?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    this._infostandElementList = this._border?.findChildByName("infostand_element_list");
    this._window.name = windowName;
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    for (let i = 0; i < 5; i++) {
      let badgeImage = this._border?.findChildByName(`badge_${i}`);
      badgeImage?.addEventListener(WindowMouseEvent.OVER, this.showBadgeInfo);
      badgeImage?.addEventListener(WindowMouseEvent.OUT, this.hideBadgeInfo);
    }
  }
  createBadgeDetails() {
    if (this._badgeDetails != null) return;
    let badgeDetails = this._widget?.assets?.getAssetByName("badge_details");
    if (
      badgeDetails != null &&
      ((this._badgeDetails = this._widget?.windowManager?.buildFromXML(badgeDetails.content)),
      this._badgeDetails == null)
    )
      throw new Error("Failed to construct window from XML!");
  }
  disposeBotBadgeDetails() {
    this._badgeDetails?.dispose();
    this._badgeDetails = null;
  }
  onClose = __name((event) => {
    this._widget?.close();
  }, "onClose");
  showBadgeInfo = __name((event) => {
    if (event.window == null) return;
    let badgeIndex = Number(event.window.name.replace("badge_", ""));
    if (badgeIndex < 0) return;
    let badgeId = this._border?.findChildByName(`badge_${badgeIndex}`)?.widget?.badgeId ?? "";
    if (badgeId === "") return;
    this.createBadgeDetails();
    let badgeDetails = this._badgeDetails;
    if (badgeDetails == null) return;
    let detailsList = badgeDetails.findChildByName("details_list");
    let name = badgeDetails.findChildByName("name");
    let description = badgeDetails.findChildByName("description");
    if (name != null) {
      name.text = this._widget?.localizations?.getBadgeName(badgeId) ?? "";
    }
    if (description != null) {
      description.text = this._widget?.localizations?.getBadgeDesc(badgeId) ?? "";
      description.visible = description.text !== "";
    }
    if (detailsList != null) {
      detailsList.arrangeListItems();
      badgeDetails.height = detailsList.y + detailsList.height + 6;
    }
    let flashRectangle = new FlashRectangle();
    event.window.getGlobalRectangle(flashRectangle);
    badgeDetails.x = flashRectangle.left - badgeDetails.width;
    badgeDetails.y = flashRectangle.top + (flashRectangle.height - badgeDetails.height) / 2;
  }, "showBadgeInfo");
  hideBadgeInfo = __name((event) => {
    this.disposeBotBadgeDetails();
  }, "hideBadgeInfo");
};
