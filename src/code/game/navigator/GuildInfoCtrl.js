var GuildInfoCtrl = class GuildInfoCtrl {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "GuildInfoCtrl");
  }
  static GUILD_INFO_NAME = "guild_info";
  _groupId = 0;
  dispose() {
    this._navigator = null;
  }
  get disposed() {
    return this._navigator == null;
  }
  refresh(e, guestRoomData, r = false) {
    if (this._navigator == null) return;
    let a = e.findChildByName(GuildInfoCtrl.GUILD_INFO_NAME);
    if (a == null) {
      a = this._navigator.getXmlWindow("guild_info");
      if (a == null) return;
      a.name = GuildInfoCtrl.GUILD_INFO_NAME;
      e.addChild(a);
      a.addEventListener(WindowMouseEvent.CLICK, this.onGuildInfo);
    }
    if (guestRoomData == null || guestRoomData.habboGroupId < 1) {
      a.visible = false;
      return;
    }
    a.visible = true;
    this._navigator.registerParameter("navigator.guildbase", "groupName", guestRoomData.groupName);
    let childByName = a.findChildByName("guild_base_txt");
    if (childByName != null) {
      childByName.caption = this._navigator.getText("navigator.guildbase");
    }
    let widget = e.findChildByName("guild_badge")?.widget;
    if (widget != null) {
      widget.badgeId = guestRoomData.groupBadgeCode;
      widget.groupId = guestRoomData.habboGroupId;
    }
    this._groupId = guestRoomData.habboGroupId;
  }
  onGuildInfo = __name(() => {
    if (this._groupId > 0) {
      this._navigator?.send(new GetHabboGroupDetailsMessageComposer(this._groupId, true));
    }
  }, "onGuildInfo");
};
