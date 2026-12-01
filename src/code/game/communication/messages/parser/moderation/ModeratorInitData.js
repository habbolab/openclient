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
  constructor(e) {
    let t = new IssueInfoMessageParser();
    this._issues = [];
    this._messageTemplates = [];
    this._roomMessageTemplates = [];
    let r = e.readInteger();
    for (let a = 0; a < r; a++)
      if (t.parse(e)) {
        this._issues.push(t.issueData);
      }
    r = e.readInteger();
    for (let a = 0; a < r; a++) this._messageTemplates.push(e.readString());
    r = e.readInteger();
    for (let a = 0; a < r; a++) e.readString();
    this._cfhPermission = e.readBoolean();
    this._chatlogsPermission = e.readBoolean();
    this._alertPermission = e.readBoolean();
    this._kickPermission = e.readBoolean();
    this._banPermission = e.readBoolean();
    this._roomAlertPermission = e.readBoolean();
    this._roomKickPermission = e.readBoolean();
    r = e.readInteger();
    for (let a = 0; a < r; a++) this._roomMessageTemplates.push(e.readString());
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
