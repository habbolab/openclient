var GroupDetailsCtrl = class {
  constructor(manager, r8a10cc4caabde2) {
    this._r8a10cc4caabde2 = r8a10cc4caabde2;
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
  onGroupDetails(e, selectedGroup) {
    this._selectedGroup = selectedGroup;
    this.prepareWindow(e);
    if (this.attachWindow && this._manager) {
      let Ye =
        selectedGroup.isGuild &&
        this._manager.groupDeletionEnabled &&
        (selectedGroup.isOwner ||
          (this._manager.sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false));
      this.attachWindow.update(selectedGroup, Ye);
      return;
    }
    this._r5a24c3b71c4b7f(e);
    if (this._window == null || this._manager == null) return;
    let childByName = this._window.findChildByName("group_decorate_icon_region");
    let childByName2 = this._window.findChildByName("group_name");
    if (childByName2 != null) {
      childByName2.caption = selectedGroup.groupName;
      if (childByName != null) {
        childByName2.x = selectedGroup.membersCanDecorate ? childByName.x + childByName.width : childByName.x;
      }
    }
    if (childByName != null) {
      childByName.visible = selectedGroup.membersCanDecorate;
    }
    let childByName3 = this._window.findChildByName("group_description");
    let o = this._window.findChildByName("group_description_scrollbar");
    let d = this._window.findChildByName("group_description_item_list");
    if (childByName3 != null) {
      childByName3.caption = selectedGroup.description;
      childByName3.height = childByName3.textHeight + 5;
      if (o != null && d != null) {
        o.visible = childByName3.height > d.height;
      }
    }
    let c = this._window.findChildByName("invite_friends_link_region");
    c.visible = selectedGroup.isGuild && (selectedGroup.isOwner || selectedGroup.isAdmin);
    this._window.findChildByName("show_forum_link_region").y = c.visible ? 155 : 137;
    let hasBoard = this._selectedGroup.hasBoard;
    let l = this._window.findChildByName("show_forum_link_region");
    let b = this._window.findChildByName("show_forum_link");
    if (l != null) {
      l.visible = hasBoard;
      if (hasBoard) {
        this.setProc("show_forum_link_region", this.onForumLink);
      }
    }
    if (b != null) {
      b.visible = hasBoard;
    }
    this._manager.windowManager.registerLocalizationParameter("group.created", "date", `${selectedGroup.creationDate}`);
    this._manager.windowManager.registerLocalizationParameter("group.created", "owner", `${selectedGroup.ownerName}`);
    let _ = this._window.findChildByName("created_txt");
    if (_ != null) {
      _.caption = this._manager.localization.getLocalization("group.created");
    }
    this._manager.windowManager.registerLocalizationParameter(
      "group.membercount",
      "totalMembers",
      `${selectedGroup.totalMembers}`,
    );
    let u = this._window.findChildByName("members_txt");
    if (u != null) {
      u.caption = this._manager.localization.getLocalization("group.membercount");
    }
    let p = this._window.findChildByName("group_room_link_region");
    if (p != null) {
      p.visible = selectedGroup.roomId > -1;
    }
    this._manager.windowManager.registerLocalizationParameter("group.linktobase", "room_name", selectedGroup.roomName);
    let m = this._window.findChildByName("group_room_link");
    if (m != null) {
      m.caption = this._manager.localization.getLocalization("group.linktobase");
    }
    let widget = this._window.findChildByName("group_logo")?.widget;
    if (widget != null) {
      widget.badgeId = this._selectedGroup.badgeCode;
      widget.groupId = this._selectedGroup.groupId;
    }
    let w = this._window.findChildByName("join_button");
    if (w != null) {
      w.visible = selectedGroup.joiningAllowed;
      w.enable();
    }
    let I = this._window.findChildByName("request_membership_button");
    if (I != null) {
      I.visible = selectedGroup.requestMembershipAllowed;
    }
    let C = this._window.findChildByName("leave_button");
    if (C != null) {
      C.visible = selectedGroup.leaveAllowed;
    }
    let W = this._window.findChildByName("membership_pending_txt");
    if (W != null) {
      W.visible = selectedGroup.status === HabboGroupDetailsData.STATUS_PENDING;
    }
    let T = !this._selectedGroup.isGuild && selectedGroup.status === HabboGroupDetailsData.STATUS_MEMBER;
    let k = this._window.findChildByName("youaremember_txt");
    if (k != null) {
      k.visible = T;
    }
    let S = this._window.findChildByName("youaremember_icon");
    if (S != null) {
      S.visible = T;
    }
    let V = this._window.findChildByName("pending_members_region");
    if (
      V != null &&
      ((V.visible = this._selectedGroup.pendingMemberCount > 0), this._selectedGroup.pendingMemberCount > 0)
    ) {
      this._manager.windowManager.registerLocalizationParameter(
        "group.pendingmembercount",
        "amount",
        `${selectedGroup.pendingMemberCount}`,
      );
      let childByName = this._window.findChildByName("pending_members_txt");
      if (childByName != null) {
        childByName.caption = this._manager.localization.getLocalization("group.pendingmembercount");
      }
    }
    let z = V?.y ?? 0;
    let visible = V?.visible ?? false;
    let Y = this._window.findChildByName("manage_guild_region");
    if (Y != null) {
      Y.visible = this._selectedGroup.isOwner && this._selectedGroup.isGuild;
      Y.y = visible ? z + 16 : z;
    }
    let te = this._window.findChildByName("delete_guild_region");
    if (te != null) {
      let Ye =
        this._selectedGroup.isGuild &&
        this._manager.groupDeletionEnabled &&
        (this._selectedGroup.isOwner ||
          (this._manager.sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false));
      te.visible = Ye;
      te.y = (Y?.visible ?? false) ? Y.y + 16 : z;
    }
    let J = this._window.findChildByName("you_are_owner_region");
    if (J != null) {
      J.visible = this._selectedGroup.isGuild && this._selectedGroup.isOwner;
    }
    let ce = this._window.findChildByName("you_are_admin_region");
    if (ce != null) {
      ce.visible = this._selectedGroup.isGuild && this._selectedGroup.isAdmin && !this._selectedGroup.isOwner;
    }
    let Ue = this._window.findChildByName("you_are_member_region");
    if (Ue != null) {
      Ue.visible =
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
  prepareWindow(e) {
    if (this._window == null) {
      if (this._r8a10cc4caabde2) {
        this.attachWindow = new GroupDetailsView(this._manager, e);
        this._window = this.attachWindow.window;
        this.setProc("owner_profile_region", this._rc699f64f14b5de);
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
  _r5a24c3b71c4b7f(e) {
    if (this._window != null && e.getChildIndex(this._window) === -1) {
      e.addChild(this._window);
    }
  }
  getGroupTypeRegion(e) {
    return this._window?.findChildByName(`grouptype_region_${e}`) ?? null;
  }
  setProc(e, callback) {
    let childByName = this._window?.findChildByName(e);
    if (childByName != null) {
      childByName.mouseThreshold = 0;
      childByName.procedure = callback;
    }
  }
  onLeave = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._selectedGroup == null || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "leaveGroup");
      this._manager.handleUserKick(this._manager.avatarId, this._selectedGroup.groupId);
    }
  }, "onLeave");
  onJoin = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._selectedGroup == null || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "joinGroup");
      if (this.attachWindow) {
        this.attachWindow._r0ec5396ab851ab(true);
      } else {
        this._window?.findChildByName("join_button")?.disable();
      }
      this._manager.send(new JoinHabboGroupMessageComposer(this._selectedGroup.groupId));
      this._manager.send(new EventLogMessageComposer("Groups", `${this._selectedGroup.groupId}`, "join"));
    }
  }, "onJoin");
  onRoomLink = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._selectedGroup == null || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "groupBaseRoom");
      this._manager.navigator?.goToPrivateRoom(this._selectedGroup.roomId);
      this._manager.send(new EventLogMessageComposer("Groups", `${this._selectedGroup.groupId}`, "base"));
    }
  }, "onRoomLink");
  onForumLink = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._selectedGroup != null) {
      this._manager?.openGroupForum(this._selectedGroup.groupId);
    }
  }, "onForumLink");
  onManageGuild = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._selectedGroup == null || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "groupManage");
      this._manager.send(new GetGuildEditInfoMessageComposer(this._selectedGroup.groupId));
    }
  }, "onManageGuild");
  onDeleteGuild = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._manager == null)) {
      this._manager.windowManager.confirm(
        "${group.deleteconfirm.title}",
        "${group.deleteconfirm.desc}",
        0,
        this.onDeleteGuildConfirmation,
      );
    }
  }, "onDeleteGuild");
  onDeleteGuildConfirmation = __name((e, t) => {
    e.dispose();
    if (t.type === WindowEvent.WINDOW_EVENT_OK && this._selectedGroup != null) {
      this._manager?.trackGoogle("groupDetails", "groupDelete");
      this._manager?.send(new DeactivateGuildMessageComposer(this._selectedGroup.groupId));
    }
  }, "onDeleteGuildConfirmation");
  onMembers = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._selectedGroup == null || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "groupMembers");
      this._manager.guildMembersWindowCtrl?.onMembersClick(
        this._selectedGroup.groupId,
        GetGuildMembersMessageComposer.LEVEL_ALL,
      );
    }
  }, "onMembers");
  onPendingMembers = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._selectedGroup == null || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "groupPendingMembers");
      this._manager.guildMembersWindowCtrl?.onMembersClick(
        this._selectedGroup.groupId,
        GetGuildMembersMessageComposer.LEVEL_PENDING,
      );
    }
  }, "onPendingMembers");
  onShowGroups = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._selectedGroup) {
      this._manager?._rffaf8018ec8d7c?._rcaf31cac9864bf(this._selectedGroup.groupId, this._selectedGroup.groupName);
    }
  }, "onShowGroups");
  _rc699f64f14b5de = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._selectedGroup) {
      this._manager?.send(new GetExtendedProfileByNameMessageComposer(this._selectedGroup.ownerName));
    }
  }, "_rc699f64f14b5de");
  onJoinFailed() {
    this.attachWindow?._r0ec5396ab851ab(false);
  }
  onBuyFurni = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "groupFurni");
      this._manager.openCatalog(CatalogPageName.CATALOG_PAGE_GROUP_FURNITURE);
    }
  }, "onBuyFurni");
  onExternalLink = __name((e, t) => {
    e.dispose();
  }, "onExternalLink");
};
