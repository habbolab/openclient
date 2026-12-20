var CalendarView = class CalendarView {
  constructor(controller, windowManagerComponent) {
    this._controller = controller;
    let content = this._controller.assets.getAssetByName("campaign_calendar_xml")?.content;
    if (
      content == null ||
      ((this._modal = windowManagerComponent.buildModalDialogFromXML(content)),
      this._modal?.rootWindow == null || this.itemList == null)
    )
      return;
    let a = this.itemList.getListItemAt(0);
    if (a != null) {
      this.itemList.removeListItems();
      this.itemList.disableAutodrag = true;
      for (let i = 0; i < this.calendarData.campaignDays; i += 1) {
        let o = CalendarItem.populateItem(a, this.calendarData, i);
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
  setReceivedProduct(productData, t = null) {
    this.setInfoText("${campaign.calendar.heading.product.received}", productData.name ?? "");
    this.updateThumbnail(t);
  }
  imageReady(e, bitmapData) {
    this.updateThumbnail(bitmapData);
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
    let stage = this._controller.context.displayObjectContainer_?.stage;
    if (stage == null || this._modal?.rootWindow == null) return;
    this._itemsOnScreen = Math.floor((stage.stageWidth - CalendarView.MARGIN * 2) / (this.itemWidth + this.itemGap));
    this._modal.rootWindow.width = this.calculateItemListWidth(this._itemsOnScreen);
    let childByName = this.window.findChildByName("btn_back");
    let childByName2 = this.window.findChildByName("btn_forward");
    if (childByName != null && childByName2 != null) {
      childByName2.x = this.scrollerWidth - childByName.x - childByName2.width;
    }
    let childByName3 = this.window.findChildByName("calendar_scrollbar");
    if (childByName3 != null) {
      childByName3.width = this.scrollerWidth;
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
          let listItemIndex = this.itemList.getListItemIndex(e.target?.parent ?? null);
          if (listItemIndex < 0) return;
          if (listItemIndex !== this._selectedIndex) {
            this.setSelectedIndex(listItemIndex);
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
  setSelectedIndex(selectedIndex) {
    if (selectedIndex < 0 || selectedIndex >= this.calendarData.campaignDays) return;
    this._selectedIndex = selectedIndex;
    this.itemList.scrollH = this.scrollPositionForIndex(selectedIndex);
    for (let i = 0; i < this.calendarData.campaignDays; i += 1) {
      let d = this.itemList.getListItemAt(i);
      if (d != null) {
        CalendarItem.updateState(d, this.calendarData, i, selectedIndex);
      }
    }
    CalendarSpinnerUtil.createGradients(this, this._selectedIndex);
    let t = this._controller.isAnyRoomController ? this.window.findChildByName("btn_force_open") : null;
    if (t != null) {
      t.visible = true;
    }
    let r = CalendarItem.resolveDayState(this.calendarData, selectedIndex);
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
    let childByName = this.window.findChildByName("info_heading");
    let childByName2 = this.window.findChildByName("info_body");
    if (childByName != null) {
      childByName.text = e ?? "";
    }
    if (childByName2 != null) {
      childByName2.text = t ?? "";
    }
  }
  scrollPositionForIndex(e) {
    let maxScrollH = this.itemList.maxScrollH;
    return maxScrollH <= 0
      ? 0
      : (this.calculateItemListWidth(e) - (this.scrollerWidth - this.itemWidth) * 0.5) / maxScrollH;
  }
  get calendarData() {
    return this._controller.calendarData;
  }
};
