var RewardBadgeElementHandler = class {
  static {
    __name(this, "RewardBadgeElementHandler");
  }
  initialize(landingView, windowModel, parts, genericWidget) {
    let widget = windowModel.widget;
    widget.badgeId = parts[1] ?? "";
    widget.type = landingView.getBoolean("landing.view.rewardbadge.groupbadge")
      ? BadgeImageTypeEnum.GROUP
      : BadgeImageTypeEnum.NORMAL;
  }
  refresh() {}
};
