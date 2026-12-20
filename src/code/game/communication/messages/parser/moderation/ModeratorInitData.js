var ModeratorInitData = class {
  static {
    __name(this, "ModeratorInitData");
  }
  _messageTemplates;
  _roomMessageTemplates;
  _issues;
  _cfhPermission;
  _chatlogsPermission;
  _alertPermission;
  _kickPermission;
  _banPermission;
  _roomAlertPermission;
  _roomKickPermission;
  _disposed = false;
  constructor(wrapper) {
    let issueInfoMessageParser = new IssueInfoMessageParser();
    this._issues = [];
    this._messageTemplates = [];
    this._roomMessageTemplates = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++)
      if (issueInfoMessageParser.parse(wrapper)) {
        this._issues.push(issueInfoMessageParser.issueData);
      }
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._messageTemplates.push(wrapper.readString());
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) wrapper.readString();
    this._cfhPermission = wrapper.readBoolean();
    this._chatlogsPermission = wrapper.readBoolean();
    this._alertPermission = wrapper.readBoolean();
    this._kickPermission = wrapper.readBoolean();
    this._banPermission = wrapper.readBoolean();
    this._roomAlertPermission = wrapper.readBoolean();
    this._roomKickPermission = wrapper.readBoolean();
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._roomMessageTemplates.push(wrapper.readString());
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._messageTemplates = [];
      this._roomMessageTemplates = [];
      this._issues = [];
    }
  }
  get disposed() {
    return this._disposed;
  }
  get messageTemplates() {
    return this._messageTemplates;
  }
  get roomMessageTemplates() {
    return this._roomMessageTemplates;
  }
  get issues() {
    return this._issues;
  }
  get cfhPermission() {
    return this._cfhPermission;
  }
  get chatlogsPermission() {
    return this._chatlogsPermission;
  }
  get alertPermission() {
    return this._alertPermission;
  }
  get kickPermission() {
    return this._kickPermission;
  }
  get banPermission() {
    return this._banPermission;
  }
  get roomAlertPermission() {
    return this._roomAlertPermission;
  }
  get roomKickPermission() {
    return this._roomKickPermission;
  }
};
