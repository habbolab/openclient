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
  refresh(parentWindow, guestRoomData, unused = false) {
    if (this._navigator == null) return;
    let guildInfoWindow = parentWindow.findChildByName(GuildInfoCtrl.GUILD_INFO_NAME);
    if (guildInfoWindow == null) {
      guildInfoWindow = this._navigator.getXmlWindow("guild_info");
      if (guildInfoWindow == null) return;
      guildInfoWindow.name = GuildInfoCtrl.GUILD_INFO_NAME;
      parentWindow.addChild(guildInfoWindow);
      guildInfoWindow.addEventListener(WindowMouseEvent.CLICK, this.onGuildInfo);
    }
    if (guestRoomData == null || guestRoomData.habboGroupId < 1) {
      guildInfoWindow.visible = false;
      return;
    }
    guildInfoWindow.visible = true;
    this._navigator.registerParameter("navigator.guildbase", "groupName", guestRoomData.groupName);
    let guildBaseText = guildInfoWindow.findChildByName("guild_base_txt");
    if (guildBaseText != null) {
      guildBaseText.caption = this._navigator.getText("navigator.guildbase");
    }
    let widget = parentWindow.findChildByName("guild_badge")?.widget;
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
