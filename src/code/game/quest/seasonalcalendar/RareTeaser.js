var RareTeaser = class {
  constructor(e) {
    this._questEngine = e;
  }
  static {
    __name(this, "RareTeaser");
  }
  _window = null;
  _teaserDays = [];
  _teaserImages = [];
  _pages = [];
  dispose() {
    this._questEngine = null;
    this._window = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  prepare(e) {
    this._teaserDays = this.parseInts("quests.seasonalcalendar.rareteaser.days");
    this._teaserImages = this.parseStrings("quests.seasonalcalendar.rareteaser.images");
    this._pages = this.parseStrings("quests.seasonalcalendar.rareteaser.pages");
    this._window = e.findChildByName("rare_teaser_cont");
    for (let t = 1; t <= this._teaserDays.length; t++) {
      let r = this.getFurniPic(t);
      let a = this._questEngine?.questController.seasonalCalendarWindow ?? null;
      if (r != null && a != null) {
        r.assetUri = `${a.getCalendarImageGalleryHost()}${this._teaserImages[t - 1]}.png`;
      }
    }
    if (this.getClickRegion(1)) {
      this.getClickRegion(1).procedure = this.onFirstSlot;
    }
    if (this.getClickRegion(2)) {
      this.getClickRegion(2).procedure = this.onSecondSlot;
    }
    if (this.getClickRegion(3)) {
      this.getClickRegion(3).procedure = this.onThirdSlot;
    }
  }
  refresh() {
    let e = this._questEngine?.questController.seasonalCalendarWindow?.currentDay ?? 0;
    let t = -1;
    for (let r = 1; r <= this._teaserDays.length; r++) {
      let a = this._teaserDays[r - 1] > e;
      if (this.getFurniPic(r)) {
        this.getFurniPic(r).visible = !a;
      }
      if (this.getLockIcon(r)) {
        this.getLockIcon(r).visible = a;
      }
      if (this.getOpenBg(r)) {
        this.getOpenBg(r).visible = !a;
      }
      if (this.getLockedBg(r)) {
        this.getLockedBg(r).visible = a;
      }
      if (this.getClickRegion(r)) {
        this.getClickRegion(r).visible = !a;
      }
      if (a && t === -1) {
        t = this._teaserDays[r - 1] - e;
      }
    }
    if (this._window?.findChildByName("teaser_info")) {
      this._window.findChildByName("teaser_info").visible = t !== -1;
    }
    this._questEngine?.localization.registerParameter("quests.seasonalcalendar.rareteaser.info", "days", `${t}`);
  }
  parseInts(e) {
    let r = (this._questEngine?.localization.getLocalization(e, "") ?? "").split(",");
    let a = [];
    for (let s of r)
      if (!Number.isNaN(Number(s))) {
        a.push(Number.parseInt(s, 10));
      }
    return a;
  }
  parseStrings(e) {
    return (this._questEngine?.localization.getLocalization(e, "") ?? "").split(",").filter((a) => a !== "");
  }
  getFurniPic(e) {
    return this.getRare(e)?.findChildByName("furni_pic");
  }
  getLockIcon(e) {
    return this.getRare(e)?.findChildByName("locked_icon") ?? null;
  }
  getLockedBg(e) {
    return this.getRare(e)?.findChildByName("locked_bg") ?? null;
  }
  getOpenBg(e) {
    return this.getRare(e)?.findChildByName("open_bg") ?? null;
  }
  getClickRegion(e) {
    return this.getRare(e)?.findChildByName("click_region") ?? null;
  }
  getRare(e) {
    return this._window?.findChildByName(`rare_cont_${e}`);
  }
  onFirstSlot = __name((e) => {
    this.onSlot(e, 0);
  }, "onFirstSlot");
  onSecondSlot = __name((e) => {
    this.onSlot(e, 1);
  }, "onSecondSlot");
  onThirdSlot = __name((e) => {
    this.onSlot(e, 2);
  }, "onThirdSlot");
  onSlot(e, t) {
    if (e.type === WindowMouseEvent.CLICK && this._pages[t] != null) {
      this._questEngine?.catalog?.openCatalogPage(this._pages[t]);
    }
  }
};
