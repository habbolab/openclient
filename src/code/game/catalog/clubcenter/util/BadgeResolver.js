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
  static resolveBadgeBitmap(e, callback, sessionDataManager) {
    if (e == null || sessionDataManager == null) return null;
    let badgeImage = sessionDataManager.requestBadgeImage(e);
    if (badgeImage == null && callback != null) {
      sessionDataManager.events.addEventListener?.(BadgeImageReadyEvent.BADGE_READY, callback);
    }
    return badgeImage;
  }
};
