var CallForHelpManager = class CallForHelpManager {
  constructor(e) {
    this._habboHelp = e;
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
  set reportedUserId(e) {
    this._reportedUserId = e;
  }
  get reportedUserName() {
    return this._reportedUserName;
  }
  set reportedUserName(e) {
    this._reportedUserName = e;
  }
  get reportedRoomId() {
    return this._reportedRoomId;
  }
  set reportedRoomId(e) {
    this._reportedRoomId = e;
  }
  get reportedRoomName() {
    return this._reportedRoomName;
  }
  set reportedRoomName(e) {
    this._reportedRoomName = e;
  }
  get reportedExtraDataId() {
    return this._reportedExtraDataId;
  }
  set reportedExtraDataId(e) {
    this._reportedExtraDataId = e;
  }
  get reportedRoomObjectId() {
    return this._reportedRoomObjectId;
  }
  set reportedRoomObjectId(e) {
    this._reportedRoomObjectId = e;
  }
  get reportedGroupId() {
    return this._reportedGroupId;
  }
  set reportedGroupId(e) {
    this._reportedGroupId = e;
  }
  get reportedThreadId() {
    return this._reportedThreadId;
  }
  set reportedThreadId(e) {
    this._reportedThreadId = e;
  }
  get reportedMessageId() {
    return this._reportedMessageId;
  }
  set reportedMessageId(e) {
    this._reportedMessageId = e;
  }
  get chatReportController() {
    return this._chatReportController;
  }
  reportBully(e, t) {
    if (this._habboHelp?.guardiansEnabled) {
      this._reportedUserId = e;
      this._reportedRoomId = t;
      this._habboHelp.queryForGuideReportingStatus(5);
      return;
    }
    this.reportUser(e, HabboHelp.REPORT_TYPE_EMERGENCY, 123);
  }
  reportUser(e, t, r) {
    this._reportedUserId = e;
    this._reportedRoomId = -1;
    this._preselectedTopic = r;
    this._habboHelp?.queryForPendingCallsForHelp(t);
  }
  reportRoom(e, t, r) {
    this._reportedRoomId = e;
    this._reportedRoomName = t;
    this._reportedRoomDescription = r;
    this._reportedUserId = -1;
    this._habboHelp?.queryForPendingCallsForHelp(HabboHelp.REPORT_TYPE_ROOM);
  }
  reportThread(e, t) {
    this._reportedGroupId = e;
    this._reportedThreadId = t;
    this._habboHelp?.queryForPendingCallsForHelp(HabboHelp.REPORT_TYPE_THREAD);
  }
  reportMessage(e, t, r) {
    this._reportedGroupId = e;
    this._reportedThreadId = t;
    this._reportedMessageId = r;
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
  showEmergencyHelpRequest(e) {
    this.closeWindow();
    this._reportType = e;
    if (e === HabboHelp.REPORT_TYPE_BULLY) {
      this._window = this._habboHelp?.getXmlWindow("bully_report");
      if (this._window) {
        this._window.procedure = this.onBullyReportEvent;
      }
    } else if (((this._window = this._habboHelp?.getXmlWindow("emergency_help_request")), this._window != null)) {
      this._window.procedure = this.onEmergencyHelpRequestEvent;
      let s = this._window.findChildByName("help_message")?.widget;
      if (s) {
        s.maxChars = CallForHelpManager.FIELD_MAX_CHARS;
      }
    }
    this._window?.center();
    let t = this._window?.findChildByName("topic_selector");
    let r = t?.getSelectableByName(`${this._preselectedTopic}`);
    if (r) {
      t?.setSelected(r);
    }
    let a = t?.getSelectableByName("123");
    switch ((a != null && this._habboHelp?.guardiansEnabled && (a.visible = false), e)) {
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
    let r = this._window.findChildByName("room_panel");
    let a = this._window.findChildByName("user_panel");
    let s = e || t;
    this._window.findChildByName("submit_box_wide").visible = s;
    this._window.findChildByName("submit_box_narrow").visible = !s;
    this._window.findChildByName("separator").visible = s;
    if (r) {
      r.visible = t;
    }
    if (a) {
      a.visible = e;
    }
    if (t && r != null) {
      r.getListItemByName("room_name").caption = this._reportedRoomName ?? "";
      r.getListItemByName("room_description").caption = this._reportedRoomDescription ?? "";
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
    let e = this._window.findChildByName("user_list");
    let t = e?.getListItemAt(0);
    if (e == null || t == null) return;
    e.removeListItems();
    let r = 0;
    for (let a of this._habboHelp.userRegistry.getRegistry().getKeys()) {
      let s = this._habboHelp.userRegistry.getRegistry().getValue(a);
      if (s == null) continue;
      let o = t.clone();
      let d = s.userId === this._reportedUserId;
      o.name = `${s.userId}`;
      o.blend = d ? 1 : 0;
      o.procedure = this.onUserSelectEvent;
      o.findChildByName("user_name").caption = s.userName;
      o.findChildByName("room_name").id = s.roomId;
      if (d) {
        this._reportedRoomId = s.roomId;
      }
      o.findChildByName("room_name").caption =
        s.roomName !== ""
          ? (this._habboHelp.localization?.getLocalizationWithParams(
              "help.emergency.main.step.two.room.name",
              "",
              "room_name",
              s.roomName,
            ) ?? "")
          : "";
      (o.findChildByName("user_avatar")?.widget).figure = s.figure;
      e.addListItemAt(o, r);
      if (d) {
        r = 1;
      }
    }
  }
  refreshUserList() {
    let e = this._window?.findChildByName("user_list");
    if (e != null)
      for (let t = 0; t < e.numListItems; t++) {
        let r = e.getListItemAt(t);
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
    let e = this._window.findChildByName("topic_selector")?.getSelected();
    if (e != null) {
      this._selectedTopicId = Number(e.name);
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
