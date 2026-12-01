var CfhChatlogData = class {
  static {
    __name(this, "CfhChatlogData");
  }
  callId;
  callerUserId;
  reportedUserId;
  chatRecordId;
  chatRecord;
  constructor(e) {
    this.callId = e.readInteger();
    this.callerUserId = e.readInteger();
    this.reportedUserId = e.readInteger();
    this.chatRecordId = e.readInteger();
    this.chatRecord = new ChatRecordData(e);
  }
};
