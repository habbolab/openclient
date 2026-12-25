var GroupDetailsCtrl = class {
  constructor(manager, useAttachedView) {
    this._useAttachedView = useAttachedView;
    this._manager = manager;
  }
  static {
    __name(this, "GroupDetailsCtrl");
  }
  _manager;
  _window = null;
  attachWindow = null;
  _selectedGroup = null;
  dispose() {
    this._manager = null;
    this._selectedGroup = null;
    if (this.attachWindow) {
      this.attachWindow.dispose();
    } else {
      this._window?.dispose();
    }
    this.attachWindow = null;
    this._window = null;
  }
  get disposed() {
    return this._manager == null;
  }
  onGroupDetails(container, selectedGroup) {
    this._selectedGroup = selectedGroup;
    this.prepareWindow(container);
    if (this.attachWindow && this._manager) {
      let canDeleteGuild =
        selectedGroup.isGuild &&
        this._manager.groupDeletionEnabled &&
        (selectedGroup.isOwner ||
          (this._manager.sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false));
      this.attachWindow.update(selectedGroup, canDeleteGuild);
      return;
    }
    this.attachWindowToContainer(container);
    if (this._window == null || this._manager == null) return;
    let groupDecorateIconRegion = this._window.findChildByName("group_decorate_icon_region");
    let groupName = this._window.findChildByName("group_name");
    if (groupName != null) {
      groupName.caption = selectedGroup.groupName;
      if (groupDecorateIconRegion != null) {
        groupName.x = selectedGroup.membersCanDecorate
          ? groupDecorateIconRegion.x + groupDecorateIconRegion.width
          : groupDecorateIconRegion.x;
      }
    }
    if (groupDecorateIconRegion != null) {
      groupDecorateIconRegion.visible = selectedGroup.membersCanDecorate;
    }
    let groupDescription = this._window.findChildByName("group_description");
    let descriptionScrollbar = this._window.findChildByName("group_description_scrollbar");
    let descriptionItemList = this._window.findChildByName("group_description_item_list");
    if (groupDescription != null) {
      groupDescription.caption = selectedGroup.description;
      groupDescription.height = groupDescription.textHeight + 5;
      if (descriptionScrollbar != null && descriptionItemList != null) {
        descriptionScrollbar.visible = groupDescription.height > descriptionItemList.height;
      }
    }
    let inviteFriendsRegion = this._window.findChildByName("invite_friends_link_region");
    inviteFriendsRegion.visible = selectedGroup.isGuild && (selectedGroup.isOwner || selectedGroup.isAdmin);
    this._window.findChildByName("show_forum_link_region").y = inviteFriendsRegion.visible ? 155 : 137;
    let hasBoard = this._selectedGroup.hasBoard;
    let forumLinkRegion = this._window.findChildByName("show_forum_link_region");
    let forumLink = this._window.findChildByName("show_forum_link");
    if (forumLinkRegion != null) {
      forumLinkRegion.visible = hasBoard;
      if (hasBoard) {
        this.setProc("show_forum_link_region", this.onForumLink);
      }
    }
    if (forumLink != null) {
      forumLink.visible = hasBoard;
    }
    this._manager.windowManager.registerLocalizationParameter("group.created", "date", `${selectedGroup.creationDate}`);
    this._manager.windowManager.registerLocalizationParameter("group.created", "owner", `${selectedGroup.ownerName}`);
    let createdText = this._window.findChildByName("created_txt");
    if (createdText != null) {
      createdText.caption = this._manager.localization.getLocalization("group.created");
    }
    this._manager.windowManager.registerLocalizationParameter(
      "group.membercount",
      "totalMembers",
      `${selectedGroup.totalMembers}`,
    );
    let membersText = this._window.findChildByName("members_txt");
    if (membersText != null) {
      membersText.caption = this._manager.localization.getLocalization("group.membercount");
    }
    let roomLinkRegion = this._window.findChildByName("group_room_link_region");
    if (roomLinkRegion != null) {
      roomLinkRegion.visible = selectedGroup.roomId > -1;
    }
    this._manager.windowManager.registerLocalizationParameter("group.linktobase", "room_name", selectedGroup.roomName);
    let roomLink = this._window.findChildByName("group_room_link");
    if (roomLink != null) {
      roomLink.caption = this._manager.localization.getLocalization("group.linktobase");
    }
    let widget = this._window.findChildByName("group_logo")?.widget;
    if (widget != null) {
      widget.badgeId = this._selectedGroup.badgeCode;
      widget.groupId = this._selectedGroup.groupId;
    }
    let joinButton = this._window.findChildByName("join_button");
    if (joinButton != null) {
      joinButton.visible = selectedGroup.joiningAllowed;
      joinButton.enable();
    }
    let requestMembershipButton = this._window.findChildByName("request_membership_button");
    if (requestMembershipButton != null) {
      requestMembershipButton.visible = selectedGroup.requestMembershipAllowed;
    }
    let leaveButton = this._window.findChildByName("leave_button");
    if (leaveButton != null) {
      leaveButton.visible = selectedGroup.leaveAllowed;
    }
    let membershipPendingText = this._window.findChildByName("membership_pending_txt");
    if (membershipPendingText != null) {
      membershipPendingText.visible = selectedGroup.status === HabboGroupDetailsData.STATUS_PENDING;
    }
    let showYouAreMember = !this._selectedGroup.isGuild && selectedGroup.status === HabboGroupDetailsData.STATUS_MEMBER;
    let youAreMemberText = this._window.findChildByName("youaremember_txt");
    if (youAreMemberText != null) {
      youAreMemberText.visible = showYouAreMember;
    }
    let youAreMemberIcon = this._window.findChildByName("youaremember_icon");
    if (youAreMemberIcon != null) {
      youAreMemberIcon.visible = showYouAreMember;
    }
    let pendingMembersRegion = this._window.findChildByName("pending_members_region");
    if (
      pendingMembersRegion != null &&
      ((pendingMembersRegion.visible = this._selectedGroup.pendingMemberCount > 0),
      this._selectedGroup.pendingMemberCount > 0)
    ) {
      this._manager.windowManager.registerLocalizationParameter(
        "group.pendingmembercount",
        "amount",
        `${selectedGroup.pendingMemberCount}`,
      );
      let pendingMembersText = this._window.findChildByName("pending_members_txt");
      if (pendingMembersText != null) {
        pendingMembersText.caption = this._manager.localization.getLocalization("group.pendingmembercount");
      }
    }
    let pendingRegionY = pendingMembersRegion?.y ?? 0;
    let visible = pendingMembersRegion?.visible ?? false;
    let manageGuildRegion = this._window.findChildByName("manage_guild_region");
    if (manageGuildRegion != null) {
      manageGuildRegion.visible = this._selectedGroup.isOwner && this._selectedGroup.isGuild;
      manageGuildRegion.y = visible ? pendingRegionY + 16 : pendingRegionY;
    }
    let deleteGuildRegion = this._window.findChildByName("delete_guild_region");
    if (deleteGuildRegion != null) {
      let canDeleteGuild =
        this._selectedGroup.isGuild &&
        this._manager.groupDeletionEnabled &&
        (this._selectedGroup.isOwner ||
          (this._manager.sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false));
      deleteGuildRegion.visible = canDeleteGuild;
      deleteGuildRegion.y = (manageGuildRegion?.visible ?? false) ? manageGuildRegion.y + 16 : pendingRegionY;
    }
    let youAreOwnerRegion = this._window.findChildByName("you_are_owner_region");
    if (youAreOwnerRegion != null) {
      youAreOwnerRegion.visible = this._selectedGroup.isGuild && this._selectedGroup.isOwner;
    }
    let youAreAdminRegion = this._window.findChildByName("you_are_admin_region");
    if (youAreAdminRegion != null) {
      youAreAdminRegion.visible =
        this._selectedGroup.isGuild && this._selectedGroup.isAdmin && !this._selectedGroup.isOwner;
    }
    let youAreMemberRegion = this._window.findChildByName("you_are_member_region");
    if (youAreMemberRegion != null) {
      youAreMemberRegion.visible =
        this._selectedGroup.isGuild &&
        this._selectedGroup.status === HabboGroupDetailsData.STATUS_MEMBER &&
        !(this._selectedGroup.isAdmin || this._selectedGroup.isOwner);
    }
    this.getGroupTypeRegion(0).visible = false;
    this.getGroupTypeRegion(1).visible = false;
    this.getGroupTypeRegion(2).visible = false;
    let groupTypeRegion = this.getGroupTypeRegion(selectedGroup.type);
    if (groupTypeRegion != null) {
      groupTypeRegion.visible = true;
    }
  }
  prepareWindow(container) {
    if (this._window == null) {
      if (this._useAttachedView) {
        this.attachWindow = new GroupDetailsView(this._manager, container);
        this._window = this.attachWindow.window;
        this.setProc("owner_profile_region", this.onOwnerProfileClick);
      } else {
        this._window = this._manager?.getXmlWindow("group");
        this.setProc("buy_furni_link_region", this.onBuyFurni);
      }
      if (this._window != null) {
        this.setProc("group_room_link_region", this.onRoomLink);
        this.setProc("manage_guild_region", this.onManageGuild);
        this.setProc("delete_guild_region", this.onDeleteGuild);
        this.setProc("members_region", this.onMembers);
        this.setProc("pending_members_region", this.onPendingMembers);
        this.setProc("invite_friends_link_region", this.onShowGroups);
        this.setProc("show_forum_link_region", this.onForumLink);
        this._window.findChildByName("leave_button").procedure = this.onLeave;
        this._window.findChildByName("join_button").procedure = this.onJoin;
        this._window.findChildByName("request_membership_button").procedure = this.onJoin;
      }
    }
  }
  attachWindowToContainer(container) {
    if (this._window != null && container.getChildIndex(this._window) === -1) {
      container.addChild(this._window);
    }
  }
  getGroupTypeRegion(type) {
    return this._window?.findChildByName(`grouptype_region_${type}`) ?? null;
  }
  setProc(regionName, callback) {
    let region = this._window?.findChildByName(regionName);
    if (region != null) {
      region.mouseThreshold = 0;
      region.procedure = callback;
    }
  }
  onLeave = __name((windowEvent, targetWindow) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._selectedGroup == null || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "leaveGroup");
      this._manager.handleUserKick(this._manager.avatarId, this._selectedGroup.groupId);
    }
  }, "onLeave");
  onJoin = __name((windowEvent, targetWindow) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._selectedGroup == null || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "joinGroup");
      if (this.attachWindow) {
        this.attachWindow.setJoinButtonsDisabled(true);
      } else {
        this._window?.findChildByName("join_button")?.disable();
      }
      this._manager.send(new JoinHabboGroupMessageComposer(this._selectedGroup.groupId));
      this._manager.send(new EventLogMessageComposer("Groups", `${this._selectedGroup.groupId}`, "join"));
    }
  }, "onJoin");
  onRoomLink = __name((windowEvent, targetWindow) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._selectedGroup == null || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "groupBaseRoom");
      this._manager.navigator?.goToPrivateRoom(this._selectedGroup.roomId);
      this._manager.send(new EventLogMessageComposer("Groups", `${this._selectedGroup.groupId}`, "base"));
    }
  }, "onRoomLink");
  onForumLink = __name((windowEvent, targetWindow) => {
    if (windowEvent.type === WindowMouseEvent.CLICK && this._selectedGroup != null) {
      this._manager?.openGroupForum(this._selectedGroup.groupId);
    }
  }, "onForumLink");
  onManageGuild = __name((windowEvent, targetWindow) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._selectedGroup == null || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "groupManage");
      this._manager.send(new GetGuildEditInfoMessageComposer(this._selectedGroup.groupId));
    }
  }, "onManageGuild");
  onDeleteGuild = __name((windowEvent, targetWindow) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._manager == null)) {
      this._manager.windowManager.confirm(
        "${group.deleteconfirm.title}",
        "${group.deleteconfirm.desc}",
        0,
        this.onDeleteGuildConfirmation,
      );
    }
  }, "onDeleteGuild");
  onDeleteGuildConfirmation = __name((dialog, windowEvent) => {
    dialog.dispose();
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_OK && this._selectedGroup != null) {
      this._manager?.trackGoogle("groupDetails", "groupDelete");
      this._manager?.send(new DeactivateGuildMessageComposer(this._selectedGroup.groupId));
    }
  }, "onDeleteGuildConfirmation");
  onMembers = __name((windowEvent, targetWindow) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._selectedGroup == null || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "groupMembers");
      this._manager.guildMembersWindowCtrl?.onMembersClick(
        this._selectedGroup.groupId,
        GetGuildMembersMessageComposer.LEVEL_ALL,
      );
    }
  }, "onMembers");
  onPendingMembers = __name((windowEvent, targetWindow) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._selectedGroup == null || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "groupPendingMembers");
      this._manager.guildMembersWindowCtrl?.onMembersClick(
        this._selectedGroup.groupId,
        GetGuildMembersMessageComposer.LEVEL_PENDING,
      );
    }
  }, "onPendingMembers");
  onShowGroups = __name((windowEvent) => {
    if (windowEvent.type === WindowMouseEvent.CLICK && this._selectedGroup) {
      this._manager?.groupBrowser?.openInviteFriends(this._selectedGroup.groupId, this._selectedGroup.groupName);
    }
  }, "onShowGroups");
  onOwnerProfileClick = __name((windowEvent) => {
    if (windowEvent.type === WindowMouseEvent.CLICK && this._selectedGroup) {
      this._manager?.send(new GetExtendedProfileByNameMessageComposer(this._selectedGroup.ownerName));
    }
  }, "onOwnerProfileClick");
  onJoinFailed() {
    this.attachWindow?.setJoinButtonsDisabled(false);
  }
  onBuyFurni = __name((windowEvent, targetWindow) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "groupFurni");
      this._manager.openCatalog(CatalogPageName.CATALOG_PAGE_GROUP_FURNITURE);
    }
  }, "onBuyFurni");
  onExternalLink = __name((dialog, windowEvent) => {
    dialog.dispose();
  }, "onExternalLink");
};
