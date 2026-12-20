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
  remove(userId) {
    GuildMemberData.removeFromArray(userId, this.entries);
    this._entriesByUserId.delete(userId);
  }
  _rde1a57a0731286(invitationId) {
    let member = this.entries.find((entry) => entry.invited && entry._reaf86645649809 === invitationId);
    return member == null
      ? false
      : (this.remove(member.userId), (this._totalEntries = Math.max(0, this._totalEntries - 1)), true);
  }
  getUser(userId) {
    return this._entriesByUserId.get(userId) ?? null;
  }
  static removeFromArray(userId, entries) {
    for (let i = 0; i < entries.length;)
      if (entries[i].userId === userId) {
        entries.splice(i, 1);
      } else {
        i++;
      }
  }
};
