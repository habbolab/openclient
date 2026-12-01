var GuildMemberData = class GuildMemberData {
  static {
    __name(this, "GuildMemberData");
  }
  groupId;
  groupName;
  baseRoomId;
  badgeCode;
  totalEntries;
  entries = [];
  allowedToManage;
  pageSize;
  pageIndex;
  searchType;
  userNameFilter;
  _entriesByUserId = new Map();
  constructor(e) {
    this.groupId = e.readInteger();
    this.groupName = e.readString();
    this.baseRoomId = e.readInteger();
    this.badgeCode = e.readString();
    this.totalEntries = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new MemberData(e);
      this.entries.push(a);
      this._entriesByUserId.set(a.userId, a);
    }
    this.allowedToManage = e.readBoolean();
    this.pageSize = e.readInteger();
    this.pageIndex = e.readInteger();
    this.searchType = e.readInteger();
    this.userNameFilter = e.readString();
  }
  get totalPages() {
    return Math.max(1, Math.ceil(this.totalEntries / this.pageSize));
  }
  update(e) {
    this._entriesByUserId.set(e.userId, e);
    for (let t = 0; t < this.entries.length; t++)
      if (this.entries[t].userId === e.userId) {
        this.entries[t] = e;
        return;
      }
    this.entries.push(e);
  }
  remove(e) {
    GuildMemberData.removeFromArray(e, this.entries);
    this._entriesByUserId.delete(e);
  }
  getUser(e) {
    return this._entriesByUserId.get(e) ?? null;
  }
  static removeFromArray(e, t) {
    for (let r = 0; r < t.length;)
      if (t[r].userId === e) {
        t.splice(r, 1);
      } else {
        r++;
      }
  }
};
