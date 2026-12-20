var ModerationMessageHandler = class {
  constructor(moderationManager) {
    this._moderationManager = moderationManager;
    let connection = this._moderationManager.connection;
    connection?.addMessageEvent(new IssueInfoMessageEvent(this.onIssueInfo));
    connection?.addMessageEvent(new ModeratorInitMessageEvent(this.onModeratorInit));
    connection?.addMessageEvent(new ModeratorToolPreferencesEvent(this.onModeratorToolPreferences));
    connection?.addMessageEvent(new IssuePickFailedMessageEvent(this.onIssuePickFailed));
    connection?.addMessageEvent(new IssueDeletedMessageEvent(this.onIssueDeleted));
    connection?.addMessageEvent(new ModeratorUserInfoEvent(this.onUserInfo));
    connection?.addMessageEvent(new ModeratorRoomInfoEvent(this.onRoomInfo));
    connection?.addMessageEvent(new CfhChatlogEvent(this.onCfhChatlog));
    connection?.addMessageEvent(new UserChatlogEvent(this.onUserChatlog));
    connection?.addMessageEvent(new RoomChatlogEvent(this.onRoomChatlog));
    connection?.addMessageEvent(new RoomVisitsEvent(this.onRoomVisits));
    connection?.addMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEnter));
    connection?.addMessageEvent(new CloseConnectionMessageEvent(this.onRoomExit));
    connection?.addMessageEvent(new ModeratorActionResultMessageEvent(this.onModeratorActionResult));
    connection?.addMessageEvent(new UserClassificationMessageEvent(this.onRoomUserClassification));
    connection?.addMessageEvent(new CfhSanctionMessageEvent(this.onSanctions));
    connection?.addMessageEvent(new CfhTopicsInitMessageEvent(this.onCfhTopics));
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
  addUserInfoListener(userInfoCtrl) {
    this._userInfoListeners.push(userInfoCtrl);
  }
  removeUserInfoListener(userInfoCtrl) {
    this._userInfoListeners = this._userInfoListeners.filter((t) => t !== userInfoCtrl);
  }
  addRoomInfoListener(roomToolCtrl) {
    this._roomInfoListeners.push(roomToolCtrl);
  }
  removeRoomInfoListener(roomToolCtrl) {
    this._roomInfoListeners = this._roomInfoListeners.filter((t) => t !== roomToolCtrl);
  }
  addRoomEnterListener(roomToolCtrl) {
    this._roomEnterListeners.push(roomToolCtrl);
  }
  removeRoomEnterListener(roomToolCtrl) {
    this._roomEnterListeners = this._roomEnterListeners.filter((t) => t !== roomToolCtrl);
  }
  addRoomVisitsListener(roomVisitsCtrl) {
    this._roomVisitsListeners.push(roomVisitsCtrl);
  }
  removeRoomVisitsListener(roomVisitsCtrl) {
    this._roomVisitsListeners = this._roomVisitsListeners.filter((t) => t !== roomVisitsCtrl);
  }
  addChatlogListener(chatlogCtrl) {
    this._chatlogListeners.push(chatlogCtrl);
  }
  removeChatlogListener(chatlogCtrl) {
    this._chatlogListeners = this._chatlogListeners.filter((t) => t !== chatlogCtrl);
  }
  addUserClassificationListener(userClassificationCtrl) {
    this._userClassificationListeners.push(userClassificationCtrl);
  }
  removeUserClassificationListener(userClassificationCtrl) {
    this._userClassificationListeners = this._userClassificationListeners.filter((t) => t !== userClassificationCtrl);
  }
  onIssueInfo = __name((e) => {
    let issueData = e.getParser()?.issueData ?? null;
    if (issueData != null) {
      this._moderationManager.issueManager.playSound(issueData);
      this._moderationManager.issueManager.updateIssue(issueData);
    }
  }, "onIssueInfo");
  onModeratorInit = __name((e) => {
    let data = e.getParser()?.data;
    if (data != null) {
      for (let a of data.issues ?? []) this._moderationManager.issueManager.updateIssue(a);
      this._moderationManager.issueManager.updateIssueBrowser();
      this._moderationManager.initMsg = data;
      this._moderationManager.startPanel.show();
    }
  }, "onModeratorInit");
  onModeratorToolPreferences = __name((e) => {
    let parser = e.getParser();
    if (parser != null) {
      this._moderationManager.issueManager.setToolPreferences(
        parser.windowX,
        parser.windowY,
        parser.windowWidth,
        parser.windowHeight,
      );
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
    let map = new Map();
    map.set(t.data.callerUserId, 0);
    map.set(t.data.reportedUserId, 1);
    this.onChatlog(
      `Call For Help Evidence #${t.data.chatRecordId}`,
      WindowTracker.TYPE_CFHCHATLOG,
      t.data.callId,
      r,
      map,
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
    let map = new Map();
    map.set(t.data.userId, 0);
    this.onChatlog(
      `User Chatlog: ${t.data.userName}`,
      WindowTracker.TYPE_USERCHATLOG,
      t.data.userId,
      t.data.rooms,
      map,
    );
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
    let classifiedUsernameMap = t.classifiedUsernameMap;
    let classifiedUserTypeMap = t.classifiedUserTypeMap;
    if (classifiedUsernameMap == null || classifiedUserTypeMap == null) return;
    let s = [];
    for (let c of classifiedUsernameMap.getKeys())
      s.push(
        new UserClassificationData(c, classifiedUsernameMap.getValue(c) ?? "", classifiedUserTypeMap.getValue(c) ?? ""),
      );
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
