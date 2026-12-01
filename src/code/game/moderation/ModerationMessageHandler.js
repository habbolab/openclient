var ModerationMessageHandler = class {
  constructor(e) {
    this._moderationManager = e;
    let t = this._moderationManager.connection;
    t?.addMessageEvent(new IssueInfoMessageEvent(this.onIssueInfo));
    t?.addMessageEvent(new ModeratorInitMessageEvent(this.onModeratorInit));
    t?.addMessageEvent(new ModeratorToolPreferencesEvent(this.onModeratorToolPreferences));
    t?.addMessageEvent(new IssuePickFailedMessageEvent(this.onIssuePickFailed));
    t?.addMessageEvent(new IssueDeletedMessageEvent(this.onIssueDeleted));
    t?.addMessageEvent(new ModeratorUserInfoEvent(this.onUserInfo));
    t?.addMessageEvent(new ModeratorRoomInfoEvent(this.onRoomInfo));
    t?.addMessageEvent(new CfhChatlogEvent(this.onCfhChatlog));
    t?.addMessageEvent(new UserChatlogEvent(this.onUserChatlog));
    t?.addMessageEvent(new RoomChatlogEvent(this.onRoomChatlog));
    t?.addMessageEvent(new RoomVisitsEvent(this.onRoomVisits));
    t?.addMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEnter));
    t?.addMessageEvent(new CloseConnectionMessageEvent(this.onRoomExit));
    t?.addMessageEvent(new ModeratorActionResultMessageEvent(this.onModeratorActionResult));
    t?.addMessageEvent(new UserClassificationMessageEvent(this.onRoomUserClassification));
    t?.addMessageEvent(new CfhSanctionMessageEvent(this.onSanctions));
    t?.addMessageEvent(new CfhTopicsInitMessageEvent(this.onCfhTopics));
  }
  static {
    __name(this, "ModerationMessageHandler");
  }
  _userInfoListeners = [];
  _roomVisitsListeners = [];
  _userClassificationListeners = [];
  _chatlogListeners = [];
  _roomInfoListeners = [];
  _roomEnterListeners = [];
  addUserInfoListener(e) {
    this._userInfoListeners.push(e);
  }
  removeUserInfoListener(e) {
    this._userInfoListeners = this._userInfoListeners.filter((t) => t !== e);
  }
  addRoomInfoListener(e) {
    this._roomInfoListeners.push(e);
  }
  removeRoomInfoListener(e) {
    this._roomInfoListeners = this._roomInfoListeners.filter((t) => t !== e);
  }
  addRoomEnterListener(e) {
    this._roomEnterListeners.push(e);
  }
  removeRoomEnterListener(e) {
    this._roomEnterListeners = this._roomEnterListeners.filter((t) => t !== e);
  }
  addRoomVisitsListener(e) {
    this._roomVisitsListeners.push(e);
  }
  removeRoomVisitsListener(e) {
    this._roomVisitsListeners = this._roomVisitsListeners.filter((t) => t !== e);
  }
  addChatlogListener(e) {
    this._chatlogListeners.push(e);
  }
  removeChatlogListener(e) {
    this._chatlogListeners = this._chatlogListeners.filter((t) => t !== e);
  }
  addUserClassificationListener(e) {
    this._userClassificationListeners.push(e);
  }
  removeUserClassificationListener(e) {
    this._userClassificationListeners = this._userClassificationListeners.filter((t) => t !== e);
  }
  onIssueInfo = __name((e) => {
    let r = e.getParser()?.issueData ?? null;
    if (r != null) {
      this._moderationManager.issueManager.playSound(r);
      this._moderationManager.issueManager.updateIssue(r);
    }
  }, "onIssueInfo");
  onModeratorInit = __name((e) => {
    let r = e.getParser()?.data;
    if (r != null) {
      for (let a of r.issues ?? []) this._moderationManager.issueManager.updateIssue(a);
      this._moderationManager.issueManager.updateIssueBrowser();
      this._moderationManager.initMsg = r;
      this._moderationManager.startPanel.show();
    }
  }, "onModeratorInit");
  onModeratorToolPreferences = __name((e) => {
    let t = e.getParser();
    if (t != null) {
      this._moderationManager.issueManager.setToolPreferences(t.windowX, t.windowY, t.windowWidth, t.windowHeight);
    }
  }, "onModeratorToolPreferences");
  onIssuePickFailed = __name((e) => {
    let t = ClassUtils.getParserAs(e, IssuePickFailedMessageParser);
    if (t == null) return;
    let r = true;
    if (this._moderationManager.issueManager.issuePickFailed(t.issues) && t.retryEnabled && t.retryCount < 10) {
      r = false;
      this._moderationManager.issueManager.autoPick("pick failed retry", t.retryEnabled, t.retryCount);
    }
    if (r) {
      this._moderationManager.windowManager.alert("Error", "Issue picking failed", 0, this.onAlertClose);
    }
  }, "onIssuePickFailed");
  onIssueDeleted = __name((e) => {
    let t = ClassUtils.getParserAs(e, IssueDeletedMessageParser);
    if (t != null) {
      this._moderationManager.issueManager.removeIssue(t.issueId);
    }
  }, "onIssueDeleted");
  onUserInfo = __name((e) => {
    let t = ClassUtils.getParserAs(e, ModeratorUserInfoMessageParser);
    if (t != null && t.data != null) for (let r of this._userInfoListeners) r.onUserInfo(t.data);
  }, "onUserInfo");
  onRoomInfo = __name((e) => {
    let t = ClassUtils.getParserAs(e, ModeratorRoomInfoMessageParser);
    if (t != null && t.data != null) for (let r of this._roomInfoListeners) r.onRoomInfo(t.data);
  }, "onRoomInfo");
  onCfhChatlog = __name((e) => {
    let t = ClassUtils.getParserAs(e, CfhChatlogMessageParser);
    if (t == null || t.data == null) return;
    let r = [t.data.chatRecord];
    let a = new Map();
    a.set(t.data.callerUserId, 0);
    a.set(t.data.reportedUserId, 1);
    this.onChatlog(
      `Call For Help Evidence #${t.data.chatRecordId}`,
      WindowTracker.TYPE_CFHCHATLOG,
      t.data.callId,
      r,
      a,
    );
  }, "onCfhChatlog");
  onRoomChatlog = __name((e) => {
    let t = ClassUtils.getParserAs(e, RoomChatlogMessageParser);
    if (t != null && t.data != null) {
      this.onChatlog(
        `Room Chatlog: ${t.data.roomName}`,
        WindowTracker.TYPE_ROOMCHATLOG,
        t.data.roomId,
        [t.data],
        new Map(),
      );
    }
  }, "onRoomChatlog");
  onUserChatlog = __name((e) => {
    let t = ClassUtils.getParserAs(e, UserChatlogMessageParser);
    if (t == null || t.data == null) return;
    let r = new Map();
    r.set(t.data.userId, 0);
    this.onChatlog(`User Chatlog: ${t.data.userName}`, WindowTracker.TYPE_USERCHATLOG, t.data.userId, t.data.rooms, r);
  }, "onUserChatlog");
  onChatlog(e, t, r, a, s) {
    let o = this._chatlogListeners.concat();
    for (let d of o) d.onChatlog(e, t, r, a, s);
  }
  onRoomVisits = __name((e) => {
    let t = ClassUtils.getParserAs(e, RoomVisitsMessageParser);
    if (t != null && t.data != null) for (let r of this._roomVisitsListeners.concat()) r.onRoomVisits(t.data);
  }, "onRoomVisits");
  onRoomUserClassification = __name((e) => {
    let t = ClassUtils.getParserAs(e, UserClassificationMessageParser);
    if (t == null) return;
    let r = t.classifiedUsernameMap;
    let a = t.classifiedUserTypeMap;
    if (r == null || a == null) return;
    let s = [];
    for (let c of r.getKeys()) s.push(new UserClassificationData(c, r.getValue(c) ?? "", a.getValue(c) ?? ""));
    let o = 1;
    new UserClassificationCtrl(this._moderationManager, o).show();
    for (let c of this._userClassificationListeners.concat()) c.onUserClassification(o, s);
  }, "onRoomUserClassification");
  onSanctions = __name((e) => {
    let t = ClassUtils.getParserAs(e, CfhSanctionMessageParser);
    if (t != null && t.sanctionType != null) {
      this._moderationManager.issueManager.updateSanctionData(t.issueId, t.accountId, t.sanctionType);
    }
  }, "onSanctions");
  onCfhTopics = __name((e) => {
    let t = ClassUtils.getParserAs(e, CfhTopicsInitMessageParser);
    if (t != null) {
      this._moderationManager.cfhTopics = t.callForHelpCategories;
    }
  }, "onCfhTopics");
  onRoomEnter = __name((e) => {
    let t = ClassUtils.getParserAs(e, RoomEntryInfoMessageParser);
    if (t != null) {
      this._moderationManager.currentFlatId = t.guestRoomId;
      this._moderationManager.startPanel.guestRoomEntered(t);
      for (let r of this._roomEnterListeners) r.onRoomChange();
    }
  }, "onRoomEnter");
  onRoomExit = __name((e) => {
    this._moderationManager.currentFlatId = 0;
    this._moderationManager.startPanel.roomExited();
    for (let t of this._roomEnterListeners) t.onRoomChange();
  }, "onRoomExit");
  onModeratorActionResult = __name((e) => {
    let t = ClassUtils.getParserAs(e, ModeratorActionResultMessageParser);
    if (t != null) {
      if (t.success) {
        this._moderationManager.connection?.send(new GetModeratorUserInfoMessageComposer(t.userId));
      } else {
        this._moderationManager.windowManager.alert(
          "Alert",
          "Moderation action failed. If you tried to ban a user, please check if the user is already banned.",
          0,
          this.onAlertClose,
        );
      }
    }
  }, "onModeratorActionResult");
  onAlertClose = __name((e, t) => {
    e.dispose();
  }, "onAlertClose");
};
