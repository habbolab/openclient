var GroupsOverviewListItem = class {
  static {
    __name(this, "GroupsOverviewListItem");
  }
  _window;
  _entry = null;
  _controller = null;
  constructor(template) {
    this._window = template.clone();
  }
  initialize(controller, entry) {
    this._entry = entry;
    this._controller = controller;
    this.updateGroupSummary(entry);
    this.actions.visible = entry.invitationId !== 0;
    this.toggleListeners(true);
    this.setActionsDisabled(controller.isRejectingAll || controller.isActionPending(entry.invitationId));
  }
  toggleListeners(attach) {
    let method = attach ? "addEventListener" : "removeEventListener";
    this.openGroupRegion[method](WindowMouseEvent.CLICK, this.onOpen);
    this.detailsRegion[method](WindowMouseEvent.CLICK, this.onOpen);
    this.homeRoomLink[method](WindowMouseEvent.CLICK, this.onOpenHomeRoom);
    this.acceptButton[method](WindowMouseEvent.CLICK, this.onAccept);
    this.rejectButton[method](WindowMouseEvent.CLICK, this.onReject);
  }
  updateGroupSummary(summary) {
    let entry = this._entry;
    let controller = this._controller;
    entry.name = summary.name;
    entry.description = summary.description;
    entry.badgeCode = summary.badgeCode;
    entry.memberCount = summary.memberCount;
    entry.userRole = summary.userRole;
    entry.homeRoomId = summary.homeRoomId;
    this.nameText.text = summary.name;
    this.descriptionText.text = summary.description;
    this.openGroupRegion.toolTipCaption = summary.name;
    this.badge.groupId = summary.groupId;
    this.badge.badgeId = summary.badgeCode;
    this.memberCount.text = controller.localization.getLocalizationWithParams(
      "groups.members",
      "",
      "count",
      String(summary.memberCount),
    );
    let invited = entry.invitationId !== 0;
    let userRole = summary.userRole;
    this.roleBadge.visible = invited || userRole !== HabboGroupSummaryData.ROLE_NONE;
    this.roleText.caption = this.roleBadge.visible
      ? invited
        ? "${groups.role.invited}"
        : "${groups.role." + userRole + "}"
      : "";
    this.roleBadge.color = invited
      ? 4294962643
      : userRole === HabboGroupSummaryData.ROLE_OWNER
        ? 4294963916
        : userRole === HabboGroupSummaryData.ROLE_ADMIN
          ? 4293061880
          : userRole === HabboGroupSummaryData.ROLE_MEMBER
            ? 4293127643
            : 4293914600;
    this.homeRoomLink.visible = controller.listType !== HabboGroupBrowser.INVITES && entry.homeRoomId > 0;
    this.metadataRegion.visible = controller.listType === HabboGroupBrowser.NEW || invited;
    this.metadataRegion.x = invited ? 140 : 174;
    this.metadataRegion.width = invited ? 198 : 160;
    this.metadataText.fontSize = invited ? 11 : 12;
    this.metadataText.textColor = invited ? 6448215 : 5076293;
    this.metadataRegion.toolTipCaption = "";
    if (controller.listType === HabboGroupBrowser.NEW) {
      this.metadataText.text = controller.localization.getLocalizationWithParams(
        "groups.created",
        "",
        "date",
        entry.creationDate,
      );
    } else {
      if (invited) {
        if (entry.inviterId === 0) {
          this.metadataText.caption = "${groups.invitation.by_wired}";
        } else {
          if (entry.inviterName.length) {
            this.metadataText.text = controller.localization.getLocalizationWithParams(
              "groups.invitation.by_user",
              "",
              "name",
              entry.inviterName,
            );
            this.metadataRegion.toolTipCaption = controller.localization.getLocalizationWithParams(
              "groups.invitation.by_user.tooltip",
              "",
              "name",
              entry.inviterName,
            );
          } else {
            this.metadataText.caption = "${groups.invitation.by_user_unavailable}";
          }
        }
      }
    }
  }
  recycle() {
    this.toggleListeners(false);
    this.badge.badgeId = "";
    this.badge.groupId = 0;
    this.badge.clearGlow();
    this.setActionsDisabled(false);
    this._entry = null;
    this._controller = null;
  }
  onOpen = __name(() => this._controller?.openGroup(this.groupId), "onOpen");
  onOpenHomeRoom = __name(() => this._controller?.openHomeRoom(this._entry.homeRoomId), "onOpenHomeRoom");
  onAccept = __name(() => this._controller?.respond(this.invitationId, true), "onAccept");
  onReject = __name(() => this._controller?.respond(this.invitationId, false), "onReject");
  setActionsDisabled(disabled) {
    WindowUtils.disableSection(this.actions, disabled);
  }
  get invitationId() {
    return this._entry.invitationId;
  }
  get groupId() {
    return this._entry.groupId;
  }
  get window() {
    return this._window;
  }
  get badge() {
    return this._window.findChildByName("group_badge").widget;
  }
  get nameText() {
    return this._window.findChildByName("group_name");
  }
  get descriptionText() {
    return this._window.findChildByName("group_description");
  }
  get memberCount() {
    return this._window.findChildByName("member_count");
  }
  get roleText() {
    return this._window.findChildByName("role");
  }
  get roleBadge() {
    return this._window.findChildByName("role_badge");
  }
  get metadataText() {
    return this._window.findChildByName("metadata");
  }
  get metadataRegion() {
    return this._window.findChildByName("metadata_region");
  }
  get openGroupRegion() {
    return this._window.findChildByName("open_group");
  }
  get detailsRegion() {
    return this._window.findChildByName("details");
  }
  get homeRoomLink() {
    return this._window.findChildByName("home_room_link");
  }
  get actions() {
    return this._window.findChildByName("invitation_actions");
  }
  get acceptButton() {
    return this._window.findChildByName("accept");
  }
  get rejectButton() {
    return this._window.findChildByName("reject");
  }
};
