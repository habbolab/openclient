var BadgeResolver = class BadgeResolver {
  static {
    __name(this, "BadgeResolver");
  }
  static DEFAULT_BADGE = "HC1";
  static CLUB_BADGES = [
    "ACH_VipHC1",
    "ACH_VipHC2",
    "ACH_VipHC3",
    "ACH_VipHC4",
    "ACH_VipHC5",
    "HC1",
    "HC2",
    "HC3",
    "HC4",
    "HC5",
  ];
  static resolveClubBadgeId(e) {
    let t = null;
    for (let r of BadgeResolver.CLUB_BADGES)
      if (e.indexOf(r) > -1) {
        t = r;
      }
    return t;
  }
  static resolveBadgeBitmap(e, t, r) {
    if (e == null || r == null) return null;
    let a = r.requestBadgeImage(e);
    if (a == null && t != null) {
      r.events.addEventListener?.(BadgeImageReadyEvent.BADGE_READY, t);
    }
    return a;
  }
};
