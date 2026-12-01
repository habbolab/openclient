var MemberData = class MemberData {
  static {
    __name(this, "MemberData");
  }
  static TYPE_OWNER = 0;
  static TYPE_ADMIN = 1;
  static TYPE_MEMBER = 2;
  static TYPE_PENDING = 3;
  static TYPE_BLOCKED = 4;
  _type;
  userId;
  userName;
  figure;
  memberSince;
  constructor(e) {
    this._type = e.readInteger();
    this.userId = e.readInteger();
    this.userName = e.readString();
    this.figure = e.readString();
    this.memberSince = e.readString();
  }
  get admin() {
    return this._type === MemberData.TYPE_ADMIN;
  }
  get owner() {
    return this._type === MemberData.TYPE_OWNER;
  }
  get member() {
    return this._type !== MemberData.TYPE_PENDING;
  }
  get blocked() {
    return this._type === MemberData.TYPE_BLOCKED;
  }
};
