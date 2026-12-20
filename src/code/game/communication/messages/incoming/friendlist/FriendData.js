var FriendData = class {
  static {
    __name(this, "FriendData");
  }
  id;
  name;
  gender;
  online;
  followingAllowed;
  figure;
  categoryId;
  motto;
  lastAccess = "";
  realName;
  facebookId;
  persistedMessageUser;
  vipMember;
  pocketHabboUser;
  relationshipStatus;
  constructor(wrapper) {
    this.id = wrapper.readInteger();
    this.name = wrapper.readString();
    this.gender = wrapper.readInteger();
    this.online = wrapper.readBoolean();
    this.followingAllowed = wrapper.readBoolean();
    this.figure = wrapper.readString();
    this.categoryId = wrapper.readInteger();
    this.motto = wrapper.readString();
    this.realName = wrapper.readString();
    this.facebookId = wrapper.readString();
    this.persistedMessageUser = wrapper.readBoolean();
    this.vipMember = wrapper.readBoolean();
    this.pocketHabboUser = wrapper.readBoolean();
    this.relationshipStatus = wrapper.readShort();
  }
};
