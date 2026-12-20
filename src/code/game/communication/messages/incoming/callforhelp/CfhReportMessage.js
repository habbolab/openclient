var CfhReportMessage = class {
  static {
    __name(this, "CfhReportMessage");
  }
  static APPEAL_STATUS_NO_ACTION = 3;
  static APPEAL_STATUS_ACTION = 2;
  static APPEAL_STATUS_NONE = 0;
  static STATUS_PENDING = 1;
  id;
  creationTime;
  userMessage;
  userCategory;
  reportedAccountName;
  closeTime;
  sanctioned;
  sanctionGivenByAutoModeration;
  appealStatus;
  appealCreationTime;
  appealResolutionTime;
  constructor(wrapper) {
    this.id = Number(wrapper.readLong());
    this.creationTime = Number(wrapper.readLong());
    this.userMessage = wrapper.readString();
    this.userCategory = wrapper.readInteger();
    this.reportedAccountName = wrapper.readString();
    this.closeTime = Number(wrapper.readLong());
    this.sanctioned = wrapper.readBoolean();
    this.sanctionGivenByAutoModeration = wrapper.readBoolean();
    this.appealStatus = wrapper.readByte();
    this.appealCreationTime = Number(wrapper.readLong());
    this.appealResolutionTime = Number(wrapper.readLong());
  }
};
