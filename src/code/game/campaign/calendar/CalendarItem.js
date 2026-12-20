var CalendarItem = class CalendarItem {
  static {
    __name(this, "CalendarItem");
  }
  static STATE_UNLOCKED = 1;
  static STATE_LOCKED_AVAILABLE = 2;
  static STATE_LOCKED_EXPIRED = 3;
  static STATE_LOCKED_FUTURE = 4;
  static IMAGE_CLOSED = "campaign_calendar_day_generic_button";
  static IMAGE_ACTIVATED = "campaign_calendar_day_generic_activated";
  static ICON_LOCKED = "campaign_calendar_generic_lock";
  static populateItem(template, campaignCalendarData, day) {
    let item = template.clone();
    let bitmapBackground = item.findChildByName("bitmap_bg");
    let bitmapOpenedBackground = item.findChildByName("bitmap_opened_bg");
    let bitmapLock = item.findChildByName("bitmap_lock");
    switch (this.resolveDayState(campaignCalendarData, day)) {
      case CalendarItem.STATE_LOCKED_AVAILABLE:
        if (bitmapBackground) {
          bitmapBackground.assetUri = CalendarItem.IMAGE_CLOSED;
        }
        if (bitmapLock) {
          bitmapLock.assetUri = "";
        }
        if (bitmapOpenedBackground) {
          bitmapOpenedBackground.visible = false;
        }
        break;
      case CalendarItem.STATE_LOCKED_EXPIRED:
      case CalendarItem.STATE_LOCKED_FUTURE:
        if (bitmapBackground) {
          bitmapBackground.assetUri = CalendarItem.IMAGE_CLOSED;
        }
        if (bitmapLock) {
          bitmapLock.assetUri = CalendarItem.ICON_LOCKED;
        }
        if (bitmapOpenedBackground) {
          bitmapOpenedBackground.visible = false;
        }
        break;
      case CalendarItem.STATE_UNLOCKED:
        if (bitmapBackground) {
          bitmapBackground.assetUri = CalendarItem.IMAGE_ACTIVATED;
        }
        if (bitmapLock) {
          bitmapLock.assetUri = "";
        }
        if (bitmapOpenedBackground) {
          bitmapOpenedBackground.visible = true;
        }
        break;
    }
    return item;
  }
  static updateState(item, campaignCalendarData, day, selectedDay) {
    let bitmapBackground = item.findChildByName("bitmap_bg");
    if (
      bitmapBackground != null &&
      day === selectedDay &&
      this.resolveDayState(campaignCalendarData, day) === CalendarItem.STATE_LOCKED_AVAILABLE
    ) {
      this.showWiggleEffect(bitmapBackground);
    }
  }
  static updateThumbnail(item, icon) {
    let bitmapBackground = item.findChildByName("bitmap_bg");
    let bitmapOpenedBackground = item.findChildByName("bitmap_opened_bg");
    let bitmapIcon = item.findChildByName("bitmap_icon");
    let bitmapIcon2 = item.findChildByName("bitmap_icon2");
    if (bitmapBackground) {
      bitmapBackground.assetUri = CalendarItem.IMAGE_ACTIVATED;
    }
    if (bitmapIcon) {
      bitmapIcon.y = -6;
    }
    if (bitmapIcon2) {
      bitmapIcon2.y = -6;
    }
    if (bitmapOpenedBackground) {
      bitmapOpenedBackground.visible = true;
    }
    if (typeof icon == "string") {
      if (bitmapIcon) {
        bitmapIcon.assetUri = icon;
      }
      if (bitmapIcon2) {
        bitmapIcon2.bitmap = null;
      }
      if (bitmapIcon) {
        this.showWiggleEffect(bitmapIcon);
      }
      return;
    }
    if (bitmapIcon) {
      bitmapIcon.assetUri = "";
    }
    if (bitmapIcon2) {
      bitmapIcon2.bitmap = icon;
    }
    if (bitmapIcon) {
      this.showWiggleEffect(bitmapIcon);
    }
    if (bitmapIcon2) {
      this.showWiggleEffect(bitmapIcon2);
    }
  }
  static showWiggleEffect(windowModel) {
    new CalendarItemWiggle(windowModel);
  }
  static resolveDayState(campaignCalendarData, day) {
    return campaignCalendarData.openedDays.includes(day)
      ? CalendarItem.STATE_UNLOCKED
      : day > campaignCalendarData.currentDay
        ? CalendarItem.STATE_LOCKED_FUTURE
        : campaignCalendarData.missedDays.includes(day)
          ? CalendarItem.STATE_LOCKED_EXPIRED
          : CalendarItem.STATE_LOCKED_AVAILABLE;
  }
};
