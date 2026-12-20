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
    this._userInfoListeners = this._userInfoListeners.filter((listener) => listener !== userInfoCtrl);
  }
  addRoomInfoListener(roomToolCtrl) {
    this._roomInfoListeners.push(roomToolCtrl);
  }
  removeRoomInfoListener(roomToolCtrl) {
    this._roomInfoListeners = this._roomInfoListeners.filter((listener) => listener !== roomToolCtrl);
  }
  addRoomEnterListener(roomToolCtrl) {
    this._roomEnterListeners.push(roomToolCtrl);
  }
  removeRoomEnterListener(roomToolCtrl) {
    this._roomEnterListeners = this._roomEnterListeners.filter((listener) => listener !== roomToolCtrl);
  }
  addRoomVisitsListener(roomVisitsCtrl) {
    this._roomVisitsListeners.push(roomVisitsCtrl);
  }
  removeRoomVisitsListener(roomVisitsCtrl) {
    this._roomVisitsListeners = this._roomVisitsListeners.filter((listener) => listener !== roomVisitsCtrl);
  }
  addChatlogListener(chatlogCtrl) {
    this._chatlogListeners.push(chatlogCtrl);
  }
  removeChatlogListener(chatlogCtrl) {
    this._chatlogListeners = this._chatlogListeners.filter((listener) => listener !== chatlogCtrl);
  }
  addUserClassificationListener(userClassificationCtrl) {
    this._userClassificationListeners.push(userClassificationCtrl);
  }
  removeUserClassificationListener(userClassificationCtrl) {
    this._userClassificationListeners = this._userClassificationListeners.filter(
      (listener) => listener !== userClassificationCtrl,
    );
  }
  onIssueInfo = __name((event) => {
    let issueData = event.getParser()?.issueData ?? null;
    if (issueData != null) {
      this._moderationManager.issueManager.playSound(issueData);
      this._moderationManager.issueManager.updateIssue(issueData);
    }
  }, "onIssueInfo");
  onModeratorInit = __name((event) => {
    let data = event.getParser()?.data;
    if (data != null) {
      for (let issue of data.issues ?? []) this._moderationManager.issueManager.updateIssue(issue);
      this._moderationManager.issueManager.updateIssueBrowser();
      this._moderationManager.initMsg = data;
      this._moderationManager.startPanel.show();
    }
  }, "onModeratorInit");
  onModeratorToolPreferences = __name((event) => {
    let parser = event.getParser();
    if (parser != null) {
      this._moderationManager.issueManager.setToolPreferences(
        parser.windowX,
        parser.windowY,
        parser.windowWidth,
        parser.windowHeight,
      );
    }
  }, "onModeratorToolPreferences");
  onIssuePickFailed = __name((event) => {
    let parser = ClassUtils.getParserAs(event, IssuePickFailedMessageParser);
    if (parser == null) return;
    let showAlert = true;
    if (
      this._moderationManager.issueManager.issuePickFailed(parser.issues) &&
      parser.retryEnabled &&
      parser.retryCount < 10
    ) {
      showAlert = false;
      this._moderationManager.issueManager.autoPick("pick failed retry", parser.retryEnabled, parser.retryCount);
    }
    if (showAlert) {
      this._moderationManager.windowManager.alert("Error", "Issue picking failed", 0, this.onAlertClose);
    }
  }, "onIssuePickFailed");
  onIssueDeleted = __name((event) => {
    let parser = ClassUtils.getParserAs(event, IssueDeletedMessageParser);
    if (parser != null) {
      this._moderationManager.issueManager.removeIssue(parser.issueId);
    }
  }, "onIssueDeleted");
  onUserInfo = __name((event) => {
    let parser = ClassUtils.getParserAs(event, ModeratorUserInfoMessageParser);
    if (parser != null && parser.data != null)
      for (let listener of this._userInfoListeners) listener.onUserInfo(parser.data);
  }, "onUserInfo");
  onRoomInfo = __name((event) => {
    let parser = ClassUtils.getParserAs(event, ModeratorRoomInfoMessageParser);
    if (parser != null && parser.data != null)
      for (let listener of this._roomInfoListeners) listener.onRoomInfo(parser.data);
  }, "onRoomInfo");
  onCfhChatlog = __name((event) => {
    let parser = ClassUtils.getParserAs(event, CfhChatlogMessageParser);
    if (parser == null || parser.data == null) return;
    let chatRecords = [parser.data.chatRecord];
    let map = new Map();
    map.set(parser.data.callerUserId, 0);
    map.set(parser.data.reportedUserId, 1);
    this.onChatlog(
      `Call For Help Evidence #${parser.data.chatRecordId}`,
      WindowTracker.TYPE_CFHCHATLOG,
      parser.data.callId,
      chatRecords,
      map,
    );
  }, "onCfhChatlog");
  onRoomChatlog = __name((event) => {
    let parser = ClassUtils.getParserAs(event, RoomChatlogMessageParser);
    if (parser != null && parser.data != null) {
      this.onChatlog(
        `Room Chatlog: ${parser.data.roomName}`,
        WindowTracker.TYPE_ROOMCHATLOG,
        parser.data.roomId,
        [parser.data],
        new Map(),
      );
    }
  }, "onRoomChatlog");
  onUserChatlog = __name((event) => {
    let parser = ClassUtils.getParserAs(event, UserChatlogMessageParser);
    if (parser == null || parser.data == null) return;
    let map = new Map();
    map.set(parser.data.userId, 0);
    this.onChatlog(
      `User Chatlog: ${parser.data.userName}`,
      WindowTracker.TYPE_USERCHATLOG,
      parser.data.userId,
      parser.data.rooms,
      map,
    );
  }, "onUserChatlog");
  onChatlog(caption, type, id, rooms, hilitedUsers) {
    let listeners = this._chatlogListeners.concat();
    for (let listener of listeners) listener.onChatlog(caption, type, id, rooms, hilitedUsers);
  }
  onRoomVisits = __name((event) => {
    let parser = ClassUtils.getParserAs(event, RoomVisitsMessageParser);
    if (parser != null && parser.data != null)
      for (let listener of this._roomVisitsListeners.concat()) listener.onRoomVisits(parser.data);
  }, "onRoomVisits");
  onRoomUserClassification = __name((event) => {
    let parser = ClassUtils.getParserAs(event, UserClassificationMessageParser);
    if (parser == null) return;
    let classifiedUsernameMap = parser.classifiedUsernameMap;
    let classifiedUserTypeMap = parser.classifiedUserTypeMap;
    if (classifiedUsernameMap == null || classifiedUserTypeMap == null) return;
    let classifiedUsers = [];
    for (let userId of classifiedUsernameMap.getKeys())
      classifiedUsers.push(
        new UserClassificationData(
          userId,
          classifiedUsernameMap.getValue(userId) ?? "",
          classifiedUserTypeMap.getValue(userId) ?? "",
        ),
      );
    let classificationId = 1;
    new UserClassificationCtrl(this._moderationManager, classificationId).show();
    for (let listener of this._userClassificationListeners.concat())
      listener.onUserClassification(classificationId, classifiedUsers);
  }, "onRoomUserClassification");
  onSanctions = __name((event) => {
    let parser = ClassUtils.getParserAs(event, CfhSanctionMessageParser);
    if (parser != null && parser.sanctionType != null) {
      this._moderationManager.issueManager.updateSanctionData(parser.issueId, parser.accountId, parser.sanctionType);
    }
  }, "onSanctions");
  onCfhTopics = __name((event) => {
    let parser = ClassUtils.getParserAs(event, CfhTopicsInitMessageParser);
    if (parser != null) {
      this._moderationManager.cfhTopics = parser.callForHelpCategories;
    }
  }, "onCfhTopics");
  onRoomEnter = __name((event) => {
    let parser = ClassUtils.getParserAs(event, RoomEntryInfoMessageParser);
    if (parser != null) {
      this._moderationManager.currentFlatId = parser.guestRoomId;
      this._moderationManager.startPanel.guestRoomEntered(parser);
      for (let listener of this._roomEnterListeners) listener.onRoomChange();
    }
  }, "onRoomEnter");
  onRoomExit = __name((event) => {
    this._moderationManager.currentFlatId = 0;
    this._moderationManager.startPanel.roomExited();
    for (let listener of this._roomEnterListeners) listener.onRoomChange();
  }, "onRoomExit");
  onModeratorActionResult = __name((event) => {
    let parser = ClassUtils.getParserAs(event, ModeratorActionResultMessageParser);
    if (parser != null) {
      if (parser.success) {
        this._moderationManager.connection?.send(new GetModeratorUserInfoMessageComposer(parser.userId));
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
  onAlertClose = __name((alertWindow, event) => {
    alertWindow.dispose();
  }, "onAlertClose");
};
