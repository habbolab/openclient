var CallForHelpManager = class CallForHelpManager {
  constructor(habboHelp) {
    this._habboHelp = habboHelp;
    this._chatReportController = new ChatReportController(this._habboHelp, this.onChatReportEvent);
    this._habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new CallForHelpReplyMessageEvent(this.onCallForHelpReply),
    );
    this._habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new CallForHelpResultMessageEvent(this.onCallForHelpResult),
    );
    this._habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new IssueCloseNotificationMessageEvent(this.onIssueClose),
    );
  }
  static {
    __name(this, "CallForHelpManager");
  }
  static FIELD_MAX_CHARS = 253;
  static EMERGENCY_HELP_REQUEST_TITLE = "emergency_help_request";
  _disposed = false;
  _window = null;
  _chatReportController;
  _reportedUserId = -1;
  _reportedUserName = "";
  _reportedRoomId = -1;
  _reportedRoomName = "";
  _reportedRoomDescription = "";
  _reportedGroupId = -1;
  _reportedThreadId = -1;
  _reportedMessageId = -1;
  _reportedExtraDataId = "";
  _reportedRoomObjectId = -1;
  _reportType = 0;
  _preselectedTopic = 0;
  _selectedTopicId = 0;
  _message = "";
  dispose() {
    if (!this._disposed) {
      this.closeWindow();
      this._chatReportController?.dispose();
      this._chatReportController = null;
      this._habboHelp = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get reportedUserId() {
    return this._reportedUserId;
  }
  set reportedUserId(reportedUserId) {
    this._reportedUserId = reportedUserId;
  }
  get reportedUserName() {
    return this._reportedUserName;
  }
  set reportedUserName(reportedUserName) {
    this._reportedUserName = reportedUserName;
  }
  get reportedRoomId() {
    return this._reportedRoomId;
  }
  set reportedRoomId(reportedRoomId) {
    this._reportedRoomId = reportedRoomId;
  }
  get reportedRoomName() {
    return this._reportedRoomName;
  }
  set reportedRoomName(reportedRoomName) {
    this._reportedRoomName = reportedRoomName;
  }
  get reportedExtraDataId() {
    return this._reportedExtraDataId;
  }
  set reportedExtraDataId(reportedExtraDataId) {
    this._reportedExtraDataId = reportedExtraDataId;
  }
  get reportedRoomObjectId() {
    return this._reportedRoomObjectId;
  }
  set reportedRoomObjectId(reportedRoomObjectId) {
    this._reportedRoomObjectId = reportedRoomObjectId;
  }
  get reportedGroupId() {
    return this._reportedGroupId;
  }
  set reportedGroupId(reportedGroupId) {
    this._reportedGroupId = reportedGroupId;
  }
  get reportedThreadId() {
    return this._reportedThreadId;
  }
  set reportedThreadId(reportedThreadId) {
    this._reportedThreadId = reportedThreadId;
  }
  get reportedMessageId() {
    return this._reportedMessageId;
  }
  set reportedMessageId(reportedMessageId) {
    this._reportedMessageId = reportedMessageId;
  }
  get chatReportController() {
    return this._chatReportController;
  }
  reportBully(reportedUserId, reportedRoomId) {
    if (this._habboHelp?.guardiansEnabled) {
      this._reportedUserId = reportedUserId;
      this._reportedRoomId = reportedRoomId;
      this._habboHelp.queryForGuideReportingStatus(5);
      return;
    }
    this.reportUser(reportedUserId, HabboHelp.REPORT_TYPE_EMERGENCY, 123);
  }
  reportUser(reportedUserId, reportType, preselectedTopic) {
    this._reportedUserId = reportedUserId;
    this._reportedRoomId = -1;
    this._preselectedTopic = preselectedTopic;
    this._habboHelp?.queryForPendingCallsForHelp(reportType);
  }
  reportRoom(reportedRoomId, reportedRoomName, reportedRoomDescription) {
    this._reportedRoomId = reportedRoomId;
    this._reportedRoomName = reportedRoomName;
    this._reportedRoomDescription = reportedRoomDescription;
    this._reportedUserId = -1;
    this._habboHelp?.queryForPendingCallsForHelp(HabboHelp.REPORT_TYPE_ROOM);
  }
  reportThread(reportedGroupId, reportedThreadId) {
    this._reportedGroupId = reportedGroupId;
    this._reportedThreadId = reportedThreadId;
    this._habboHelp?.queryForPendingCallsForHelp(HabboHelp.REPORT_TYPE_THREAD);
  }
  reportMessage(reportedGroupId, reportedThreadId, reportedMessageId) {
    this._reportedGroupId = reportedGroupId;
    this._reportedThreadId = reportedThreadId;
    this._reportedMessageId = reportedMessageId;
    this._habboHelp?.queryForPendingCallsForHelp(HabboHelp.REPORT_TYPE_MESSAGE);
  }
  reportSelfie(extraDataId, message, topicId, roomId, reportedUserId) {
    this._habboHelp?.sendMessage(
      new CallForHelpFromSelfieMessageComposer(extraDataId, topicId, roomId, message, reportedUserId),
    );
  }
  reportPhoto(extraDataId, topicId, roomId, reportedUserId, roomObjectId) {
    this._habboHelp?.setReportMessage(
      new CallForHelpFromPhotoMessageComposer(extraDataId, roomId, reportedUserId, topicId, roomObjectId, "", ""),
    );
    this._habboHelp?.queryForPendingCallsForHelp(HabboHelp.REPORT_TYPE_PHOTO);
  }
  openEmergencyHelpRequest() {
    this.reportUser(0, HabboHelp.REPORT_TYPE_EMERGENCY, -1);
  }
  showEmergencyHelpRequest(reportType) {
    this.closeWindow();
    this._reportType = reportType;
    if (reportType === HabboHelp.REPORT_TYPE_BULLY) {
      this._window = this._habboHelp?.getXmlWindow("bully_report");
      if (this._window) {
        this._window.procedure = this.onBullyReportEvent;
      }
    } else if (((this._window = this._habboHelp?.getXmlWindow("emergency_help_request")), this._window != null)) {
      this._window.procedure = this.onEmergencyHelpRequestEvent;
      let widget = this._window.findChildByName("help_message")?.widget;
      if (widget) {
        widget.maxChars = CallForHelpManager.FIELD_MAX_CHARS;
      }
    }
    this._window?.center();
    let topicSelector = this._window?.findChildByName("topic_selector");
    let selectableByName = topicSelector?.getSelectableByName(`${this._preselectedTopic}`);
    if (selectableByName) {
      topicSelector?.setSelected(selectableByName);
    }
    let topic123Selectable = topicSelector?.getSelectableByName("123");
    switch (
      (topic123Selectable != null && this._habboHelp?.guardiansEnabled && (topic123Selectable.visible = false),
      reportType)
    ) {
      case HabboHelp.REPORT_TYPE_ROOM:
        this.showPanels(false, true);
        break;
      case HabboHelp.REPORT_TYPE_EMERGENCY:
        this.showPanels(true, false);
        break;
      case HabboHelp.REPORT_TYPE_IM:
      case HabboHelp.REPORT_TYPE_THREAD:
      case HabboHelp.REPORT_TYPE_MESSAGE:
        this.showPanels(false, false);
        break;
      case HabboHelp.REPORT_TYPE_BULLY:
        this.populateUserList();
        break;
    }
  }
  showPendingRequest(requestMessage) {
    this.closeWindow();
    this._window = this._habboHelp?.getXmlWindow("pending_request");
    if (this._window != null) {
      this._window.findChildByName("request_message").caption = requestMessage;
      this._window.center();
      this._window.procedure = this.onPendingReuqestEvent;
    }
  }
  showChatReportTool() {
    this.closeWindow();
    this._chatReportController?.show(this._habboHelp?.ownUserId ?? 0, this._reportedUserId, this._reportType);
  }
  showPanels(showUserPanel, showRoomPanel) {
    if (this._window == null) return;
    let roomPanel = this._window.findChildByName("room_panel");
    let userPanel = this._window.findChildByName("user_panel");
    let showWideSubmitBox = showUserPanel || showRoomPanel;
    this._window.findChildByName("submit_box_wide").visible = showWideSubmitBox;
    this._window.findChildByName("submit_box_narrow").visible = !showWideSubmitBox;
    this._window.findChildByName("separator").visible = showWideSubmitBox;
    if (roomPanel) {
      roomPanel.visible = showRoomPanel;
    }
    if (userPanel) {
      userPanel.visible = showUserPanel;
    }
    if (showRoomPanel && roomPanel != null) {
      roomPanel.getListItemByName("room_name").caption = this._reportedRoomName ?? "";
      roomPanel.getListItemByName("room_description").caption = this._reportedRoomDescription ?? "";
    }
    if (showUserPanel) {
      this.populateUserList();
    }
    if (!showWideSubmitBox) {
      this._window.width = 301;
    }
  }
  populateUserList() {
    if (this._window == null || this._habboHelp == null) return;
    let userList = this._window.findChildByName("user_list");
    let userItemTemplate = userList?.getListItemAt(0);
    if (userList == null || userItemTemplate == null) return;
    userList.removeListItems();
    let insertIndex = 0;
    for (let userKey of this._habboHelp.userRegistry.getRegistry().getKeys()) {
      let value = this._habboHelp.userRegistry.getRegistry().getValue(userKey);
      if (value == null) continue;
      let userItem = userItemTemplate.clone();
      let isReportedUser = value.userId === this._reportedUserId;
      userItem.name = `${value.userId}`;
      userItem.blend = isReportedUser ? 1 : 0;
      userItem.procedure = this.onUserSelectEvent;
      userItem.findChildByName("user_name").caption = value.userName;
      userItem.findChildByName("room_name").id = value.roomId;
      if (isReportedUser) {
        this._reportedRoomId = value.roomId;
      }
      userItem.findChildByName("room_name").caption =
        value.roomName !== ""
          ? (this._habboHelp.localization?.getLocalizationWithParams(
              "help.emergency.main.step.two.room.name",
              "",
              "room_name",
              value.roomName,
            ) ?? "")
          : "";
      (userItem.findChildByName("user_avatar")?.widget).figure = value.figure;
      userList.addListItemAt(userItem, insertIndex);
      if (isReportedUser) {
        insertIndex = 1;
      }
    }
  }
  refreshUserList() {
    let userList = this._window?.findChildByName("user_list");
    if (userList != null)
      for (let i = 0; i < userList.numListItems; i++) {
        let userItem = userList.getListItemAt(i);
        if (userItem != null) {
          userItem.blend = Number(userItem.name) === this._reportedUserId ? 1 : 0;
        }
      }
  }
  closeWindow() {
    this._window?.dispose();
    this._window = null;
  }
  onEmergencyHelpRequestEvent = __name((windowEvent, target) => {
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case "submit_button":
          if (!this.saveEmergencyHelpRequestData()) return;
          this.basicInfoDone();
          break;
        case "header_button_close":
          this.closeWindow();
          break;
      }
  }, "onEmergencyHelpRequestEvent");
  onBullyReportEvent = __name((windowEvent, target) => {
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case "submit_button":
          if (this._reportedUserId > 0) {
            this._habboHelp?.sendMessage(new IgnoreUserMessageComposer(this._reportedUserId));
            this._habboHelp?.sendMessage(
              new ChatReviewSessionCreateMessageComposer(this._reportedUserId, this._reportedRoomId),
            );
            this.closeWindow();
          } else {
            this._habboHelp?.windowManager?.alert(
              "${generic.alert.title}",
              "${guide.bully.request.usermissing}",
              0,
              null,
            );
          }
          break;
        case "header_button_close":
          this.closeWindow();
          break;
      }
  }, "onBullyReportEvent");
  onChatReportEvent = __name((windowEvent, target) => {
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case "submit_button":
          if ((this._chatReportController?.collectSelectedEntries(this._reportType, -1).length ?? 0) === 0) {
            this._habboHelp?.windowManager?.alert("${generic.alert.title}", "${help.cfh.error.chatmissing}", 0, null);
            return;
          }
          this.submitCallForHelp();
          this._chatReportController?.closeWindow();
          this.closeWindow();
          break;
        case "header_button_close":
          this._chatReportController?.closeWindow();
          break;
      }
  }, "onChatReportEvent");
  onUserSelectEvent = __name((windowEvent, target) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.selectUserToReport(target);
    }
  }, "onUserSelectEvent");
  selectUserToReport(userItem) {
    if (
      this._window == null ||
      this._window.name !== CallForHelpManager.EMERGENCY_HELP_REQUEST_TITLE ||
      userItem == null
    )
      return;
    let userId = Number(userItem.name);
    if (this._reportedUserId === userId) {
      this._reportedUserId = 0;
      this._reportedRoomId = -1;
    } else {
      this._reportedUserId = userId;
      this._reportedRoomId = userItem.findChildByName("room_name")?.id ?? -1;
    }
    this.refreshUserList();
  }
  basicInfoDone() {
    let chatSelectionRequired = this.isChatSelectionRequired();
    if (this._reportType === HabboHelp.REPORT_TYPE_IM) {
      if (!this._habboHelp?.instantMessageRegistry.hasUserChatted(this._reportedUserId)) {
        this._habboHelp?.windowManager?.alert("${generic.alert.title}", "${help.cfh.error.nochathistory}", 0, null);
      }
    } else if (
      chatSelectionRequired &&
      !this._habboHelp?.chatRegistry.hasContentWithoutChatFromUser(this._habboHelp.ownUserId ?? 0) &&
      (this._habboHelp?.chatRegistry.hasContentWithoutChatFromUser(this._reportedUserId) ?? false)
    ) {
      this._habboHelp?.windowManager?.alert("${generic.alert.title}", "${help.cfh.error.nochathistory}", 0, null);
      return;
    }
    if (chatSelectionRequired) {
      this.showChatReportTool();
      return;
    }
    this.submitCallForHelp();
  }
  isChatSelectionRequired() {
    return this._reportType === HabboHelp.REPORT_TYPE_THREAD ||
      this._reportType === HabboHelp.REPORT_TYPE_MESSAGE ||
      this._reportType === HabboHelp.REPORT_TYPE_ROOM
      ? false
      : this._reportedUserId <= 0 ||
          (this._habboHelp?.chatRegistry.getItemsByUser(this._reportedUserId).length ?? 0) > 0 ||
          this._reportType === HabboHelp.REPORT_TYPE_IM;
  }
  saveEmergencyHelpRequestData() {
    if (this._window == null || this._window.name !== CallForHelpManager.EMERGENCY_HELP_REQUEST_TITLE) return false;
    this._message = this._window.findChildByName("help_message")?.widget?.message ?? "";
    if (this._message === "") {
      this._habboHelp?.windowManager?.alert("${generic.alert.title}", "${help.cfh.error.nomsg}", 0, null);
      return false;
    }
    if (this._message.length < (this._habboHelp?.getInteger("help.cfh.length.minimum", 15) ?? 15)) {
      this._habboHelp?.windowManager?.alert("${generic.alert.title}", "${help.cfh.error.msgtooshort}", 0, null);
      return false;
    }
    this._selectedTopicId = 0;
    let selected = this._window.findChildByName("topic_selector")?.getSelected();
    if (selected != null) {
      this._selectedTopicId = Number(selected.name);
    }
    return this._selectedTopicId === 0
      ? (this._habboHelp?.windowManager?.alert("${generic.alert.title}", "${help.cfh.error.notopic}", 0, null), false)
      : this._reportType === HabboHelp.REPORT_TYPE_MESSAGE || this._reportType === HabboHelp.REPORT_TYPE_THREAD
        ? true
        : (this._reportedUserId <= 0 &&
              this._reportType !== HabboHelp.REPORT_TYPE_MESSAGE &&
              this._reportType === HabboHelp.REPORT_TYPE_THREAD) ||
            (this._reportType === HabboHelp.REPORT_TYPE_ROOM &&
              !(this._habboHelp?.getBoolean("room.report.enabled") ?? false))
          ? (this._habboHelp?.windowManager?.alert(
              "${generic.alert.title}",
              "${guide.bully.request.usermissing}",
              0,
              null,
            ),
            false)
          : this._habboHelp?.friendList?.getFriend(this._reportedUserId) != null
            ? (this._habboHelp.windowManager?.confirm(
                "${help.cfh.unfriend.confirm.title}",
                "${help.cfh.unfriend.confirm.message}",
                HabboAlertDialogFlag.BUTTON_OK | HabboAlertDialogFlag.BUTTON_CANCEL,
                this.onFriendReportConfirmation,
              ),
              false)
            : true;
  }
  submitCallForHelp() {
    switch ((this.closeWindow(), this._reportType)) {
      case HabboHelp.REPORT_TYPE_EMERGENCY:
      case HabboHelp.REPORT_TYPE_ROOM: {
        let roomId =
          (this._chatReportController?.reportedRoomId ?? 0) <= 0
            ? this._reportedRoomId
            : (this._chatReportController?.reportedRoomId ?? this._reportedRoomId);
        this._habboHelp?.sendMessage(
          new CallForHelpMessageComposer(
            this._message,
            this._selectedTopicId,
            this._reportedUserId,
            roomId,
            this._chatReportController?.collectSelectedEntries(this._reportType, -1) ?? [],
            "",
            "",
          ),
        );
        break;
      }
      case HabboHelp.REPORT_TYPE_IM:
        this._habboHelp?.sendMessage(
          new CallForHelpFromIMMessageComposer(
            this._message,
            this._selectedTopicId,
            this._reportedUserId,
            this._chatReportController?.collectSelectedEntries(HabboHelp.REPORT_TYPE_IM, -1) ?? [],
            "",
            "",
          ),
        );
        break;
      case HabboHelp.REPORT_TYPE_THREAD:
        this._habboHelp?.sendMessage(
          new CallForHelpFromForumThreadMessageComposer(
            this._reportedGroupId,
            this._reportedThreadId,
            this._selectedTopicId,
            this._message,
            "",
            "",
          ),
        );
        break;
      case HabboHelp.REPORT_TYPE_MESSAGE:
        this._habboHelp?.sendMessage(
          new CallForHelpFromForumMessageMessageComposer(
            this._reportedGroupId,
            this._reportedThreadId,
            this._reportedMessageId,
            this._selectedTopicId,
            this._message,
            "",
            "",
          ),
        );
        break;
    }
    this._habboHelp?.ignoreAndUnfriendReportedUser(this._selectedTopicId);
  }
  onFriendReportConfirmation = __name((dialog, windowEvent) => {
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_OK) {
      this.basicInfoDone();
    }
    dialog.dispose();
  }, "onFriendReportConfirmation");
  onPendingReuqestEvent = __name((windowEvent, target) => {
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case "keep_button":
        case "header_button_close":
          this.closeWindow();
          break;
        case "discard_button":
          this.deletePendingCallsForHelp();
          this.closeWindow();
          break;
      }
  }, "onPendingReuqestEvent");
  onCallForHelpReply = __name((messageEvent) => {
    let parser = ClassUtils.getParserAs(messageEvent, CallForHelpReplyMessageParser);
    if (parser != null) {
      this._habboHelp?.windowManager?.alert("${help.cfh.reply.title}", parser.message ?? "", 0, null);
    }
  }, "onCallForHelpReply");
  onCallForHelpResult = __name((messageEvent) => {
    let parser = ClassUtils.getParserAs(messageEvent, CallForHelpResultMessageParser);
    if (parser == null) return;
    let messageText = parser.messageText === "" ? "${help.cfh.sent.text}" : parser.messageText;
    this._habboHelp?.windowManager?.alert("${help.cfh.sent.title}", messageText, 0, null);
  }, "onCallForHelpResult");
  onIssueClose = __name((messageEvent) => {
    let parser = ClassUtils.getParserAs(messageEvent, IssueCloseNotificationMessageParser);
    if (parser == null) return;
    let messageText = parser.messageText;
    if (messageText === "") {
      messageText = `\${help.cfh.closed.${CallForHelpManager.getCloseReasonKey(parser.closeReason)}}`;
    }
    this._habboHelp?.windowManager?.alert("${mod.alert.title}", messageText, 0, null);
  }, "onIssueClose");
  static getCloseReasonKey(closeReason) {
    return closeReason === 1 ? "useless" : closeReason === 2 ? "abusive" : "resolved";
  }
  deletePendingCallsForHelp() {
    this._habboHelp?.sendMessage(new DeletePendingCallsForHelpMessageComposer());
  }
};
