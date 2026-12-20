var GuildMemberData = class GuildMemberData {
  static {
    __name(this, "GuildMemberData");
  }
  groupId;
  groupName;
  baseRoomId;
  badgeCode;
  _totalEntries;
  entries = [];
  allowedToManage;
  pageSize;
  pageIndex;
  searchType;
  userNameFilter;
  _entriesByUserId = new Map();
  constructor(wrapper) {
    this.groupId = wrapper.readInteger();
    this.groupName = wrapper.readString();
    this.baseRoomId = wrapper.readInteger();
    this.badgeCode = wrapper.readString();
    this._totalEntries = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let memberData = new MemberData(wrapper);
      this.entries.push(memberData);
      this._entriesByUserId.set(memberData.userId, memberData);
    }
    this.allowedToManage = wrapper.readBoolean();
    this.pageSize = wrapper.readInteger();
    this.pageIndex = wrapper.readInteger();
    this.searchType = wrapper.readInteger();
    this.userNameFilter = wrapper.readString();
  }
  get totalEntries() {
    return this._totalEntries;
  }
  get totalPages() {
    return Math.max(1, Math.ceil(this.totalEntries / this.pageSize));
  }
  update(memberData) {
    this._entriesByUserId.set(memberData.userId, memberData);
    for (let i = 0; i < this.entries.length; i++)
      if (this.entries[i].userId === memberData.userId) {
        this.entries[i] = memberData;
        return;
      }
    this.entries.push(memberData);
  }
  remove(e) {
    GuildMemberData.removeFromArray(e, this.entries);
    this._entriesByUserId.delete(e);
  }
  _rde1a57a0731286(e) {
    let t = this.entries.find((r) => r.invited && r._reaf86645649809 === e);
    return t == null
      ? false
      : (this.remove(t.userId), (this._totalEntries = Math.max(0, this._totalEntries - 1)), true);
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
