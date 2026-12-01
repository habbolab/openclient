var CalendarView = class CalendarView {
  constructor(e, t) {
    this._controller = e;
    let r = this._controller.assets.getAssetByName("campaign_calendar_xml")?.content;
    if (
      r == null ||
      ((this._modal = t.buildModalDialogFromXML(r)), this._modal?.rootWindow == null || this.itemList == null)
    )
      return;
    let a = this.itemList.getListItemAt(0);
    if (a != null) {
      this.itemList.removeListItems();
      this.itemList.disableAutodrag = true;
      for (let s = 0; s < this.calendarData.campaignDays; s += 1) {
        let o = CalendarItem.populateItem(a, this.calendarData, s);
        o.procedure = this.onInput;
        this.itemList.addListItem(o);
      }
      this._controller.context.displayObjectContainer_?.stage?.addEventListener?.(FlashEvent.RESIZE, this.onResize);
      this.window.procedure = this.onInput;
      this.onResize(null);
      this.setSelectedIndex(this._controller.calendarData.currentDay);
    }
  }
  static {
    __name(this, "CalendarView");
  }
  static MARGIN = 75;
  _modal = null;
  _selectedIndex = -1;
  _itemsOnScreen = 0;
  dispose() {
    this._controller.context.displayObjectContainer_?.stage?.removeEventListener?.(FlashEvent.RESIZE, this.onResize);
    this._modal?.dispose();
    this._modal = null;
  }
  setReceivedProduct(e, t = null) {
    this.setInfoText("${campaign.calendar.heading.product.received}", e.name ?? "");
    this.updateThumbnail(t);
  }
  imageReady(e, t) {
    this.updateThumbnail(t);
  }
  imageFailed(e) {}
  hide() {
    this._controller.hideCalendar();
  }
  get window() {
    return this._modal?.rootWindow;
  }
  get itemList() {
    return this.window?.findChildByName("calendar_itemlist");
  }
  get itemWidth() {
    return this.itemList?.numListItems > 0 ? (this.itemList.getListItemAt(0)?.width ?? 0) : 0;
  }
  get itemGap() {
    return this.itemList?.spacing ?? 0;
  }
  get scrollerWidth() {
    return this.window?.content?.width ?? 0;
  }
  calculateItemListWidth(e) {
    return e * this.itemWidth + Math.max(0, e - 1) * this.itemGap;
  }
  updateThumbnail(e) {
    if (e == null) return;
    let t = this.itemList.getListItemAt(this._selectedIndex);
    if (t != null) {
      CalendarItem.updateThumbnail(t, e);
    }
  }
  onResize = __name((e) => {
    let t = this._controller.context.displayObjectContainer_?.stage;
    if (t == null || this._modal?.rootWindow == null) return;
    this._itemsOnScreen = Math.floor((t.stageWidth - CalendarView.MARGIN * 2) / (this.itemWidth + this.itemGap));
    this._modal.rootWindow.width = this.calculateItemListWidth(this._itemsOnScreen);
    let r = this.window.findChildByName("btn_back");
    let a = this.window.findChildByName("btn_forward");
    if (r != null && a != null) {
      a.x = this.scrollerWidth - r.x - a.width;
    }
    let s = this.window.findChildByName("calendar_scrollbar");
    if (s != null) {
      s.width = this.scrollerWidth;
    }
    this.window.center();
    if (this._selectedIndex > -1) {
      this.setSelectedIndex(this._selectedIndex);
    }
  }, "onResize");
  onInput = __name((e, t) => {
    if (e.type === WindowMouseEvent.DOWN)
      switch (t.name) {
        case "btn_present": {
          let r = this.itemList.getListItemIndex(e.target?.parent ?? null);
          if (r < 0) return;
          if (r !== this._selectedIndex) {
            this.setSelectedIndex(r);
          } else {
            this._controller.openPackage(this._selectedIndex);
          }
          break;
        }
        case "btn_back":
          this.setSelectedIndex(this._selectedIndex - 1);
          break;
        case "btn_forward":
          this.setSelectedIndex(this._selectedIndex + 1);
          break;
        case "btn_force_open":
          this._controller.openPackageAsStaff(this._selectedIndex);
          break;
        case "header_button_close":
          this.hide();
          break;
      }
  }, "onInput");
  setSelectedIndex(e) {
    if (e < 0 || e >= this.calendarData.campaignDays) return;
    this._selectedIndex = e;
    this.itemList.scrollH = this.scrollPositionForIndex(e);
    for (let o = 0; o < this.calendarData.campaignDays; o += 1) {
      let d = this.itemList.getListItemAt(o);
      if (d != null) {
        CalendarItem.updateState(d, this.calendarData, o, e);
      }
    }
    CalendarSpinnerUtil.createGradients(this, this._selectedIndex);
    let t = this._controller.isAnyRoomController ? this.window.findChildByName("btn_force_open") : null;
    if (t != null) {
      t.visible = true;
    }
    let r = CalendarItem.resolveDayState(this.calendarData, e);
    let a = "";
    switch (r) {
      case CalendarItem.STATE_LOCKED_AVAILABLE:
        a = "${campaign.calendar.info.available.desktop}";
        break;
      case CalendarItem.STATE_LOCKED_EXPIRED:
        a = "${campaign.calendar.info.expired}";
        break;
      case CalendarItem.STATE_LOCKED_FUTURE:
        a = "${campaign.calendar.info.future}";
        break;
      case CalendarItem.STATE_UNLOCKED:
        a = "${campaign.calendar.info.unlocked}";
        break;
    }
    let s = (this._controller.localizationManager.getLocalization("campaign.calendar.heading.day") ?? "").replace(
      "%number%",
      String(this._selectedIndex + 1),
    );
    this.setInfoText(s, a);
    if (t != null) {
      if (r !== CalendarItem.STATE_UNLOCKED) {
        t.enable();
      } else {
        t.disable();
      }
    }
  }
  setInfoText(e, t) {
    let r = this.window.findChildByName("info_heading");
    let a = this.window.findChildByName("info_body");
    if (r != null) {
      r.text = e ?? "";
    }
    if (a != null) {
      a.text = t ?? "";
    }
  }
  scrollPositionForIndex(e) {
    let t = this.itemList.maxScrollH;
    return t <= 0 ? 0 : (this.calculateItemListWidth(e) - (this.scrollerWidth - this.itemWidth) * 0.5) / t;
  }
  get calendarData() {
    return this._controller.calendarData;
  }
};
