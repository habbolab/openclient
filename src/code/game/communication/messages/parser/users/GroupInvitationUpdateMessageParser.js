var GroupInvitationUpdateMessageParser = class {
  static {
    __name(this, "GroupInvitationUpdateMessageParser");
  }
  changeType = 0;
  _reaf86645649809 = 0;
  groupId = 0;
  _r95e301e53ba056 = 0;
  _rdeb9381208b880 = 0;
  _rb2032b854dff7d = 0;
  _r1a3bb10bc46251 = "";
  group = null;
  flush() {
    this.group = null;
    this._r95e301e53ba056 = 0;
    this._rdeb9381208b880 = 0;
    this._rb2032b854dff7d = 0;
    this._r1a3bb10bc46251 = "";
    return true;
  }
  parse(wrapper) {
    this.changeType = wrapper.readInteger();
    this._reaf86645649809 = wrapper.readInteger();
    this.groupId = wrapper.readInteger();
    this._r95e301e53ba056 = wrapper.readInteger();
    if (this.changeType === 0) {
      this._rdeb9381208b880 = wrapper.readInteger();
      this.group = new HabboGroupSummaryData(wrapper);
      this._rb2032b854dff7d = wrapper.readInteger();
      this._r1a3bb10bc46251 = wrapper.readString();
    }
    return true;
  }
};
