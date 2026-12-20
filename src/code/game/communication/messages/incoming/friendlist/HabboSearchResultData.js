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
  constructor(wrapper) {
    this.avatarId = wrapper.readInteger();
    this.avatarName = wrapper.readString();
    this.avatarMotto = wrapper.readString();
    this.isAvatarOnline = wrapper.readBoolean();
    this.canFollow = wrapper.readBoolean();
    wrapper.readString();
    this.avatarGender = wrapper.readInteger();
    this.avatarFigure = wrapper.readString();
    this.realName = wrapper.readString();
  }
};
