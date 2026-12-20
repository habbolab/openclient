var RewardBadgeElementHandler = class {
  static {
    __name(this, "RewardBadgeElementHandler");
  }
  initialize(e, t, r, a) {
    let widget = t.widget;
    widget.badgeId = r[1] ?? "";
    widget.type = e.getBoolean("landing.view.rewardbadge.groupbadge")
      ? BadgeImageTypeEnum.GROUP
      : BadgeImageTypeEnum.NORMAL;
  }
  refresh() {}
};
