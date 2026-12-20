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
  static populateItem(e, campaignCalendarData, r) {
    let a = e.clone();
    let childByName = a.findChildByName("bitmap_bg");
    let childByName2 = a.findChildByName("bitmap_opened_bg");
    let childByName3 = a.findChildByName("bitmap_lock");
    switch (this.resolveDayState(campaignCalendarData, r)) {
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
    return a;
  }
  static updateState(e, campaignCalendarData, r, a) {
    let childByName = e.findChildByName("bitmap_bg");
    if (
      childByName != null &&
      r === a &&
      this.resolveDayState(campaignCalendarData, r) === CalendarItem.STATE_LOCKED_AVAILABLE
    ) {
      this.showWiggleEffect(childByName);
    }
  }
  static updateThumbnail(e, t) {
    let childByName = e.findChildByName("bitmap_bg");
    let childByName2 = e.findChildByName("bitmap_opened_bg");
    let childByName3 = e.findChildByName("bitmap_icon");
    let o = e.findChildByName("bitmap_icon2");
    if (childByName) {
      childByName.assetUri = CalendarItem.IMAGE_ACTIVATED;
    }
    if (childByName3) {
      childByName3.y = -6;
    }
    if (o) {
      o.y = -6;
    }
    if (childByName2) {
      childByName2.visible = true;
    }
    if (typeof t == "string") {
      if (childByName3) {
        childByName3.assetUri = t;
      }
      if (o) {
        o.bitmap = null;
      }
      if (childByName3) {
        this.showWiggleEffect(childByName3);
      }
      return;
    }
    if (childByName3) {
      childByName3.assetUri = "";
    }
    if (o) {
      o.bitmap = t;
    }
    if (childByName3) {
      this.showWiggleEffect(childByName3);
    }
    if (o) {
      this.showWiggleEffect(o);
    }
  }
  static showWiggleEffect(windowModel) {
    new CalendarItemWiggle(windowModel);
  }
  static resolveDayState(campaignCalendarData, t) {
    return campaignCalendarData.openedDays.includes(t)
      ? CalendarItem.STATE_UNLOCKED
      : t > campaignCalendarData.currentDay
        ? CalendarItem.STATE_LOCKED_FUTURE
        : campaignCalendarData.missedDays.includes(t)
          ? CalendarItem.STATE_LOCKED_EXPIRED
          : CalendarItem.STATE_LOCKED_AVAILABLE;
  }
};
