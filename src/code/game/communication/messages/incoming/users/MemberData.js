var MemberData = class MemberData {
  static {
    __name(this, "MemberData");
  }
  static TYPE_OWNER = 0;
  static TYPE_ADMIN = 1;
  static TYPE_MEMBER = 2;
  static TYPE_PENDING = 3;
  static TYPE_BLOCKED = 4;
  // patch 080-protocol-140-compat
  static TYPE_INVITED = 5;
  // end patch 080-protocol-140-compat
  _type;
  userId;
  userName;
  figure;
  memberSince;
  // patch 080-protocol-140-compat
  invitationId = 0;
  // end patch 080-protocol-140-compat
  constructor(e) {
    this._type = e.readInteger();
    this.userId = e.readInteger();
    this.userName = e.readString();
    this.figure = e.readString();
    this.memberSince = e.readString();
    // patch 080-protocol-140-compat
    if (this._type === MemberData.TYPE_INVITED && e.bytesAvailable >= 4) {
      this.invitationId = e.readInteger();
    }
    // end patch 080-protocol-140-compat
  }
  get admin() {
    return this._type === MemberData.TYPE_ADMIN;
  }
  get owner() {
    return this._type === MemberData.TYPE_OWNER;
  }
  get member() {
    // patch 080-protocol-140-compat
    return this.owner || this.admin || this._type === MemberData.TYPE_MEMBER;
    // end patch 080-protocol-140-compat
  }
  // patch 080-protocol-140-compat
  get invited() {
    return this._type === MemberData.TYPE_INVITED;
  }
  // end patch 080-protocol-140-compat
  get blocked() {
    return this._type === MemberData.TYPE_BLOCKED;
  }
};
