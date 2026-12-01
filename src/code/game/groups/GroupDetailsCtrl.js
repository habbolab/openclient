var GroupDetailsCtrl = class {
  static {
    __name(this, "GroupDetailsCtrl");
  }
  _manager;
  _window = null;
  _selectedGroup = null;
  constructor(e, t) {
    this._manager = e;
  }
  dispose() {
    this._manager = null;
    this._selectedGroup = null;
    this._window?.dispose();
    this._window = null;
  }
  get disposed() {
    return this._manager == null;
  }
  onGroupDetails(e, t) {
    this._selectedGroup = t;
    this.prepareWindow(e);
    this.attachWindow(e);
    if (this._window == null || this._manager == null) return;
    let r = this._window.findChildByName("group_decorate_icon_region");
    let a = this._window.findChildByName("group_name");
    if (a != null) {
      a.caption = t.groupName;
      if (r != null) {
        a.x = t.membersCanDecorate ? r.x + r.width : r.x;
      }
    }
    if (r != null) {
      r.visible = t.membersCanDecorate;
    }
    let s = this._window.findChildByName("group_description");
    let o = this._window.findChildByName("group_description_scrollbar");
    let d = this._window.findChildByName("group_description_item_list");
    if (s != null) {
      s.caption = t.description;
      s.height = s.textHeight + 5;
      if (o != null && d != null) {
        o.visible = s.height > d.height;
      }
    }
    let c = this._selectedGroup.hasBoard;
    let f = this._window.findChildByName("show_forum_link_region");
    let l = this._window.findChildByName("show_forum_link");
    if (f != null) {
      f.visible = c;
      if (c) {
        this.setProc("show_forum_link_region", this.onForumLink);
      }
    }
    if (l != null) {
      l.visible = c;
    }
    this._manager.windowManager.registerLocalizationParameter("group.created", "date", `${t.creationDate}`);
    this._manager.windowManager.registerLocalizationParameter("group.created", "owner", `${t.ownerName}`);
    let b = this._window.findChildByName("created_txt");
    if (b != null) {
      b.caption = this._manager.localization.getLocalization("group.created");
    }
    this._manager.windowManager.registerLocalizationParameter("group.membercount", "totalMembers", `${t.totalMembers}`);
    let _ = this._window.findChildByName("members_txt");
    if (_ != null) {
      _.caption = this._manager.localization.getLocalization("group.membercount");
    }
    let u = this._window.findChildByName("group_room_link_region");
    if (u != null) {
      u.visible = t.roomId > -1;
    }
    this._manager.windowManager.registerLocalizationParameter("group.linktobase", "room_name", t.roomName);
    let p = this._window.findChildByName("group_room_link");
    if (p != null) {
      p.caption = this._manager.localization.getLocalization("group.linktobase");
    }
    let m = this._window.findChildByName("group_logo")?.widget;
    if (m != null) {
      m.badgeId = this._selectedGroup.badgeCode;
      m.groupId = this._selectedGroup.groupId;
    }
    let v = this._window.findChildByName("join_button");
    if (v != null) {
      v.visible = t.joiningAllowed;
      v.enable();
    }
    let w = this._window.findChildByName("request_membership_button");
    if (w != null) {
      w.visible = t.requestMembershipAllowed;
    }
    let I = this._window.findChildByName("leave_button");
    if (I != null) {
      I.visible = t.leaveAllowed;
    }
    let C = this._window.findChildByName("membership_pending_txt");
    if (C != null) {
      C.visible = t.status === HabboGroupDetailsData.STATUS_PENDING;
    }
    let E = !this._selectedGroup.isGuild && t.status === HabboGroupDetailsData.STATUS_MEMBER;
    let R = this._window.findChildByName("youaremember_txt");
    if (R != null) {
      R.visible = E;
    }
    let k = this._window.findChildByName("youaremember_icon");
    if (k != null) {
      k.visible = E;
    }
    let S = this._window.findChildByName("pending_members_region");
    if (
      S != null &&
      ((S.visible = this._selectedGroup.pendingMemberCount > 0), this._selectedGroup.pendingMemberCount > 0)
    ) {
      this._manager.windowManager.registerLocalizationParameter(
        "group.pendingmembercount",
        "amount",
        `${t.pendingMemberCount}`,
      );
      let le = this._window.findChildByName("pending_members_txt");
      if (le != null) {
        le.caption = this._manager.localization.getLocalization("group.pendingmembercount");
      }
    }
    let G = S?.y ?? 0;
    let z = S?.visible ?? false;
    let Y = this._window.findChildByName("manage_guild_region");
    if (Y != null) {
      Y.visible = this._selectedGroup.isOwner && this._selectedGroup.isGuild;
      Y.y = z ? G + 16 : G;
    }
    let X = this._window.findChildByName("delete_guild_region");
    if (X != null) {
      let le =
        this._selectedGroup.isGuild &&
        this._manager.groupDeletionEnabled &&
        (this._selectedGroup.isOwner ||
          (this._manager.sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false));
      X.visible = le;
      X.y = (Y?.visible ?? false) ? Y.y + 16 : G;
    }
    let ee = this._window.findChildByName("you_are_owner_region");
    if (ee != null) {
      ee.visible = this._selectedGroup.isGuild && this._selectedGroup.isOwner;
    }
    let te = this._window.findChildByName("you_are_admin_region");
    if (te != null) {
      te.visible = this._selectedGroup.isGuild && this._selectedGroup.isAdmin && !this._selectedGroup.isOwner;
    }
    let oe = this._window.findChildByName("you_are_member_region");
    if (oe != null) {
      oe.visible =
        this._selectedGroup.isGuild &&
        this._selectedGroup.status === HabboGroupDetailsData.STATUS_MEMBER &&
        !(this._selectedGroup.isAdmin || this._selectedGroup.isOwner);
    }
    this.getGroupTypeRegion(0).visible = false;
    this.getGroupTypeRegion(1).visible = false;
    this.getGroupTypeRegion(2).visible = false;
    let He = this.getGroupTypeRegion(t.type);
    if (He != null) {
      He.visible = true;
    }
  }
  prepareWindow(e) {
    if (this._window == null) {
      this._window = this._manager?.getXmlWindow("group");
      if (this._window != null) {
        this.setProc("group_room_link_region", this.onRoomLink);
        this.setProc("manage_guild_region", this.onManageGuild);
        this.setProc("delete_guild_region", this.onDeleteGuild);
        this.setProc("members_region", this.onMembers);
        this.setProc("pending_members_region", this.onPendingMembers);
        this.setProc("show_groups_link_region", this.onShowGroups);
        this.setProc("buy_furni_link_region", this.onBuyFurni);
        this._window.findChildByName("leave_button").procedure = this.onLeave;
        this._window.findChildByName("join_button").procedure = this.onJoin;
        this._window.findChildByName("request_membership_button").procedure = this.onJoin;
      }
    }
  }
  attachWindow(e) {
    if (this._window != null && e.getChildIndex(this._window) === -1) {
      e.addChild(this._window);
    }
  }
  getGroupTypeRegion(e) {
    return this._window?.findChildByName(`grouptype_region_${e}`) ?? null;
  }
  setProc(e, t) {
    let r = this._window?.findChildByName(e);
    if (r != null) {
      r.mouseThreshold = 0;
      r.procedure = t;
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
      this._window?.findChildByName("join_button")?.disable();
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
  onShowGroups = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._manager == null)) {
      this._manager.trackGoogle("groupDetails", "hottestGroups");
      this._manager.navigator?.performGuildBaseSearch();
    }
  }, "onShowGroups");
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
