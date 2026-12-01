var RewardBadgeElementHandler = class {
  static {
    __name(this, "RewardBadgeElementHandler");
  }
  initialize(e, t, r, a) {
    let s = t.widget;
    s.badgeId = r[1] ?? "";
    s.type = e.getBoolean("landing.view.rewardbadge.groupbadge") ? BadgeImageTypeEnum.GROUP : BadgeImageTypeEnum.NORMAL;
  }
  refresh() {}
};
