var MemberData = class MemberData {
  static {
    __name(this, "MemberData");
  }
  static TYPE_OWNER = 0;
  static TYPE_ADMIN = 1;
  static TYPE_MEMBER = 2;
  static TYPE_PENDING = 3;
  static TYPE_BLOCKED = 4;
  static _rf4f989e805306b = 5;
  _reaf86645649809;
  _type;
  userId;
  userName;
  figure;
  memberSince;
  constructor(wrapper) {
    this._type = wrapper.readInteger();
    this.userId = wrapper.readInteger();
    this.userName = wrapper.readString();
    this.figure = wrapper.readString();
    this.memberSince = wrapper.readString();
    this._reaf86645649809 = this.invited ? wrapper.readInteger() : 0;
  }
  get admin() {
    return this._type === MemberData.TYPE_ADMIN;
  }
  get owner() {
    return this._type === MemberData.TYPE_OWNER;
  }
  get member() {
    return this.owner || this.admin || this._type === MemberData.TYPE_MEMBER;
  }
  get invited() {
    return this._type === MemberData._rf4f989e805306b;
  }
  get blocked() {
    return this._type === MemberData.TYPE_BLOCKED;
  }
};
