var GroupDetailsView = class {
  constructor(manager, window) {
    this._manager = manager;
    this._window = window;
    WindowUtils.disableSection(this._r78446114aff017);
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
    this._rbbbe17c28758d4.caption = "${groups.detail.type." + groupDetails.type + "}";
    this._r2fbbb098b4c428.visible = groupDetails.membersCanDecorate;
    let localization = this._manager.localization;
    this._r4ff3c75e3729cc.caption = localization.getLocalizationWithParams(
      "groups.detail.created",
      "",
      "date",
      groupDetails.creationDate,
    );
    this.ownerName.caption = groupDetails.ownerName;
    this._r125fbc5b606819.visible = groupDetails.ownerName.length > 0;
    this._r125fbc5b606819.toolTipCaption = groupDetails.ownerName;
    let widget = this._rc1a214228965e1.widget;
    widget.badgeId = groupDetails.badgeCode;
    widget.groupId = groupDetails.groupId;
    this._r0ef66379b7db6f.visible = groupDetails.roomId > -1;
    this._rf70e53fc7f80f5.visible = groupDetails.isGuild && (groupDetails.isOwner || groupDetails.isAdmin);
    this._r11f2e848750756.visible = groupDetails.joiningAllowed;
    this._r88c5cd95b3a6df.visible = groupDetails.requestMembershipAllowed;
    this._r78446114aff017.visible =
      groupDetails.status === HabboGroupDetailsData.STATUS_NOT_MEMBER &&
      groupDetails.type === HabboGroupDetailsData.TYPE_PRIVATE;
    this._r0ec5396ab851ab(false);
    this._r752b05f5bffb75.caption = localization.getLocalizationWithParams(
      "groups.members",
      "",
      "count",
      String(groupDetails.totalMembers),
    );
    WindowUtils.disableSection(this._r5524f298379d5d, !groupDetails.hasBoard);
    this._r606b31685f4a3e.visible = groupDetails.pendingMemberCount > 0;
    this._r902de41ebd2181.caption = localization.getLocalizationWithParams(
      "groups.detail.pending",
      "",
      "count",
      String(groupDetails.pendingMemberCount),
    );
    this._rf543dac7ad27ca.visible = groupDetails.leaveAllowed;
    this.deleteButton.visible = canDelete;
    this._r8fbda5362a5179.visible = groupDetails.isGuild && groupDetails.isOwner;
    this._r587d23747015e1.assetUri = groupDetails.isOwner
      ? "newnavigator_icon_group_owner"
      : groupDetails.isAdmin
        ? "newnavigator_icon_group_admin"
        : "group_groups_small_icon";
    if (groupDetails.isOwner) {
      this._r86549eb40ac888.caption = "${groups.detail.role.owner}";
    } else {
      if (groupDetails.isAdmin) {
        this._r86549eb40ac888.caption = "${groups.detail.role.admin}";
      } else {
        if (groupDetails.status === HabboGroupDetailsData.STATUS_MEMBER) {
          this._r86549eb40ac888.caption = "${groups.detail.role.member}";
        } else {
          if (groupDetails.status === HabboGroupDetailsData.STATUS_PENDING) {
            this._r86549eb40ac888.caption = "${group.membershippending}";
          } else {
            this._r86549eb40ac888.caption = "${groups.detail.not_member}";
          }
        }
      }
    }
  }
  _r0ec5396ab851ab(disabled) {
    WindowUtils.disableSection(this._r11f2e848750756, disabled);
    WindowUtils.disableSection(this._r88c5cd95b3a6df, disabled);
  }
  get groupName() {
    return this._window.findChildByName("group_name");
  }
  get description() {
    return this._window.findChildByName("group_description");
  }
  get _rbbbe17c28758d4() {
    return this._window.findChildByName("group_type");
  }
  get _r4ff3c75e3729cc() {
    return this._window.findChildByName("created_txt");
  }
  get ownerName() {
    return this._window.findChildByName("owner_name");
  }
  get _r125fbc5b606819() {
    return this._window.findChildByName("owner_profile_region");
  }
  get _r2fbbb098b4c428() {
    return this._window.findChildByName("group_decorate_icon_region");
  }
  get _rc1a214228965e1() {
    return this._window.findChildByName("group_logo");
  }
  get _r0ef66379b7db6f() {
    return this._window.findChildByName("group_room_link_region");
  }
  get _rf70e53fc7f80f5() {
    return this._window.findChildByName("invite_friends_link_region");
  }
  get _r11f2e848750756() {
    return this._window.findChildByName("join_button");
  }
  get _r88c5cd95b3a6df() {
    return this._window.findChildByName("request_membership_button");
  }
  get _r78446114aff017() {
    return this._window.findChildByName("closed_group_button");
  }
  get _r752b05f5bffb75() {
    return this._window.findChildByName("members_region_detail");
  }
  get _r5524f298379d5d() {
    return this._window.findChildByName("show_forum_link_region");
  }
  get _r606b31685f4a3e() {
    return this._window.findChildByName("pending_members_region");
  }
  get _r902de41ebd2181() {
    return this._window.findChildByName("pending_members_txt");
  }
  get _rf543dac7ad27ca() {
    return this._window.findChildByName("leave_button");
  }
  get deleteButton() {
    return this._window.findChildByName("delete_guild_region");
  }
  get _r8fbda5362a5179() {
    return this._window.findChildByName("manage_guild_region");
  }
  get _r587d23747015e1() {
    return this._window.findChildByName("role_icon");
  }
  get _r86549eb40ac888() {
    return this._window.findChildByName("membership_role");
  }
};
