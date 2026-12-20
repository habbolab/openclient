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
    let itemTemplate = this.itemList.getListItemAt(0);
    if (itemTemplate != null) {
      this.itemList.removeListItems();
      this.itemList.disableAutodrag = true;
      for (let i = 0; i < this.calendarData.campaignDays; i += 1) {
        let item = CalendarItem.populateItem(itemTemplate, this.calendarData, i);
        item.procedure = this.onInput;
        this.itemList.addListItem(item);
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
  setReceivedProduct(productData, imageUrl = null) {
    this.setInfoText("${campaign.calendar.heading.product.received}", productData.name ?? "");
    this.updateThumbnail(imageUrl);
  }
  imageReady(id, bitmapData) {
    this.updateThumbnail(bitmapData);
  }
  imageFailed(id) {}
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
  calculateItemListWidth(count) {
    return count * this.itemWidth + Math.max(0, count - 1) * this.itemGap;
  }
  updateThumbnail(icon) {
    if (icon == null) return;
    let item = this.itemList.getListItemAt(this._selectedIndex);
    if (item != null) {
      CalendarItem.updateThumbnail(item, icon);
    }
  }
  onResize = __name((event) => {
    let stage = this._controller.context.displayObjectContainer_?.stage;
    if (stage == null || this._modal?.rootWindow == null) return;
    this._itemsOnScreen = Math.floor((stage.stageWidth - CalendarView.MARGIN * 2) / (this.itemWidth + this.itemGap));
    this._modal.rootWindow.width = this.calculateItemListWidth(this._itemsOnScreen);
    let buttonBack = this.window.findChildByName("btn_back");
    let buttonForward = this.window.findChildByName("btn_forward");
    if (buttonBack != null && buttonForward != null) {
      buttonForward.x = this.scrollerWidth - buttonBack.x - buttonForward.width;
    }
    let calendarScrollbar = this.window.findChildByName("calendar_scrollbar");
    if (calendarScrollbar != null) {
      calendarScrollbar.width = this.scrollerWidth;
    }
    this.window.center();
    if (this._selectedIndex > -1) {
      this.setSelectedIndex(this._selectedIndex);
    }
  }, "onResize");
  onInput = __name((event, element) => {
    if (event.type === WindowMouseEvent.DOWN)
      switch (element.name) {
        case "btn_present": {
          let listItemIndex = this.itemList.getListItemIndex(event.target?.parent ?? null);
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
      let item = this.itemList.getListItemAt(i);
      if (item != null) {
        CalendarItem.updateState(item, this.calendarData, i, selectedIndex);
      }
    }
    CalendarSpinnerUtil.createGradients(this, this._selectedIndex);
    let forceOpenButton = this._controller.isAnyRoomController ? this.window.findChildByName("btn_force_open") : null;
    if (forceOpenButton != null) {
      forceOpenButton.visible = true;
    }
    let dayState = CalendarItem.resolveDayState(this.calendarData, selectedIndex);
    let infoText = "";
    switch (dayState) {
      case CalendarItem.STATE_LOCKED_AVAILABLE:
        infoText = "${campaign.calendar.info.available.desktop}";
        break;
      case CalendarItem.STATE_LOCKED_EXPIRED:
        infoText = "${campaign.calendar.info.expired}";
        break;
      case CalendarItem.STATE_LOCKED_FUTURE:
        infoText = "${campaign.calendar.info.future}";
        break;
      case CalendarItem.STATE_UNLOCKED:
        infoText = "${campaign.calendar.info.unlocked}";
        break;
    }
    let heading = (this._controller.localizationManager.getLocalization("campaign.calendar.heading.day") ?? "").replace(
      "%number%",
      String(this._selectedIndex + 1),
    );
    this.setInfoText(heading, infoText);
    if (forceOpenButton != null) {
      if (dayState !== CalendarItem.STATE_UNLOCKED) {
        forceOpenButton.enable();
      } else {
        forceOpenButton.disable();
      }
    }
  }
  setInfoText(heading, body) {
    let infoHeading = this.window.findChildByName("info_heading");
    let infoBody = this.window.findChildByName("info_body");
    if (infoHeading != null) {
      infoHeading.text = heading ?? "";
    }
    if (infoBody != null) {
      infoBody.text = body ?? "";
    }
  }
  scrollPositionForIndex(index) {
    let maxScrollH = this.itemList.maxScrollH;
    return maxScrollH <= 0
      ? 0
      : (this.calculateItemListWidth(index) - (this.scrollerWidth - this.itemWidth) * 0.5) / maxScrollH;
  }
  get calendarData() {
    return this._controller.calendarData;
  }
};
