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
  reportUser(reportedUserId, t, preselectedTopic) {
    this._reportedUserId = reportedUserId;
    this._reportedRoomId = -1;
    this._preselectedTopic = preselectedTopic;
    this._habboHelp?.queryForPendingCallsForHelp(t);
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
  reportSelfie(e, t, r, a, s) {
    this._habboHelp?.sendMessage(new CallForHelpFromSelfieMessageComposer(e, r, a, t, s));
  }
  reportPhoto(e, t, r, a, s) {
    this._habboHelp?.setReportMessage(new CallForHelpFromPhotoMessageComposer(e, r, a, t, s, "", ""));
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
    let childByName = this._window?.findChildByName("topic_selector");
    let selectableByName = childByName?.getSelectableByName(`${this._preselectedTopic}`);
    if (selectableByName) {
      childByName?.setSelected(selectableByName);
    }
    let selectableByName2 = childByName?.getSelectableByName("123");
    switch (
      (selectableByName2 != null && this._habboHelp?.guardiansEnabled && (selectableByName2.visible = false),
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
  showPendingRequest(e) {
    this.closeWindow();
    this._window = this._habboHelp?.getXmlWindow("pending_request");
    if (this._window != null) {
      this._window.findChildByName("request_message").caption = e;
      this._window.center();
      this._window.procedure = this.onPendingReuqestEvent;
    }
  }
  showChatReportTool() {
    this.closeWindow();
    this._chatReportController?.show(this._habboHelp?.ownUserId ?? 0, this._reportedUserId, this._reportType);
  }
  showPanels(e, t) {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("room_panel");
    let childByName2 = this._window.findChildByName("user_panel");
    let s = e || t;
    this._window.findChildByName("submit_box_wide").visible = s;
    this._window.findChildByName("submit_box_narrow").visible = !s;
    this._window.findChildByName("separator").visible = s;
    if (childByName) {
      childByName.visible = t;
    }
    if (childByName2) {
      childByName2.visible = e;
    }
    if (t && childByName != null) {
      childByName.getListItemByName("room_name").caption = this._reportedRoomName ?? "";
      childByName.getListItemByName("room_description").caption = this._reportedRoomDescription ?? "";
    }
    if (e) {
      this.populateUserList();
    }
    if (!s) {
      this._window.width = 301;
    }
  }
  populateUserList() {
    if (this._window == null || this._habboHelp == null) return;
    let childByName = this._window.findChildByName("user_list");
    let t = childByName?.getListItemAt(0);
    if (childByName == null || t == null) return;
    childByName.removeListItems();
    let r = 0;
    for (let a of this._habboHelp.userRegistry.getRegistry().getKeys()) {
      let value = this._habboHelp.userRegistry.getRegistry().getValue(a);
      if (value == null) continue;
      let o = t.clone();
      let d = value.userId === this._reportedUserId;
      o.name = `${value.userId}`;
      o.blend = d ? 1 : 0;
      o.procedure = this.onUserSelectEvent;
      o.findChildByName("user_name").caption = value.userName;
      o.findChildByName("room_name").id = value.roomId;
      if (d) {
        this._reportedRoomId = value.roomId;
      }
      o.findChildByName("room_name").caption =
        value.roomName !== ""
          ? (this._habboHelp.localization?.getLocalizationWithParams(
              "help.emergency.main.step.two.room.name",
              "",
              "room_name",
              value.roomName,
            ) ?? "")
          : "";
      (o.findChildByName("user_avatar")?.widget).figure = value.figure;
      childByName.addListItemAt(o, r);
      if (d) {
        r = 1;
      }
    }
  }
  refreshUserList() {
    let childByName = this._window?.findChildByName("user_list");
    if (childByName != null)
      for (let i = 0; i < childByName.numListItems; i++) {
        let r = childByName.getListItemAt(i);
        if (r != null) {
          r.blend = Number(r.name) === this._reportedUserId ? 1 : 0;
        }
      }
  }
  closeWindow() {
    this._window?.dispose();
    this._window = null;
  }
  onEmergencyHelpRequestEvent = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "submit_button":
          if (!this.saveEmergencyHelpRequestData()) return;
          this.basicInfoDone();
          break;
        case "header_button_close":
          this.closeWindow();
          break;
      }
  }, "onEmergencyHelpRequestEvent");
  onBullyReportEvent = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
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
  onChatReportEvent = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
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
  onUserSelectEvent = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.selectUserToReport(t);
    }
  }, "onUserSelectEvent");
  selectUserToReport(e) {
    if (this._window == null || this._window.name !== CallForHelpManager.EMERGENCY_HELP_REQUEST_TITLE || e == null)
      return;
    let t = Number(e.name);
    if (this._reportedUserId === t) {
      this._reportedUserId = 0;
      this._reportedRoomId = -1;
    } else {
      this._reportedUserId = t;
      this._reportedRoomId = e.findChildByName("room_name")?.id ?? -1;
    }
    this.refreshUserList();
  }
  basicInfoDone() {
    let e = this.isChatSelectionRequired();
    if (this._reportType === HabboHelp.REPORT_TYPE_IM) {
      if (!this._habboHelp?.instantMessageRegistry.hasUserChatted(this._reportedUserId)) {
        this._habboHelp?.windowManager?.alert("${generic.alert.title}", "${help.cfh.error.nochathistory}", 0, null);
      }
    } else if (
      e &&
      !this._habboHelp?.chatRegistry.hasContentWithoutChatFromUser(this._habboHelp.ownUserId ?? 0) &&
      (this._habboHelp?.chatRegistry.hasContentWithoutChatFromUser(this._reportedUserId) ?? false)
    ) {
      this._habboHelp?.windowManager?.alert("${generic.alert.title}", "${help.cfh.error.nochathistory}", 0, null);
      return;
    }
    if (e) {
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
        let e =
          (this._chatReportController?.reportedRoomId ?? 0) <= 0
            ? this._reportedRoomId
            : (this._chatReportController?.reportedRoomId ?? this._reportedRoomId);
        this._habboHelp?.sendMessage(
          new CallForHelpMessageComposer(
            this._message,
            this._selectedTopicId,
            this._reportedUserId,
            e,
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
  onFriendReportConfirmation = __name((e, t) => {
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
      this.basicInfoDone();
    }
    e.dispose();
  }, "onFriendReportConfirmation");
  onPendingReuqestEvent = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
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
  onCallForHelpReply = __name((e) => {
    let t = ClassUtils.getParserAs(e, CallForHelpReplyMessageParser);
    if (t != null) {
      this._habboHelp?.windowManager?.alert("${help.cfh.reply.title}", t.message ?? "", 0, null);
    }
  }, "onCallForHelpReply");
  onCallForHelpResult = __name((e) => {
    let t = ClassUtils.getParserAs(e, CallForHelpResultMessageParser);
    if (t == null) return;
    let r = t.messageText === "" ? "${help.cfh.sent.text}" : t.messageText;
    this._habboHelp?.windowManager?.alert("${help.cfh.sent.title}", r, 0, null);
  }, "onCallForHelpResult");
  onIssueClose = __name((e) => {
    let t = ClassUtils.getParserAs(e, IssueCloseNotificationMessageParser);
    if (t == null) return;
    let r = t.messageText;
    if (r === "") {
      r = `\${help.cfh.closed.${CallForHelpManager.getCloseReasonKey(t.closeReason)}}`;
    }
    this._habboHelp?.windowManager?.alert("${mod.alert.title}", r, 0, null);
  }, "onIssueClose");
  static getCloseReasonKey(e) {
    return e === 1 ? "useless" : e === 2 ? "abusive" : "resolved";
  }
  deletePendingCallsForHelp() {
    this._habboHelp?.sendMessage(new DeletePendingCallsForHelpMessageComposer());
  }
};
