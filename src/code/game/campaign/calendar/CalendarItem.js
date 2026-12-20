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
    let childByName = item.findChildByName("bitmap_bg");
    let childByName2 = item.findChildByName("bitmap_opened_bg");
    let childByName3 = item.findChildByName("bitmap_lock");
    switch (this.resolveDayState(campaignCalendarData, day)) {
      case CalendarItem.STATE_LOCKED_AVAILABLE:
        if (childByName) {
          childByName.assetUri = CalendarItem.IMAGE_CLOSED;
        }
        if (childByName3) {
          childByName3.assetUri = "";
        }
        if (childByName2) {
          childByName2.visible = false;
        }
        break;
      case CalendarItem.STATE_LOCKED_EXPIRED:
      case CalendarItem.STATE_LOCKED_FUTURE:
        if (childByName) {
          childByName.assetUri = CalendarItem.IMAGE_CLOSED;
        }
        if (childByName3) {
          childByName3.assetUri = CalendarItem.ICON_LOCKED;
        }
        if (childByName2) {
          childByName2.visible = false;
        }
        break;
      case CalendarItem.STATE_UNLOCKED:
        if (childByName) {
          childByName.assetUri = CalendarItem.IMAGE_ACTIVATED;
        }
        if (childByName3) {
          childByName3.assetUri = "";
        }
        if (childByName2) {
          childByName2.visible = true;
        }
        break;
    }
    return item;
  }
  static updateState(item, campaignCalendarData, day, selectedDay) {
    let childByName = item.findChildByName("bitmap_bg");
    if (
      childByName != null &&
      day === selectedDay &&
      this.resolveDayState(campaignCalendarData, day) === CalendarItem.STATE_LOCKED_AVAILABLE
    ) {
      this.showWiggleEffect(childByName);
    }
  }
  static updateThumbnail(item, icon) {
    let childByName = item.findChildByName("bitmap_bg");
    let childByName2 = item.findChildByName("bitmap_opened_bg");
    let childByName3 = item.findChildByName("bitmap_icon");
    let childByName4 = item.findChildByName("bitmap_icon2");
    if (childByName) {
      childByName.assetUri = CalendarItem.IMAGE_ACTIVATED;
    }
    if (childByName3) {
      childByName3.y = -6;
    }
    if (childByName4) {
      childByName4.y = -6;
    }
    if (childByName2) {
      childByName2.visible = true;
    }
    if (typeof icon == "string") {
      if (childByName3) {
        childByName3.assetUri = icon;
      }
      if (childByName4) {
        childByName4.bitmap = null;
      }
      if (childByName3) {
        this.showWiggleEffect(childByName3);
      }
      return;
    }
    if (childByName3) {
      childByName3.assetUri = "";
    }
    if (childByName4) {
      childByName4.bitmap = icon;
    }
    if (childByName3) {
      this.showWiggleEffect(childByName3);
    }
    if (childByName4) {
      this.showWiggleEffect(childByName4);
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
