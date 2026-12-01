var GroupRoomInfoCtrl = class GroupRoomInfoCtrl {
  static {
    __name(this, "GroupRoomInfoCtrl");
  }
  static TOOLBAR_EXTENSION_ID = "room_group_info";
  _manager;
  _window = null;
  _expanded = true;
  _group = null;
  _expectedGroupId = 0;
  constructor(e) {
    this._manager = e;
  }
  dispose() {
    if (this.toolbarAttachAllowed()) {
      this._manager.toolbar.extensionView.detachExtension(GroupRoomInfoCtrl.TOOLBAR_EXTENSION_ID);
    }
    this._manager = null;
    this._window?.dispose();
    this._window = null;
  }
  get disposed() {
    return this._manager == null;
  }
  onRoomInfo(e) {
    if (this._manager?.groupRoomInfoEnabled) {
      if (e.habboGroupId > 0) {
        this._expectedGroupId = e.habboGroupId;
        this._manager.send(new GetHabboGroupDetailsMessageComposer(e.habboGroupId, false));
      } else {
        this._expectedGroupId = 0;
        this.close();
      }
    }
  }
  onGroupDeactivated(e) {
    if (e === this._group?.groupId || e === this._expectedGroupId) {
      this.expectedGroupId = 0;
      this.close();
    }
  }
  onGroupDetails(e) {
    if (this._manager?.groupRoomInfoEnabled && e.groupId === this._expectedGroupId) {
      this._expanded = true;
      this._group = e;
      this.refresh();
    }
  }
  isDisplayingGroup(e) {
    return this._window != null && this._group != null && e === this._group.groupId;
  }
  close() {
    if (this._window != null) {
      if (this.toolbarAttachAllowed()) {
        this._manager.toolbar.extensionView.detachExtension(GroupRoomInfoCtrl.TOOLBAR_EXTENSION_ID);
      }
      this._window.visible = false;
      this._expectedGroupId = 0;
      this._group = null;
    }
  }
  set expectedGroupId(e) {
    this._expectedGroupId = e;
  }
  refresh() {
    if (this._group == null || !this._group.isGuild || (this.prepareWindow(), this._window == null)) return;
    this._window.findChildByName("bg_expanded").visible = this._expanded;
    this._window.findChildByName("bg_contracted").visible = !this._expanded;
    this._window.findChildByName("group_name_txt").visible = this._expanded;
    let e = this._window.findChildByName("join_button");
    if (e != null) {
      e.visible = this._expanded && this._group.joiningAllowed;
      e.enable();
    }
    let t = this._window.findChildByName("request_membership_button");
    if (t != null) {
      t.visible = this._expanded && this._group.requestMembershipAllowed;
    }
    let r = this._window.findChildByName("manage_button");
    if (r != null) {
      r.visible = this._expanded && this._group.isOwner;
    }
    this._window.findChildByName("group_logo").visible = this._expanded;
    this._window.findChildByName("group_name_txt").caption = this._group.groupName;
    this._window.findChildByName("info_region").visible = this._expanded;
    let a = this._window.findChildByName("group_logo")?.widget;
    if (a != null) {
      a.badgeId = this._group.badgeCode;
      a.groupId = this._group.groupId;
    }
    this._window.x = 0;
    this._window.y = 0;
    this._window.height = this._expanded
      ? this._window.findChildByName("bg_expanded").height
      : this._window.findChildByName("bg_contracted").height;
    this._window.visible = true;
    if (this.toolbarAttachAllowed()) {
      this._manager.toolbar.extensionView.attachExtension(GroupRoomInfoCtrl.TOOLBAR_EXTENSION_ID, this._window, -1, [
        "next_quest_timer",
        "quest_tracker",
        "event_info_window",
      ]);
    }
  }
  prepareWindow() {
    if (this._window == null) {
      this._window = this._manager?.getXmlWindow("group_room_info");
      if (this._window != null) {
        this._window.findChildByName("join_button").procedure = this.onJoin;
        this._window.findChildByName("request_membership_button").procedure = this.onJoin;
        this._window.findChildByName("manage_button").procedure = this.onManage;
        this._window.findChildByName("title_region").procedure = this.onTitleClick;
        this._window.findChildByName("info_region").procedure = this.onInfoClick;
      }
    }
  }
  onTitleClick = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._expanded = !this._expanded;
      this.refresh();
      this.dispatchGroupRoomInfoClick();
    }
  }, "onTitleClick");
  onInfoClick = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._group != null && this._manager != null) {
      this._manager.trackGoogle("groupRoomInfo", "groupInfo");
      this._manager.send(new GetHabboGroupDetailsMessageComposer(this._group.groupId, true));
      this.dispatchGroupRoomInfoClick();
    }
  }, "onInfoClick");
  onManage = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._group != null && this._manager != null) {
      this._manager.trackGoogle("groupRoomInfo", "manageGroup");
      this._manager.send(new GetGuildEditInfoMessageComposer(this._group.groupId));
      this.dispatchGroupRoomInfoClick();
    }
  }, "onManage");
  onJoin = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._group != null && this._manager != null) {
      this._manager.trackGoogle("groupRoomInfo", "joinGroup");
      this._window?.findChildByName("join_button")?.disable();
      this._manager.send(new JoinHabboGroupMessageComposer(this._group.groupId));
      this._manager.send(new EventLogMessageComposer("Groups", `${this._group.groupId}`, "join"));
      this.dispatchGroupRoomInfoClick();
    }
  }, "onJoin");
  toolbarAttachAllowed() {
    return (
      this._manager?.toolbar != null &&
      this._manager.toolbar.extensionView != null &&
      this._manager.toolbarAttachEnabled
    );
  }
  dispatchGroupRoomInfoClick() {
    this._manager?.toolbar?.events?.dispatchEvent?.(new HabboToolbarEvent(HabboToolbarEvent.GROUP_ROOM_INFO_CLICK));
  }
};
