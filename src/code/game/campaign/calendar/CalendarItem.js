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
  static populateItem(e, t, r) {
    let a = e.clone();
    let s = a.findChildByName("bitmap_bg");
    let o = a.findChildByName("bitmap_opened_bg");
    let d = a.findChildByName("bitmap_lock");
    switch (this.resolveDayState(t, r)) {
      case CalendarItem.STATE_LOCKED_AVAILABLE:
        if (s) {
          s.assetUri = CalendarItem.IMAGE_CLOSED;
        }
        if (d) {
          d.assetUri = "";
        }
        if (o) {
          o.visible = false;
        }
        break;
      case CalendarItem.STATE_LOCKED_EXPIRED:
      case CalendarItem.STATE_LOCKED_FUTURE:
        if (s) {
          s.assetUri = CalendarItem.IMAGE_CLOSED;
        }
        if (d) {
          d.assetUri = CalendarItem.ICON_LOCKED;
        }
        if (o) {
          o.visible = false;
        }
        break;
      case CalendarItem.STATE_UNLOCKED:
        if (s) {
          s.assetUri = CalendarItem.IMAGE_ACTIVATED;
        }
        if (d) {
          d.assetUri = "";
        }
        if (o) {
          o.visible = true;
        }
        break;
    }
    return a;
  }
  static updateState(e, t, r, a) {
    let s = e.findChildByName("bitmap_bg");
    if (s != null && r === a && this.resolveDayState(t, r) === CalendarItem.STATE_LOCKED_AVAILABLE) {
      this.showWiggleEffect(s);
    }
  }
  static updateThumbnail(e, t) {
    let r = e.findChildByName("bitmap_bg");
    let a = e.findChildByName("bitmap_opened_bg");
    let s = e.findChildByName("bitmap_icon");
    let o = e.findChildByName("bitmap_icon2");
    if (r) {
      r.assetUri = CalendarItem.IMAGE_ACTIVATED;
    }
    if (s) {
      s.y = -6;
    }
    if (o) {
      o.y = -6;
    }
    if (a) {
      a.visible = true;
    }
    if (typeof t == "string") {
      if (s) {
        s.assetUri = t;
      }
      if (o) {
        o.bitmap = null;
      }
      if (s) {
        this.showWiggleEffect(s);
      }
      return;
    }
    if (s) {
      s.assetUri = "";
    }
    if (o) {
      o.bitmap = t;
    }
    if (s) {
      this.showWiggleEffect(s);
    }
    if (o) {
      this.showWiggleEffect(o);
    }
  }
  static showWiggleEffect(e) {
    new CalendarItemWiggle(e);
  }
  static resolveDayState(e, t) {
    return e.openedDays.includes(t)
      ? CalendarItem.STATE_UNLOCKED
      : t > e.currentDay
        ? CalendarItem.STATE_LOCKED_FUTURE
        : e.missedDays.includes(t)
          ? CalendarItem.STATE_LOCKED_EXPIRED
          : CalendarItem.STATE_LOCKED_AVAILABLE;
  }
};
