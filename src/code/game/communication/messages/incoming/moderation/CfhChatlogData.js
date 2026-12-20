var CfhChatlogData = class {
  static {
    __name(this, "CfhChatlogData");
  }
  callId;
  callerUserId;
  reportedUserId;
  chatRecordId;
  chatRecord;
  constructor(wrapper) {
    this.callId = wrapper.readInteger();
    this.callerUserId = wrapper.readInteger();
    this.reportedUserId = wrapper.readInteger();
    this.chatRecordId = wrapper.readInteger();
    this.chatRecord = new ChatRecordData(wrapper);
  }
};
