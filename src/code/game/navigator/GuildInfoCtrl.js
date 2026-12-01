var GuildInfoCtrl = class GuildInfoCtrl {
  constructor(e) {
    this._navigator = e;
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
  refresh(e, t, r = false) {
    if (this._navigator == null) return;
    let a = e.findChildByName(GuildInfoCtrl.GUILD_INFO_NAME);
    if (a == null) {
      a = this._navigator.getXmlWindow("guild_info");
      if (a == null) return;
      a.name = GuildInfoCtrl.GUILD_INFO_NAME;
      e.addChild(a);
      a.addEventListener(WindowMouseEvent.CLICK, this.onGuildInfo);
    }
    if (t == null || t.habboGroupId < 1) {
      a.visible = false;
      return;
    }
    a.visible = true;
    this._navigator.registerParameter("navigator.guildbase", "groupName", t.groupName);
    let s = a.findChildByName("guild_base_txt");
    if (s != null) {
      s.caption = this._navigator.getText("navigator.guildbase");
    }
    let d = e.findChildByName("guild_badge")?.widget;
    if (d != null) {
      d.badgeId = t.groupBadgeCode;
      d.groupId = t.habboGroupId;
    }
    this._groupId = t.habboGroupId;
  }
  onGuildInfo = __name(() => {
    if (this._groupId > 0) {
      this._navigator?.send(new GetHabboGroupDetailsMessageComposer(this._groupId, true));
    }
  }, "onGuildInfo");
};
