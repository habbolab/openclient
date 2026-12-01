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
  constructor(e, t) {
    this._widget = e;
    this.createWindow(t);
  }
  dispose() {
    this._widget = null;
    this._window?.dispose();
    this._window = null;
    this._infostandElementList = null;
    this._border = null;
    this.disposeBadgeDetails();
  }
  get window() {
    return this._window;
  }
  update(e) {
    this.clearBadges();
    this.updateInfo(e);
  }
  set name(e) {
    let t = this._infostandElementList?.getListItemByName("name_text");
    if (t != null) {
      t.text = e;
      t.visible = true;
    }
  }
  set achievementScore(e) {
    if (!this._widget?.isActivityDisplayEnabled) return;
    let t = this._infostandElementList?.getListItemByName("score_value");
    if (t != null) {
      t.text = String(e);
    }
  }
  set carryItem(e) {
    let t = this._infostandElementList?.getListItemByName("handitem_txt");
    let r = this._infostandElementList?.getListItemByName("handitem_spacer");
    if (t == null || r == null || this._widget == null) return;
    if (e > 0 && e < 999999) {
      let o = this._widget.localizations?.getLocalization(`handitem${e}`, `handitem${e}`) ?? `handitem${e}`;
      this._widget.localizations?.registerParameter("infostand.text.handitem", "item", o);
      t.text = this._widget.localizations?.getLocalization("infostand.text.handitem") ?? "";
    }
    t.height = t.textHeight + this.ITEM_SPACER;
    let a = t.visible;
    let s = e > 0 && e < 999999;
    t.visible = s;
    r.visible = s;
    if (s !== a) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  setFigure(e) {
    let r = this._border?.findChildByName("avatar_image")?.widget;
    if (r != null) {
      r.figure = e;
    }
  }
  setMotto(e) {
    let t = this._infostandElementList?.getListItemByName("motto_container");
    let r = t?.findChildByName("motto_text");
    let a = this._infostandElementList?.getListItemByName("motto_spacer");
    if (!(t == null || r == null || a == null)) {
      r.text = e ?? "";
      r.height = Math.min(r.textHeight + this.ITEM_SPACER, this.MAX_MOTTO_HEIGHT);
      r.height = Math.max(r.height, this.MIN_MOTTO_HEIGHT);
      t.height = r.height + this.MOTTO_TEXT_OFFSET;
      this.updateWindow();
    }
  }
  setBadge(e, t) {
    let a = this._border?.findChildByName(`badge_${e}`)?.widget;
    if (a != null) {
      a.badgeId = t;
    }
  }
  clearBadges() {
    for (let e = 0; e < 5; e++) {
      let r = this._border?.findChildByName(`badge_${e}`)?.widget;
      if (r != null) {
        r.badgeId = "";
      }
    }
  }
  updateInfo(e) {
    this.name = e.name;
    this.setMotto(e.motto);
    this.achievementScore = e.achievementScore;
    this.carryItem = e.carryItem;
    this.setFigure(e.figure);
    this.updateBadges(e.badges);
  }
  updateBadges(e) {
    if (e != null)
      for (let t = 0; t < e.length; t++) {
        let r = e[t];
        if (typeof r == "string") {
          this.setBadge(t, r);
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
    let t = this._widget?.assets?.getAssetByName("bot_view");
    this._window = this._widget?.windowManager?.buildFromXML(t?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    this._infostandElementList = this._border?.findChildByName("infostand_element_list");
    this._window.name = e;
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    for (let a = 0; a < 5; a++) {
      let s = this._border?.findChildByName(`badge_${a}`);
      s?.addEventListener(WindowMouseEvent.OVER, this.showBadgeInfo);
      s?.addEventListener(WindowMouseEvent.OUT, this.hideBadgeInfo);
    }
  }
  createBadgeDetails() {
    if (this._badgeDetails != null) return;
    let e = this._widget?.assets?.getAssetByName("badge_details");
    if (
      e != null &&
      ((this._badgeDetails = this._widget?.windowManager?.buildFromXML(e.content)), this._badgeDetails == null)
    )
      throw new Error("Failed to construct window from XML!");
  }
  disposeBadgeDetails() {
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
    let s = this._border?.findChildByName(`badge_${t}`)?.widget?.badgeId ?? "";
    if (s === "") return;
    this.createBadgeDetails();
    let o = this._badgeDetails?.getChildByName("name");
    let d = this._badgeDetails?.getChildByName("description");
    if (o != null) {
      o.text = this._widget?.localizations?.getBadgeName(s) ?? "";
    }
    if (d != null) {
      d.text = this._widget?.localizations?.getBadgeDesc(s) ?? "";
      if (this._badgeDetails != null) {
        this._badgeDetails.height = d.text === "" ? 40 : 99;
      }
    }
    let c = new FlashRectangle();
    e.window.getGlobalRectangle(c);
    if (this._badgeDetails != null) {
      this._badgeDetails.x = c.left - this._badgeDetails.width;
      this._badgeDetails.y = c.top + (c.height - this._badgeDetails.height) / 2;
    }
  }, "showBadgeInfo");
  hideBadgeInfo = __name((e) => {
    this.disposeBadgeDetails();
  }, "hideBadgeInfo");
};
