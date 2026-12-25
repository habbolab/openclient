var GroupDetailsView = class {
  constructor(manager, window) {
    this._manager = manager;
    this._window = window;
    WindowUtils.disableSection(this.closedGroupButton);
  }
  static {
    __name(this, "GroupDetailsView");
  }
  _disposed = false;
  get window() {
    return this._window;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._window.dispose();
      this._disposed = true;
    }
  }
  update(groupDetails, canDelete) {
    this.groupName.caption = groupDetails.groupName;
    this.description.caption = groupDetails.description;
    this.description.visible = this.description.caption.length > 0;
    this.groupTypeText.caption = "${groups.detail.type." + groupDetails.type + "}";
    this.decorateIconRegion.visible = groupDetails.membersCanDecorate;
    let localization = this._manager.localization;
    this.createdText.caption = localization.getLocalizationWithParams(
      "groups.detail.created",
      "",
      "date",
      groupDetails.creationDate,
    );
    this.ownerName.caption = groupDetails.ownerName;
    this.ownerProfileRegion.visible = groupDetails.ownerName.length > 0;
    this.ownerProfileRegion.toolTipCaption = groupDetails.ownerName;
    let widget = this.groupLogo.widget;
    widget.badgeId = groupDetails.badgeCode;
    widget.groupId = groupDetails.groupId;
    this.groupRoomLinkRegion.visible = groupDetails.roomId > -1;
    this.inviteButton.visible = groupDetails.isGuild && (groupDetails.isOwner || groupDetails.isAdmin);
    this.joinButton.visible = groupDetails.joiningAllowed;
    this.requestMembershipButton.visible = groupDetails.requestMembershipAllowed;
    this.closedGroupButton.visible =
      groupDetails.status === HabboGroupDetailsData.STATUS_NOT_MEMBER &&
      groupDetails.type === HabboGroupDetailsData.TYPE_PRIVATE;
    this.setJoinButtonsDisabled(false);
    this.memberCount.caption = localization.getLocalizationWithParams(
      "groups.members",
      "",
      "count",
      String(groupDetails.totalMembers),
    );
    WindowUtils.disableSection(this.forumLinkRegion, !groupDetails.hasBoard);
    this.pendingMembersRegion.visible = groupDetails.pendingMemberCount > 0;
    this.pendingMembersText.caption = localization.getLocalizationWithParams(
      "groups.detail.pending",
      "",
      "count",
      String(groupDetails.pendingMemberCount),
    );
    this.leaveButton.visible = groupDetails.leaveAllowed;
    this.deleteButton.visible = canDelete;
    this.manageGuildRegion.visible = groupDetails.isGuild && groupDetails.isOwner;
    this.roleIcon.assetUri = groupDetails.isOwner
      ? "newnavigator_icon_group_owner"
      : groupDetails.isAdmin
        ? "newnavigator_icon_group_admin"
        : "group_groups_small_icon";
    if (groupDetails.isOwner) {
      this.roleText.caption = "${groups.detail.role.owner}";
    } else {
      if (groupDetails.isAdmin) {
        this.roleText.caption = "${groups.detail.role.admin}";
      } else {
        if (groupDetails.status === HabboGroupDetailsData.STATUS_MEMBER) {
          this.roleText.caption = "${groups.detail.role.member}";
        } else {
          if (groupDetails.status === HabboGroupDetailsData.STATUS_PENDING) {
            this.roleText.caption = "${group.membershippending}";
          } else {
            this.roleText.caption = "${groups.detail.not_member}";
          }
        }
      }
    }
  }
  setJoinButtonsDisabled(disabled) {
    WindowUtils.disableSection(this.joinButton, disabled);
    WindowUtils.disableSection(this.requestMembershipButton, disabled);
  }
  get groupName() {
    return this._window.findChildByName("group_name");
  }
  get description() {
    return this._window.findChildByName("group_description");
  }
  get groupTypeText() {
    return this._window.findChildByName("group_type");
  }
  get createdText() {
    return this._window.findChildByName("created_txt");
  }
  get ownerName() {
    return this._window.findChildByName("owner_name");
  }
  get ownerProfileRegion() {
    return this._window.findChildByName("owner_profile_region");
  }
  get decorateIconRegion() {
    return this._window.findChildByName("group_decorate_icon_region");
  }
  get groupLogo() {
    return this._window.findChildByName("group_logo");
  }
  get groupRoomLinkRegion() {
    return this._window.findChildByName("group_room_link_region");
  }
  get inviteButton() {
    return this._window.findChildByName("invite_friends_link_region");
  }
  get joinButton() {
    return this._window.findChildByName("join_button");
  }
  get requestMembershipButton() {
    return this._window.findChildByName("request_membership_button");
  }
  get closedGroupButton() {
    return this._window.findChildByName("closed_group_button");
  }
  get memberCount() {
    return this._window.findChildByName("members_region_detail");
  }
  get forumLinkRegion() {
    return this._window.findChildByName("show_forum_link_region");
  }
  get pendingMembersRegion() {
    return this._window.findChildByName("pending_members_region");
  }
  get pendingMembersText() {
    return this._window.findChildByName("pending_members_txt");
  }
  get leaveButton() {
    return this._window.findChildByName("leave_button");
  }
  get deleteButton() {
    return this._window.findChildByName("delete_guild_region");
  }
  get manageGuildRegion() {
    return this._window.findChildByName("manage_guild_region");
  }
  get roleIcon() {
    return this._window.findChildByName("role_icon");
  }
  get roleText() {
    return this._window.findChildByName("membership_role");
  }
};
