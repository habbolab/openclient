var RareTeaser = class {
  constructor(questEngine) {
    this._questEngine = questEngine;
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
  prepare(frameController) {
    this._teaserDays = this.parseInts("quests.seasonalcalendar.rareteaser.days");
    this._teaserImages = this.parseStrings("quests.seasonalcalendar.rareteaser.images");
    this._pages = this.parseStrings("quests.seasonalcalendar.rareteaser.pages");
    this._window = frameController.findChildByName("rare_teaser_cont");
    for (let i = 1; i <= this._teaserDays.length; i++) {
      let furniPic = this.getFurniPic(i);
      let seasonalCalendarWindow = this._questEngine?.questController.seasonalCalendarWindow ?? null;
      if (furniPic != null && seasonalCalendarWindow != null) {
        furniPic.assetUri = `${seasonalCalendarWindow.getCalendarImageGalleryHost()}${this._teaserImages[i - 1]}.png`;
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
    let currentDay = this._questEngine?.questController.seasonalCalendarWindow?.currentDay ?? 0;
    let daysUntilUnlock = -1;
    for (let i = 1; i <= this._teaserDays.length; i++) {
      let locked = this._teaserDays[i - 1] > currentDay;
      if (this.getFurniPic(i)) {
        this.getFurniPic(i).visible = !locked;
      }
      if (this.getLockIcon(i)) {
        this.getLockIcon(i).visible = locked;
      }
      if (this.getOpenBg(i)) {
        this.getOpenBg(i).visible = !locked;
      }
      if (this.getLockedBg(i)) {
        this.getLockedBg(i).visible = locked;
      }
      if (this.getClickRegion(i)) {
        this.getClickRegion(i).visible = !locked;
      }
      if (locked && daysUntilUnlock === -1) {
        daysUntilUnlock = this._teaserDays[i - 1] - currentDay;
      }
    }
    if (this._window?.findChildByName("teaser_info")) {
      this._window.findChildByName("teaser_info").visible = daysUntilUnlock !== -1;
    }
    this._questEngine?.localization.registerParameter(
      "quests.seasonalcalendar.rareteaser.info",
      "days",
      `${daysUntilUnlock}`,
    );
  }
  parseInts(key) {
    let parts = (this._questEngine?.localization.getLocalization(key, "") ?? "").split(",");
    let values = [];
    for (let part of parts)
      if (!Number.isNaN(Number(part))) {
        values.push(Number.parseInt(part, 10));
      }
    return values;
  }
  parseStrings(key) {
    return (this._questEngine?.localization.getLocalization(key, "") ?? "").split(",").filter((part) => part !== "");
  }
  getFurniPic(index) {
    return this.getRare(index)?.findChildByName("furni_pic");
  }
  getLockIcon(index) {
    return this.getRare(index)?.findChildByName("locked_icon") ?? null;
  }
  getLockedBg(index) {
    return this.getRare(index)?.findChildByName("locked_bg") ?? null;
  }
  getOpenBg(index) {
    return this.getRare(index)?.findChildByName("open_bg") ?? null;
  }
  getClickRegion(index) {
    return this.getRare(index)?.findChildByName("click_region") ?? null;
  }
  getRare(index) {
    return this._window?.findChildByName(`rare_cont_${index}`);
  }
  onFirstSlot = __name((event) => {
    this.onSlot(event, 0);
  }, "onFirstSlot");
  onSecondSlot = __name((event) => {
    this.onSlot(event, 1);
  }, "onSecondSlot");
  onThirdSlot = __name((event) => {
    this.onSlot(event, 2);
  }, "onThirdSlot");
  onSlot(windowEvent, slotIndex) {
    if (windowEvent.type === WindowMouseEvent.CLICK && this._pages[slotIndex] != null) {
      this._questEngine?.catalog?.openCatalogPage(this._pages[slotIndex]);
    }
  }
};
