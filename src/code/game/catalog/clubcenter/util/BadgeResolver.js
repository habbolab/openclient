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
  static resolveClubBadgeId(badgeIds) {
    let resolvedBadge = null;
    for (let clubBadge of BadgeResolver.CLUB_BADGES)
      if (badgeIds.indexOf(clubBadge) > -1) {
        resolvedBadge = clubBadge;
      }
    return resolvedBadge;
  }
  static resolveBadgeBitmap(badgeId, callback, sessionDataManager) {
    if (badgeId == null || sessionDataManager == null) return null;
    let badgeImage = sessionDataManager.requestBadgeImage(badgeId);
    if (badgeImage == null && callback != null) {
      sessionDataManager.events.addEventListener?.(BadgeImageReadyEvent.BADGE_READY, callback);
    }
    return badgeImage;
  }
};
