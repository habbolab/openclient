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
  constructor(e) {
    this.id = e.readInteger();
    this.name = e.readString();
    this.gender = e.readInteger();
    this.online = e.readBoolean();
    this.followingAllowed = e.readBoolean();
    this.figure = e.readString();
    this.categoryId = e.readInteger();
    this.motto = e.readString();
    this.realName = e.readString();
    this.facebookId = e.readString();
    this.persistedMessageUser = e.readBoolean();
    this.vipMember = e.readBoolean();
    this.pocketHabboUser = e.readBoolean();
    this.relationshipStatus = e.readShort();
  }
};
