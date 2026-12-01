var HabboSearchResultData = class {
  static {
    __name(this, "HabboSearchResultData");
  }
  avatarId;
  avatarName;
  avatarMotto;
  isAvatarOnline;
  canFollow;
  avatarGender;
  avatarFigure;
  lastOnlineData = "";
  realName;
  constructor(e) {
    this.avatarId = e.readInteger();
    this.avatarName = e.readString();
    this.avatarMotto = e.readString();
    this.isAvatarOnline = e.readBoolean();
    this.canFollow = e.readBoolean();
    e.readString();
    this.avatarGender = e.readInteger();
    this.avatarFigure = e.readString();
    this.realName = e.readString();
  }
};
