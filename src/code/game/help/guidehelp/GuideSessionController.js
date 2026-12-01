var GuideSessionController = class GuideSessionController {
  constructor(e) {
    this._guideHelp = e;
    let t = this._guideHelp?.habboHelp;
    this._handleHelpRequests = t?.getBoolean("guidetool.handle.help_requests") ?? false;
    this._handleChatReviews = t?.getBoolean("guidetool.handle.chat_reviews") ?? false;
    this._handleTourRequests = t?.getBoolean("guidetool.handle.tour_requests") ?? false;
    this._chatMsgTemplate = t?.getXmlWindow("chat_msg");
    this._chatMsgNotificationTemplate = t?.getXmlWindow("chat_msg_notification");
    this._chatMsgReminderTemplate = t?.getXmlWindow("chat_msg_reminder");
    t?.context?.displayObjectContainer_?.stage?.addEventListener(
      FlashMouseEvent.MOUSE_MOVE,
      this.onStageMouseMoveWhileDragging,
    );
    this._waitingAnimationTimer = setInterval(
      this.onWaitingAnimationTimer,
      GuideSessionController.WAITING_ANIMATION_INTERVAL_MS,
    );
    this._lastActivityTime = getTimer();
    this._idleCheckTimer = setInterval(this.onIdleCheckTimer, 5e3);
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionAttachedMessageEvent(this.onGuideSessionAttached),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionDetachedMessageEvent(this.onGuideSessionDetached),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionStartedMessageEvent(this.onGuideSessionStarted),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionEndedMessageEvent(this.onGuideSessionEnded),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionErrorMessageEvent(this.onGuideSessionError),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionMessageMessageEvent(this.onGuideSessionMessage),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionRequesterRoomMessageEvent(this.onGuideSessionRequesterRoom),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionInvitedToGuideRoomMessageEvent(this.onGuideSessionInvitedToGuideRoom),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionPartnerIsTypingMessageEvent(this.onGuideSessionPartnerIsTyping),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideOnDutyStatusMessageEvent(this.onGuideOnDutyStatus),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(new PerkAllowancesMessageEvent(this.onPerkAllowances));
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new ChatReviewSessionOfferedToGuideMessageEvent(this.onChatReviewSessionOfferedToGuide),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new ChatReviewSessionStartedMessageEvent(this.onChatReviewSessionStarted),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new ChatReviewSessionVotingStatusMessageEvent(this.onChatReviewSessionVotingStatus),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new ChatReviewSessionResultsMessageEvent(this.onChatReviewSessionResults),
    );
    t?.communicationManager?.addHabboConnectionMessageEvent(
      new ChatReviewSessionDetachedMessageEvent(this.onChatReviewSessionDetached),
    );
  }
  static {
    __name(this, "GuideSessionController");
  }
  static SYSTEM_MSG_CHAT = 0;
  static SYSTEM_MSG_NOTIFICATION = 1;
  static SYSTEM_MSG_REMINDER = 2;
  static CHAT_MSG_DEFAULT = 0;
  static CHAT_MSG_INVITE = 1;
  static CHAT_MSG_SYSTEM = 2;
  static CHAT_REVIEW_VOTE_NONE = -1;
  static CHAT_REVIEW_VOTE_OK = 0;
  static CHAT_REVIEW_VOTE_BAD = 1;
  static CHAT_REVIEW_VOTE_VERY_BAD = 2;
  static TYPING_TIMER_INTERVAL_MS = 3e3;
  static WAITING_ANIMATION_INTERVAL_MS = 500;
  static STATUS_KEYS = ["waiting", "ok", "bad", "very_bad", "refused", "searching"];
  static RESULT_KEYS = ["waiting", "ok", "bad", "very_bad", "inconclusive", "searching"];
  static STATUS_KEY_PREFIX = "${guide.bully.request.guide.results.outcome.";
  static STATUS_ICON_PREFIX = "help_chat_review_decision_";
  _sessionData = new GuideSessionData();
  _window = null;
  _reportWindow = null;
  _savedWindowPosition = new FlashPoint(120, 80);
  _onDuty = false;
  _resubmitRequested = false;
  _disposed = false;
  _handleHelpRequests;
  _handleChatReviews;
  _handleTourRequests;
  _chatMsgTemplate = null;
  _chatMsgNotificationTemplate = null;
  _chatMsgReminderTemplate = null;
  _typingTimer = null;
  _lastMessageTypedLength = 0;
  _lastTypingInfo = false;
  _waitingAnimationTimer = null;
  _waitingAnimations = [];
  _waitingAnimationFrame = 0;
  _idleCheckTimer = null;
  _lastActivityTime = 0;
  dispose() {
    if (!this._disposed) {
      if (this._idleCheckTimer != null) {
        clearInterval(this._idleCheckTimer);
        this._idleCheckTimer = null;
      }
      if (this._waitingAnimationTimer != null) {
        clearInterval(this._waitingAnimationTimer);
        this._waitingAnimationTimer = null;
      }
      this._waitingAnimations = [];
      this.stopTypingTimer();
      this.closeReportWindow();
      this.closeWindow();
      this._chatMsgTemplate?.dispose();
      this._chatMsgTemplate = null;
      this._chatMsgNotificationTemplate?.dispose();
      this._chatMsgNotificationTemplate = null;
      this._chatMsgReminderTemplate?.dispose();
      this._chatMsgReminderTemplate = null;
      this._guideHelp?.habboHelp.context?.displayObjectContainer_?.stage?.removeEventListener(
        FlashMouseEvent.MOUSE_MOVE,
        this.onStageMouseMoveWhileDragging,
      );
      this._guideHelp = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  createHelpRequest(e) {
    let t = this._guideHelp?.habboHelp;
    if (!(t == null || this._sessionData.isActiveSession())) {
      if (e === GuideTicketType.NEW_USER_TOUR || e === GuideTicketType.USER_TOUR) {
        this._sessionData.role = GuideSessionData.ROLE_USER;
        this._sessionData.activeWindow = GuideSessionStateEnum.USER_CREATE;
        this._sessionData.requestType = e;
        t.sendMessage(
          new GuideSessionCreateMessageComposer(
            e,
            t.localization?.getLocalization("guide.help.request.tour.description") ?? "",
          ),
        );
        return;
      }
      this.setStateUserCreateRequest(e);
    }
  }
  showGuideTool() {
    this._guideHelp?.habboHelp.sendMessage(
      new GuideSessionOnDutyUpdateMessageComposer(
        this._onDuty,
        this._handleTourRequests,
        this._handleHelpRequests,
        this._handleChatReviews,
      ),
    );
  }
  openReportWindow() {
    let e = this._guideHelp?.habboHelp;
    if (this._reportWindow != null || this._window == null || e == null) return;
    let t = e.windowManager?.getDesktop(0);
    this._reportWindow = e.getXmlWindow("report_window");
    if (this._reportWindow == null) return;
    this._reportWindow.procedure = this.onReportWindowEvent;
    this._reportWindow.x = Math.max(
      0,
      Math.min(
        (t?.width ?? this._reportWindow.width) - this._reportWindow.width,
        this._window.x + this._window.width + 10,
      ),
    );
    this._reportWindow.y = Math.max(0, this._window.y);
    let r = this.getInputWidget(this._reportWindow);
    if (r != null) {
      r.submitHandler = this;
    }
  }
  onInput(e, t) {
    if (t.length === 0) return;
    this._guideHelp?.habboHelp.sendMessage(new GuideSessionMessageMessageComposer(t));
    let r = e.widget;
    if (r != null) {
      r.message = "";
    }
    this.resetTypingTimer();
  }
  onGuideOnDutyStatus = __name((e) => {
    let t = ClassUtils.getParserAs(e, GuideOnDutyStatusMessageParser);
    if (t == null) return;
    let r = this._guideHelp?.habboHelp;
    this._onDuty = t.onDuty;
    r?.localization?.registerParameter("guide.help.guide.tool.guidesonduty", "amount", `${t.guidesOnDuty}`);
    r?.localization?.registerParameter("guide.help.guide.tool.helpersonduty", "amount", `${t.helpersOnDuty}`);
    r?.localization?.registerParameter("guide.help.guide.tool.guardiansonduty", "amount", `${t.guardiansOnDuty}`);
    this.setStateGuideTool();
  }, "onGuideOnDutyStatus");
  onGuideSessionAttached = __name((e) => {
    if (this._disposed) return;
    let t = e.getParser();
    if (t != null) {
      if (t.asGuide) {
        if (this._sessionData.isActiveGuideSession()) {
          this.setStateError();
          return;
        }
        this.setStateGuideAccept(t.helpRequestType, t.helpRequestDescription, t.roleSpecificWaitTime);
        return;
      }
      if (!this._sessionData.isActiveUserSession()) {
        this.setStateError();
        return;
      }
      this.setStateUserPendingRequest(t.helpRequestType, t.helpRequestDescription, t.roleSpecificWaitTime);
    }
  }, "onGuideSessionAttached");
  onGuideSessionStarted = __name((e) => {
    if (this._disposed) return;
    let t = ClassUtils.getParserAs(e, GuideSessionStartedMessageParser);
    if (t != null) {
      this._sessionData.userId = t.requesterUserId;
      this._sessionData.userName = t.requesterName;
      this._sessionData.userFigure = t.requesterFigure;
      this._sessionData.guideId = t.guideUserId;
      this._sessionData.guideName = t.guideName;
      this._sessionData.guideFigure = t.guideFigure;
      this._lastTypingInfo = false;
      if (this._sessionData.isActiveGuideSession()) {
        this.setStateGuideOngoing();
      } else {
        this.setStateUserOngoingRequest();
      }
    }
  }, "onGuideSessionStarted");
  onGuideSessionDetached = __name(() => {
    if (!this._disposed) {
      if (this._resubmitRequested) {
        let e = this._sessionData.requestType;
        let t = this._sessionData.requestDescription;
        this.resetSessionData();
        this.setStateUserCreateRequest(e, t);
        return;
      }
      if (
        this._sessionData.isActiveUserSession() &&
        this._sessionData.activeWindow === GuideSessionStateEnum.USER_FEEDBACK
      ) {
        this.setStateUserThanks();
        return;
      }
      this.setStateClosed(true);
    }
  }, "onGuideSessionDetached");
  onGuideSessionEnded = __name((e) => {
    if (this._disposed) return;
    let t = ClassUtils.getParserAs(e, GuideSessionEndedMessageParser);
    if (t != null) {
      if (this._sessionData.isActiveGuideSession()) {
        this.setStateGuideClosed(t.endReason);
        return;
      }
      if (t.endReason === GuideSessionData.END_REASON_DISCONNECTED) {
        this.setStateUserGuideDisconnected();
      } else {
        this.setStateUserFeedback();
      }
    }
  }, "onGuideSessionEnded");
  onGuideSessionError = __name((e) => {
    if (this._disposed) return;
    let t = ClassUtils.getParserAs(e, GuideSessionErrorMessageParser);
    if (t != null)
      switch (t.errorCode) {
        case GuideSessionErrorMessageParser.ERROR_GUIDES_REJECT:
          this.setStateRejected();
          break;
        case GuideSessionErrorMessageParser.ERROR_NOT_ENOUGH_GUIDES:
        case GuideSessionErrorMessageParser.ERROR_NOT_ENOUGH_VOTES:
          this.setStateClosedWithNotification("guide.bully.request.error.not_enough_guardians");
          break;
        default:
          this.setStateError();
          break;
      }
  }, "onGuideSessionError");
  onGuideSessionMessage = __name((e) => {
    if (this._disposed) return;
    let t = ClassUtils.getParserAs(e, GuideSessionMessageMessageParser);
    if (t == null || this._window == null || !this._sessionData.isOnGoingSession()) return;
    let r = this._sessionData.userName;
    let a = this._sessionData.userFigure;
    if (t.senderId === this._sessionData.guideId) {
      r = this._sessionData.guideName;
      a = this._sessionData.guideFigure;
    }
    let s = true;
    if (
      (this._sessionData.isActiveGuideSession() && this._sessionData.guideId === t.senderId) ||
      (!this._sessionData.isActiveGuideSession() && this._sessionData.userId === t.senderId)
    ) {
      s = false;
    }
    this.addChatMessage(t.senderId, r, a, t.chatMessage, s);
  }, "onGuideSessionMessage");
  onGuideSessionRequesterRoom = __name((e) => {
    if (this._disposed || !this._sessionData.isOnGoingSession()) return;
    let t = ClassUtils.getParserAs(e, GuideSessionRequesterRoomMessageParser);
    if (t == null) return;
    let r = t.getRequesterRoomId();
    if (r > 0) {
      this._guideHelp?.habboHelp.roomSessionManager?.gotoRoom(r);
      return;
    }
    this.addChatMessage(
      this._sessionData.guideId,
      this._sessionData.guideName,
      this._sessionData.guideFigure,
      this._guideHelp?.habboHelp.localization?.getLocalization(
        "guide.help.request.guide.ongoing.user.not.in.room.error",
        "",
      ) ?? "",
      false,
      GuideSessionController.CHAT_MSG_SYSTEM,
    );
  }, "onGuideSessionRequesterRoom");
  onGuideSessionInvitedToGuideRoom = __name((e) => {
    if (this._disposed || this._window == null || !this._sessionData.isOnGoingSession()) return;
    let t = e.parser;
    let r = t.getRoomName();
    let a = t.getRoomId();
    if (this._sessionData.isActiveGuideSession()) {
      this.addSystemMessage(
        GuideSessionController.SYSTEM_MSG_CHAT,
        a > 0
          ? (this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
              "guide.help.request.guide.ongoing.error.invite.success",
              "",
              "name",
              this._sessionData.userName,
            ) ?? "")
          : (this._guideHelp?.habboHelp.localization?.getLocalization(
              "guide.help.request.guide.ongoing.error.invite.failed",
              "",
            ) ?? ""),
      );
      return;
    }
    if (a > 0) {
      this.addChatMessage(
        this._sessionData.guideId,
        this._sessionData.guideName,
        this._sessionData.guideFigure,
        this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
          "guide.help.request.user.ongoing.visit.guide.request.message",
          "",
          "name",
          this._sessionData.guideName,
          "roomname",
          r,
        ) ?? "",
        true,
        GuideSessionController.CHAT_MSG_INVITE,
        a,
      );
    }
  }, "onGuideSessionInvitedToGuideRoom");
  onGuideSessionPartnerIsTyping = __name((e) => {
    let t = ClassUtils.getParserAs(e, GuideSessionPartnerIsTypingMessageParser);
    if (t != null) {
      this.displayPartnerIsTypingMessage(t.isTyping);
    }
  }, "onGuideSessionPartnerIsTyping");
  onPerkAllowances = __name((e) => {
    if (this._sessionData.activeWindow === GuideSessionStateEnum.GUIDE_TOOL) {
      if (!(ClassUtils.getParserAs(e, PerkAllowancesMessageParser)?.isPerkAllowed(PerkEnum.USE_GUIDE_TOOL) ?? true)) {
        if (this._onDuty) {
          this.setOnDuty(false);
          this._guideHelp?.habboHelp.sendMessage(
            new GuideSessionOnDutyUpdateMessageComposer(false, false, false, false),
          );
        }
        this.setStateClosed(false);
      }
    }
  }, "onPerkAllowances");
  onChatReviewSessionOfferedToGuide = __name((e) => {
    let t = ClassUtils.getParserAs(e, ChatReviewSessionOfferedToGuideMessageParser);
    if (t != null) {
      this.setStateGuardianChatReviewAccept(t.acceptanceTimeout);
    }
  }, "onChatReviewSessionOfferedToGuide");
  onChatReviewSessionStarted = __name((e) => {
    let t = ClassUtils.getParserAs(e, ChatReviewSessionStartedMessageParser);
    if (t != null) {
      this.openGuardianChatReviewVote(t.votingTimeout, t.chatRecord ?? "");
    }
  }, "onChatReviewSessionStarted");
  onChatReviewSessionVotingStatus = __name((e) => {
    let t = ClassUtils.getParserAs(e, ChatReviewSessionVotingStatusMessageParser);
    if (t != null && this._sessionData.activeWindow === GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_WAIT_FOR_RESULTS) {
      this.showStatus(this._window?.findChildByName("results"), t.status ?? []);
    }
  }, "onChatReviewSessionVotingStatus");
  onChatReviewSessionResults = __name((e) => {
    let t = ClassUtils.getParserAs(e, ChatReviewSessionResultsMessageParser);
    if (t != null) {
      this.setStateGuardianChatReviewResults(t.winningVoteCode, t.ownVoteCode, t.finalStatus ?? []);
    }
  }, "onChatReviewSessionResults");
  onChatReviewSessionDetached = __name(() => {
    this.setStateClosed(true);
  }, "onChatReviewSessionDetached");
  setStateGuideTool() {
    if (
      !this._sessionData.isActiveSession() &&
      ((this._sessionData.activeWindow = GuideSessionStateEnum.GUIDE_TOOL),
      this.openWindow(this.onGuideToolEvent, true),
      this.setOnDutyStatus(this._onDuty),
      this.setCheckBoxValue("handle_guardian_tickets", this._handleChatReviews),
      this.setCheckBoxValue("handle_helper_tickets", this._handleHelpRequests),
      this.setCheckBoxValue("handle_guide_tickets", this._handleTourRequests),
      !(this._guideHelp?.habboHelp.sessionDataManager?.isPerkAllowed(PerkEnum.JUDGE_CHAT_REVIEWS) ?? true))
    ) {
      let t = this._window?.findChildByName("list")?.getListItemByName("handle_selection_container");
      let r = t?.findChildByName("handle_guardian_tickets");
      let a = t?.findChildByName("selection_separator");
      r?.dispose();
      if (a != null) {
        a.y -= 17;
      }
      if (t != null) {
        t.height -= 17;
      }
    }
  }
  setStateUserCreateRequest(e, t = "") {
    if (this._sessionData.isActiveSession()) return;
    this._sessionData.role = GuideSessionData.ROLE_USER;
    this._sessionData.activeWindow = GuideSessionStateEnum.USER_CREATE;
    this._sessionData.requestType = e;
    this.openWindow(this.onUserCreateEvent, true);
    let r = this.getInputWidget();
    if (r != null) {
      r.maxChars = this._guideHelp?.habboHelp.getInteger("guide.help.request.max.description.length", 255) ?? 255;
      r.message = t;
    }
  }
  setStateUserPendingRequest(e, t, r) {
    if (!this._sessionData.isActiveUserSession()) return;
    this._sessionData.role = GuideSessionData.ROLE_USER;
    this._sessionData.requestType = e;
    this._sessionData.requestDescription = t;
    this._sessionData.activeWindow = GuideSessionStateEnum.USER_PENDING;
    this.openWindow(this.onUserPendingEvent, false);
    this.setCaption("request_type", this.getRequestTypeCaption(e));
    this.setCaption("request_description", t);
    let a =
      this._guideHelp?.habboHelp.localization != null
        ? FriendlyTime.getFriendlyTime(this._guideHelp.habboHelp.localization, r)
        : `${r}`;
    this.setCaption(
      "waiting_time",
      this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
        "guide.help.request.user.pending.info.waiting",
        "",
        "waitingtime",
        a,
      ) ?? "",
    );
  }
  setStateUserOngoingRequest() {
    if (!this._sessionData.isActiveUserSession()) return;
    this._sessionData.activeWindow = GuideSessionStateEnum.USER_ONGOING;
    this.openWindow(this.onUserOngoingEvent, false);
    this.addSystemMessage(
      GuideSessionController.SYSTEM_MSG_NOTIFICATION,
      this._guideHelp?.habboHelp.localization?.getLocalization("guide.help.requester.disclaimer", "") ?? "",
    );
    if (
      this._sessionData.requestType === GuideTicketType.NEW_USER_TOUR ||
      this._sessionData.requestType === GuideTicketType.USER_TOUR
    ) {
      this.addSystemMessage(
        GuideSessionController.SYSTEM_MSG_REMINDER,
        this._guideHelp?.habboHelp.localization?.getLocalization("guide.help.request.tour.reminder", "") ?? "",
      );
    } else {
      this.addChatMessage(
        this._sessionData.userId,
        this._sessionData.userName,
        this._sessionData.userFigure,
        this._sessionData.requestDescription,
        false,
        GuideSessionController.CHAT_MSG_SYSTEM,
      );
    }
    if (this._window != null) {
      this._window.caption =
        this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
          "guide.help.request.user.ongoing.title",
          "",
          "name",
          this._sessionData.guideName,
        ) ?? "";
    }
    this.setCaption("guide_name_link", this._sessionData.guideName);
    let e = this.getInputWidget();
    if (e != null) {
      e.submitHandler = this;
      e.emptyMessage =
        this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
          "guide.help.request.user.ongoing.input.help",
          "",
          "name",
          this._sessionData.guideName,
        ) ?? "";
      e.maxChars = this._guideHelp?.habboHelp.getInteger("guide.help.request.max.chat.message.length", 150) ?? 150;
    }
  }
  setStateGuideAccept(e, t, r) {
    if (!(!this._onDuty || this._sessionData.isActiveSession())) {
      this._sessionData.role = GuideSessionData.ROLE_GUIDE;
      this._sessionData.requestType = e;
      this._sessionData.requestDescription = t;
      this._sessionData.activeWindow = GuideSessionStateEnum.GUIDE_ACCEPT;
      this.openWindow(this.onGuideAcceptEvent, false);
      this._guideHelp?.habboHelp.soundManager?.playSound(HabboSoundTypesEnum.SOUND_GUIDE_REQUEST);
      if (e === GuideTicketType.USER_TOUR || e === GuideTicketType.NEW_USER_TOUR) {
        let a = this._window?.findChildByName("frank_greeting");
        let s = this._window?.findChildByName("request_title");
        let o = this._window?.findChildByName("request_type");
        let d = this._window?.findChildByName("request_description_wrapper");
        let c = this._window?.findChildByName("request_description");
        let f = this._window?.findChildByName("itemlist");
        let l = this._window?.findChildByName("border");
        let b = this._window?.findChildByName("skip_link");
        if (a != null) {
          a.visible = true;
        }
        if (s != null) {
          s.caption = "${guide.help.request.guide.accept.tour_request.title}";
        }
        o?.dispose();
        if (f != null && d != null && c != null) {
          f.addListItemAt(c, f.getListItemIndex(d));
          f.removeListItem(d);
          c.x = s?.x ?? c.x;
          c.margins.top = 10;
          c.caption = t;
          let _ = f.height;
          let u = b?.bottom ?? _;
          f.height = u;
          if (l != null) {
            l.height += u - _;
          }
          if (this._window != null) {
            this._window.height += u - _ + 40;
          }
        }
      } else {
        this.setCaption("request_type", this.getRequestTypeCaption(e));
        this.setCaption("request_description", t);
      }
      this.setCountdown(r);
    }
  }
  setStateGuideOngoing() {
    if (!this._onDuty || !this._sessionData.isActiveGuideSession()) return;
    this._sessionData.activeWindow = GuideSessionStateEnum.GUIDE_ONGOING;
    this.openWindow(this.onGuideOngoingEvent, false);
    this.addChatMessage(
      this._sessionData.userId,
      this._sessionData.userName,
      this._sessionData.userFigure,
      this._sessionData.requestDescription,
      true,
      GuideSessionController.CHAT_MSG_SYSTEM,
    );
    if (this._window != null) {
      this._window.caption =
        this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
          "guide.help.request.guide.ongoing.title",
          "",
          "name",
          this._sessionData.userName,
        ) ?? "";
    }
    let e = this.getInputWidget();
    if (e != null) {
      e.submitHandler = this;
      e.emptyMessage =
        this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
          "guide.help.request.guide.ongoing.input.empty",
          "",
          "name",
          this._sessionData.userName,
        ) ?? "";
      e.maxChars = this._guideHelp?.habboHelp.getInteger("guide.help.request.max.chat.message.length", 150) ?? 150;
    }
    if (
      this._sessionData.requestType === GuideTicketType.USER_TOUR ||
      this._sessionData.requestType === GuideTicketType.NEW_USER_TOUR
    ) {
      let t = "${guide.help.request.join.room.title}";
      let r =
        this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
          "guide.help.request.join.room.summary",
          "",
          "name",
          this._sessionData.userName,
        ) ?? "";
      this._guideHelp?.habboHelp.windowManager?.confirm(t, r, 0, (a, s) => {
        a.dispose();
        if (s.type === WindowEvent.WINDOW_EVENT_OK) {
          this._guideHelp?.habboHelp.sendMessage(new GuideSessionGetRequesterRoomMessageComposer());
        }
      });
    }
  }
  setStateUserFeedback() {
    if (this._sessionData.isActiveUserSession()) {
      this._sessionData.activeWindow = GuideSessionStateEnum.USER_FEEDBACK;
      this.openWindow(this.onUserFeedbackEvent, false);
      this.setCaption("guide_name_link", this._sessionData.guideName);
    }
  }
  setStateUserThanks() {
    if (this._sessionData.isActiveUserSession()) {
      this._sessionData.activeWindow = GuideSessionStateEnum.USER_THANKS;
      this.openWindow(this.onUserThanksEvent, true);
    }
  }
  setStateUserGuideDisconnected() {
    if (this._sessionData.isActiveUserSession()) {
      this._sessionData.activeWindow = GuideSessionStateEnum.USER_GUIDE_DISCONNECTED;
      this.openWindow(this.onUserGuideDisconnected, true);
      this.setCaption("guide_name_link", this._sessionData.guideName);
    }
  }
  setStateGuideClosed(e) {
    if (!this._onDuty || !this._sessionData.isActiveGuideSession()) return;
    this._sessionData.activeWindow = GuideSessionStateEnum.GUIDE_CLOSED;
    this.openWindow(this.onGuideClosedEvent, true);
    this.setCaption(
      "close_reason",
      e === GuideSessionData.END_REASON_DISCONNECTED || e === GuideSessionData.END_REASON_USER_CLOSED
        ? (this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
            "guide.help.request.guide.closed.reason.other",
            "",
            "name",
            this._sessionData.userName,
          ) ?? "")
        : (this._guideHelp?.habboHelp.localization?.getLocalization("guide.help.request.guide.closed.reason.you", "") ??
            ""),
    );
    this.setCaption(
      "report_link",
      this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
        "guide.help.request.guide.closed.report.link",
        "",
        "name",
        this._sessionData.userName,
      ) ?? "",
    );
    let t = this._window?.findChildByName("requester_avatar")?.widget;
    if (t != null) {
      t.figure = this._sessionData.userFigure;
    }
  }
  setStateGuardianChatReviewAccept(e) {
    this._sessionData.activeWindow = GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_ACCEPT;
    this.openWindow(this.onGuardianChatReviewAcceptEvent, false);
    this._guideHelp?.habboHelp.soundManager?.playSound(HabboSoundTypesEnum.SOUND_GUIDE_REQUEST);
    this.setCountdown(e);
  }
  openGuardianChatReviewVote(e, t) {
    this._sessionData.activeWindow = GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_VOTE;
    this.openWindow(this.onGuardianChatReviewVoteEvent, false);
    this.setCountdown(e);
    this.setStateGuardianChatReviewVote(t);
  }
  setStateGuardianChatReviewWaitForOtherVoters() {
    this._sessionData.activeWindow = GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_WAIT_FOR_VOTERS;
    this.openWindow(this.onGuardianChatReviewWaitForOtherVotersEvent, false);
    this.startWaitingAnimation(this._window?.findChildByName("waiting_animation"), "help_chat_review_progress_big", 4);
  }
  setStateGuardianChatReviewWaitForResults(e) {
    this._sessionData.activeWindow = GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_WAIT_FOR_RESULTS;
    this.openWindow(this.onGuardianChatReviewWaitForResultsEvent, true);
    this.showOwnVote(e);
  }
  setStateGuardianChatReviewResults(e, t, r) {
    this._sessionData.activeWindow = GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_RESULTS;
    this.openWindow(this.onGuardianChatReviewResultsEvent, true);
    let a = GuideSessionController.statusFromVote(e);
    this.setCaption(
      "result_text",
      `${GuideSessionController.STATUS_KEY_PREFIX}${GuideSessionController.RESULT_KEYS[a]}}`,
    );
    let s = this._window?.findChildByName("result_image");
    if (s != null) {
      s.assetUri = `${GuideSessionController.STATUS_ICON_PREFIX}${GuideSessionController.STATUS_KEYS[a]}`;
    }
    this.showOwnVote(t);
    this.showStatus(this._window?.findChildByName("results"), r);
  }
  setStateClosedWithNotification(e) {
    this._guideHelp?.habboHelp.windowManager?.simpleAlert(`\${${e}.title}`, `\${${e}.heading}`, `\${${e}.message}`);
    this.setStateClosed(true);
  }
  setStateError() {
    this.setOnDuty(false);
    this._sessionData.activeWindow = GuideSessionStateEnum.ERROR;
    this.openWindow(this.onErrorWindowEvent, true);
  }
  setStateRejected() {
    this.setOnDuty(false);
    this._sessionData.activeWindow = GuideSessionStateEnum.REJECTED;
    this.openWindow(this.onRejectedWindowEvent, true);
    if (
      this._sessionData.requestType === GuideTicketType.NEW_USER_TOUR ||
      this._sessionData.requestType === GuideTicketType.USER_TOUR
    ) {
      if (this._window) {
        this._window.caption = "${guide.help.request.no_tour_guides.title}";
      }
      this.setCaption("heading", "${guide.help.request.no_tour_guides.heading}");
      this.setCaption("message", "${guide.help.request.no_tour_guides.message}");
    }
  }
  setStateClosed(e) {
    this.resetSessionData();
    this.closeWindow();
    if (
      this._onDuty &&
      !(this._guideHelp?.habboHelp.sessionDataManager?.isPerkAllowed(PerkEnum.USE_GUIDE_TOOL) ?? true)
    ) {
      this.setOnDuty(false);
    }
    if (e && this._onDuty) {
      this.setStateGuideTool();
    }
  }
  onGuideToolEvent = __name((e, t) => {
    if (!(this.disposed || this._window == null || this._window.name !== GuideSessionStateEnum.GUIDE_TOOL))
      switch (t.name) {
        case "header_button_close":
          if (e.type === WindowMouseEvent.CLICK) {
            this.setStateClosed(false);
          }
          break;
        case "helper_group_link":
          if (e.type === WindowMouseEvent.CLICK) {
            let r = this._guideHelp?.habboHelp.getInteger("guide.help.alpha.groupid", 0) ?? 0;
            if (r > 0) {
              this._guideHelp?.habboHelp.sendMessage(new GetHabboGroupDetailsMessageComposer(r, true));
              this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_groupProfile`);
            }
          }
          break;
        case "guide_forum_link":
          if (e.type === WindowMouseEvent.CLICK) {
            let r = this._guideHelp?.habboHelp.getInteger("guide.help.alpha.groupid", 0) ?? 0;
            if (r > 0) {
              let a = this._guideHelp?.habboHelp.getProperty("group.homepage.url") ?? "";
              a = a.replace("%groupid%", `${r}`);
              HabboWebTools.openWebPage(a, "habboMain");
              this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_groupForum`);
            }
          }
          break;
        case "guide_tool_duty":
          switch (e.type) {
            case WindowEvent.WINDOW_EVENT_SELECTED: {
              this.setOnDutyStatus(true);
              this._handleHelpRequests = this._window.findChildByName("handle_helper_tickets")?.isSelected ?? false;
              this._handleChatReviews = this._window.findChildByName("handle_guardian_tickets")?.isSelected ?? false;
              this._handleTourRequests = this._window.findChildByName("handle_guide_tickets")?.isSelected ?? false;
              if (!this._handleHelpRequests && !this._handleChatReviews && !this._handleTourRequests) {
                this._guideHelp?.habboHelp.windowManager?.simpleAlert(
                  "${guide.help.guide.tool.noqueueselected.caption}",
                  "${guide.help.guide.tool.noqueueselected.subtitle}",
                  "${guide.help.guide.tool.noqueueselected.message}",
                );
                this.setOnDutyStatus(false);
                return;
              }
              this._guideHelp?.habboHelp.sendMessage(
                new GuideSessionOnDutyUpdateMessageComposer(
                  true,
                  this._handleTourRequests,
                  this._handleHelpRequests,
                  this._handleChatReviews,
                ),
              );
              this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_onDuty`);
              break;
            }
            case WindowEvent.WINDOW_EVENT_UNSELECTED:
              this.setOnDutyStatus(false);
              this._guideHelp?.habboHelp.sendMessage(
                new GuideSessionOnDutyUpdateMessageComposer(false, false, false, false),
              );
              this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_offDuty`);
              break;
          }
          break;
        case "guide_tool_talent":
          if (
            e.type === WindowMouseEvent.CLICK &&
            (this._guideHelp?.habboHelp.getBoolean("talent.track.enabled") ?? false)
          ) {
            this._guideHelp?.habboHelp.tracking?.trackTalentTrackOpen(TalentEnum.HELPER, "guidetool");
            this._guideHelp?.habboHelp.sendMessage(new GetTalentTrackMessageComposer(TalentEnum.HELPER));
            this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_talent`);
          }
          break;
      }
  }, "onGuideToolEvent");
  onUserCreateEvent = __name((e, t) => {
    let r = this._guideHelp?.habboHelp;
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.USER_CREATE ||
      e.type !== WindowMouseEvent.CLICK ||
      r == null
    ))
      switch (t.name) {
        case "create_button": {
          let a = StringUtil.trim(this.getInputWidget()?.message ?? "");
          if (a.length < r.getInteger("guide.help.request.min.description.length", 15)) {
            let s = this._window.findChildByName("create_error");
            if (s != null) {
              s.visible = true;
            }
            this._window.findChildByName("list")?.arrangeListItems();
            return;
          }
          r.sendMessage(new GuideSessionCreateMessageComposer(this._sessionData.requestType, a));
          r.trackGoogle("guideHelp", `${this._window.name}_clickCreate`);
          this.closeWindow();
          break;
        }
        case "header_button_close":
        case "cancel_link":
          r.trackGoogle("guideHelp", `${this._window.name}_clickCancel`);
          this.setStateClosed(true);
          break;
      }
  }, "onUserCreateEvent");
  onGuideAcceptEvent = __name((e, t) => {
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.GUIDE_ACCEPT ||
      e.type !== WindowMouseEvent.CLICK
    ))
      switch (t.name) {
        case "accept_button":
          this._guideHelp?.habboHelp.sendMessage(new GuideSessionGuideDecidesMessageComposer(true));
          this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickAccept`);
          this.closeWindow();
          break;
        case "skip_link":
          this._guideHelp?.habboHelp.sendMessage(new GuideSessionGuideDecidesMessageComposer(false));
          this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickSkip`);
          this.closeWindow();
          break;
      }
  }, "onGuideAcceptEvent");
  onGuideOngoingEvent = __name((e, t) => {
    let r = this._guideHelp?.habboHelp;
    if (!(
      this.disposed ||
      e.type !== WindowMouseEvent.CLICK ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.GUIDE_ONGOING ||
      r == null
    ))
      switch (t.name) {
        case "visit_button":
          r.sendMessage(new GuideSessionGetRequesterRoomMessageComposer());
          r.trackGoogle("guideHelp", `${this._window.name}_clickVisit`);
          break;
        case "invite_button":
          r.sendMessage(new GuideSessionInviteRequesterMessageComposer());
          r.trackGoogle("guideHelp", `${this._window.name}_clickInvite`);
          break;
        case "report_link":
          this.tryOpeningReportWindow();
          r.trackGoogle("guideHelp", `${this._window.name}_clickReport`);
          break;
        case "close_link":
          r.sendMessage(new GuideSessionResolvedMessageComposer());
          r.trackGoogle("guideHelp", `${this._window.name}_clickClose`);
          this.closeWindow();
          break;
      }
  }, "onGuideOngoingEvent");
  onUserOngoingEvent = __name((e, t) => {
    let r = this._guideHelp?.habboHelp;
    if (!(
      this.disposed ||
      e.type !== WindowMouseEvent.CLICK ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.USER_ONGOING ||
      r == null
    ))
      switch (t.name) {
        case "guide_name_link":
          r.sendMessage(new GetExtendedProfileMessageComposer(this._sessionData.guideId));
          r.trackGoogle("guideHelp", `${this._window.name}_clickProfile`);
          break;
        case "report_guide_link":
          this.tryOpeningReportWindow();
          r.trackGoogle("guideHelp", `${this._window.name}_clickReport`);
          break;
        case "close_link":
          r.sendMessage(new GuideSessionResolvedMessageComposer());
          r.trackGoogle("guideHelp", `${this._window.name}_clickClose`);
          this.closeWindow();
          break;
      }
  }, "onUserOngoingEvent");
  onUserPendingEvent = __name((e, t) => {
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.USER_PENDING ||
      e.type !== WindowMouseEvent.CLICK
    )) {
      if (t.name === "cancel_button") {
        this._guideHelp?.habboHelp.sendMessage(new GuideSessionRequesterCancelsMessageComposer());
        this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickCancel`);
        this.closeWindow();
      }
    }
  }, "onUserPendingEvent");
  onGuideClosedEvent = __name((e, t) => {
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.GUIDE_CLOSED ||
      e.type !== WindowMouseEvent.CLICK
    ))
      switch (t.name) {
        case "close_button":
        case "header_button_close":
          this._guideHelp?.habboHelp.sendMessage(new GuideSessionFeedbackMessageComposer(true));
          this.closeWindow();
          break;
        case "report_link":
          this.tryOpeningReportWindow();
          this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickReport`);
          break;
      }
  }, "onGuideClosedEvent");
  onUserFeedbackEvent = __name((e, t) => {
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.USER_FEEDBACK ||
      e.type !== WindowMouseEvent.CLICK
    ))
      switch (t.name) {
        case "guide_name_link":
          this._guideHelp?.habboHelp.sendMessage(new GetExtendedProfileMessageComposer(this._sessionData.guideId));
          this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickProfile`);
          break;
        case "report_guide_link":
          this.tryOpeningReportWindow();
          this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickReport`);
          break;
        case "positive_button":
          this._guideHelp?.habboHelp.sendMessage(new GuideSessionFeedbackMessageComposer(true));
          this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickPositiveFeedback`);
          this.closeWindow();
          break;
        case "negative_button":
          this._guideHelp?.habboHelp.sendMessage(new GuideSessionFeedbackMessageComposer(false));
          this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickNegativeFeedback`);
          this.closeWindow();
          break;
      }
  }, "onUserFeedbackEvent");
  onUserGuideDisconnected = __name((e, t) => {
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.USER_GUIDE_DISCONNECTED ||
      e.type !== WindowMouseEvent.CLICK
    ))
      switch (t.name) {
        case "header_button_close":
          this._guideHelp?.habboHelp.sendMessage(new GuideSessionFeedbackMessageComposer(false));
          this.closeWindow();
          break;
        case "guide_name_link":
          this._guideHelp?.habboHelp.sendMessage(new GetExtendedProfileMessageComposer(this._sessionData.guideId));
          this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickProfile`);
          break;
        case "report_guide_link":
          this.tryOpeningReportWindow();
          this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickReport`);
          break;
        case "resubmit_button":
          this._resubmitRequested = true;
          this._guideHelp?.habboHelp.sendMessage(new GuideSessionFeedbackMessageComposer(false));
          this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickResubmit`);
          this.closeWindow();
          break;
      }
  }, "onUserGuideDisconnected");
  onUserThanksEvent = __name((e, t) => {
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.USER_THANKS ||
      e.type !== WindowMouseEvent.CLICK
    ))
      switch (t.name) {
        case "header_button_close":
        case "close_button":
          this.setStateClosed(false);
          break;
      }
  }, "onUserThanksEvent");
  onClosableWindowEvent = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._window == null)) {
      if (t.name === "header_button_close" || t.name === "close_button") {
        this.setStateClosed(true);
      }
    }
  }, "onClosableWindowEvent");
  onErrorWindowEvent = __name((e, t) => {
    if (!(
      e.type !== WindowMouseEvent.CLICK ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.ERROR
    )) {
      if (t.name === "header_button_close" || t.name === "close_button") {
        this.setStateClosed(true);
      }
    }
  }, "onErrorWindowEvent");
  onRejectedWindowEvent = __name((e, t) => {
    if (!(
      e.type !== WindowMouseEvent.CLICK ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.REJECTED
    )) {
      if (t.name === "header_button_close" || t.name === "close_button") {
        this.setStateClosed(true);
      }
    }
  }, "onRejectedWindowEvent");
  onGuardianChatReviewAcceptEvent = __name((e, t) => {
    if (!(this.disposed || this._window == null || e.type !== WindowMouseEvent.CLICK))
      switch (t.name) {
        case "skip_link":
          this._guideHelp?.habboHelp.sendMessage(new ChatReviewGuideDecidesOnOfferMessageComposer(false));
          this.setStateClosed(true);
          break;
        case "accept_button":
          this._guideHelp?.habboHelp.sendMessage(new ChatReviewGuideDecidesOnOfferMessageComposer(true));
          this.setStateGuardianChatReviewWaitForOtherVoters();
          break;
      }
  }, "onGuardianChatReviewAcceptEvent");
  onGuardianChatReviewVoteEvent = __name((e, t) => {
    if (!(this.disposed || this._window == null)) {
      if (e.type === WindowMouseEvent.CLICK) {
        switch (t.name) {
          case "close_link":
            this._guideHelp?.habboHelp.sendMessage(new ChatReviewGuideDetachedMessageComposer());
            this.setStateClosed(true);
            break;
          case "vote_ok":
            this._guideHelp?.habboHelp.sendMessage(
              new ChatReviewGuideVoteMessageComposer(GuideSessionController.CHAT_REVIEW_VOTE_OK),
            );
            this.setStateGuardianChatReviewWaitForResults(GuideSessionController.CHAT_REVIEW_VOTE_OK);
            break;
          case "vote_bad":
            this._guideHelp?.habboHelp.sendMessage(
              new ChatReviewGuideVoteMessageComposer(GuideSessionController.CHAT_REVIEW_VOTE_BAD),
            );
            this.setStateGuardianChatReviewWaitForResults(GuideSessionController.CHAT_REVIEW_VOTE_BAD);
            break;
          case "vote_very_bad":
            this._guideHelp?.habboHelp.sendMessage(
              new ChatReviewGuideVoteMessageComposer(GuideSessionController.CHAT_REVIEW_VOTE_VERY_BAD),
            );
            this.setStateGuardianChatReviewWaitForResults(GuideSessionController.CHAT_REVIEW_VOTE_VERY_BAD);
            break;
        }
        return;
      }
      if (t.type === WindowType.WINDOW_TYPE_REGION && t.name.startsWith("vote_")) {
        let r = t.name.substring(5);
        let a = t;
        let s = `help_chat_review_vote_${r}`;
        let o = a.getChildAt(0);
        if (o == null) return;
        switch (e.type) {
          case WindowMouseEvent.OVER:
            o.id |= 1;
            break;
          case WindowMouseEvent.OUT:
            o.id &= -2;
            break;
          case WindowMouseEvent.DOWN:
            o.id |= 2;
            break;
          case WindowMouseEvent.UP:
          case WindowMouseEvent.UP_OUTSIDE:
            o.id &= -3;
            break;
        }
        switch (o.id) {
          case 1:
            o.assetUri = `${s}_over`;
            break;
          case 3:
            o.assetUri = `${s}_down`;
            break;
          default:
            o.assetUri = s;
            break;
        }
      }
    }
  }, "onGuardianChatReviewVoteEvent");
  onGuardianChatReviewWaitForOtherVotersEvent = __name((e, t) => {
    if (!(this.disposed || this._window == null || e.type !== WindowMouseEvent.CLICK)) {
      if (t.name === "close_link") {
        this._guideHelp?.habboHelp.sendMessage(new ChatReviewGuideDetachedMessageComposer());
        this.setStateClosed(true);
      }
    }
  }, "onGuardianChatReviewWaitForOtherVotersEvent");
  onGuardianChatReviewWaitForResultsEvent = __name((e, t) => {
    if (!(this.disposed || this._window == null || e.type !== WindowMouseEvent.CLICK)) {
      if (t.name === "close_button" || t.name === "header_button_close") {
        this._guideHelp?.habboHelp.sendMessage(new ChatReviewGuideDetachedMessageComposer());
        this.setStateClosed(true);
      }
    }
  }, "onGuardianChatReviewWaitForResultsEvent");
  onGuardianChatReviewResultsEvent = __name((e, t) => {
    if (!(this.disposed || this._window == null || e.type !== WindowMouseEvent.CLICK)) {
      if (t.name === "close_button" || t.name === "header_button_close") {
        this._guideHelp?.habboHelp.sendMessage(new ChatReviewGuideDetachedMessageComposer());
        this.setStateClosed(true);
      }
    }
  }, "onGuardianChatReviewResultsEvent");
  onReportWindowEvent = __name((e, t) => {
    let r = this._guideHelp?.habboHelp;
    if (!(e.type !== WindowMouseEvent.CLICK || this._reportWindow == null || r == null))
      switch (t.name) {
        case "header_button_close":
        case "cancel_link":
          r.trackGoogle("guideHelp", `${this._reportWindow.name}_clickClose`);
          this.closeReportWindow();
          break;
        case "submit_button": {
          let s = this.getInputWidget(this._reportWindow)?.message ?? "";
          if (s.length === 0) {
            let o = this._reportWindow.findChildByName("report_error");
            if (o != null) {
              o.visible = true;
            }
            this._reportWindow.findChildByName("list")?.arrangeListItems();
            return;
          }
          r.sendMessage(new GuideSessionReportMessageComposer(s));
          r.trackGoogle("guideHelp", `${this._reportWindow.name}_clickReport`);
          this.closeReportWindow();
          this.closeWindow();
          break;
        }
      }
  }, "onReportWindowEvent");
  openWindow(e, t) {
    let r = this._guideHelp?.habboHelp;
    if (
      this._disposed ||
      r == null ||
      (this.closeWindow(), (this._window = r.getXmlWindow(this._sessionData.activeWindow)), this._window == null)
    )
      return;
    this._window.position = new FlashPoint(this._savedWindowPosition.x, this._savedWindowPosition.y);
    this._window.procedure = e;
    let a = this._window.findChildByName("header_button_close");
    if (a != null) {
      a.visible = t;
    }
    this.resetTypingTimer();
  }
  closeWindow() {
    if (this._window != null) {
      this._savedWindowPosition = new FlashPoint(
        Math.max(0, this._window.position.x),
        Math.max(0, this._window.position.y),
      );
      this._window.dispose();
      this._window = null;
    }
    this.stopTypingTimer();
  }
  closeReportWindow() {
    this._reportWindow?.dispose();
    this._reportWindow = null;
  }
  setCountdown(e) {
    let t = this._window?.findChildByName("countdown")?.widget;
    if (t != null && e >= 0) {
      t.seconds = e;
      t.running = true;
    }
  }
  setCaption(e, t) {
    let r = this._window?.findChildByName(e);
    if (r != null) {
      r.caption = t;
    }
  }
  setOnDutyStatus(e) {
    let t = this._window?.findChildByName("guide_tool_duty");
    this.setOnDuty(e);
    if (t != null) {
      t.isSelected = e;
      t.caption =
        this._guideHelp?.habboHelp.localization?.getLocalization(
          e ? "guide.help.guide.tool.duty.on" : "guide.help.guide.tool.duty.off",
          "",
        ) ?? "";
    }
    let r = this._window?.findChildByName("disabled_screen");
    if (r != null) {
      r.visible = e;
    }
  }
  setCheckBoxValue(e, t) {
    let r = this._window?.findChildByName(e);
    if (r != null) {
      r.isSelected = t;
    }
  }
  getRequestTypeCaption(e) {
    if (e === GuideTicketType.USER_TOUR) {
      e = GuideTicketType.NEW_USER_TOUR;
    }
    return this._guideHelp?.habboHelp.localization?.getLocalization(`guide.help.request.type.${e}`, "") ?? "";
  }
  addChatMessage(e, t, r, a, s, o = GuideSessionController.CHAT_MSG_DEFAULT, d = null) {
    this.addChatMessageItem(e, t, r, a, s, o, d);
  }
  addChatMessageItem(e, t, r, a, s, o, d = null) {
    let c = this.getLastChatListItem();
    let f = null;
    if (c != null && c.name === `chat_msg_${GuideSessionController.CHAT_MSG_DEFAULT}`) {
      f = c.widget;
    }
    if (f != null && f.userId === e && o === GuideSessionController.CHAT_MSG_DEFAULT) {
      f.appendMessage(a);
      this.addItemAndUpdateChatList(null);
      return;
    }
    let l = this._chatMsgTemplate?.clone();
    let b = l?.widget;
    if (!(l == null || b == null)) {
      l.name = `chat_msg_${o}`;
      b.figure = r;
      b.flipped = s;
      b.userName = t;
      b.userId = e;
      b.appendMessage(a);
      if (o === GuideSessionController.CHAT_MSG_INVITE) {
        let _ = (l.rootWindow ?? l).findChildByName("message_region");
        if (_ != null) {
          _.procedure = this.onChatMessageEvent;
          _.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, true);
          _.id = Number(d ?? 0);
          let u = _.findChildByName("message");
          if (u != null) {
            u.underline = true;
          }
        }
      }
      this.addItemAndUpdateChatList(l);
    }
  }
  addSystemMessage(e, t) {
    if (!(!this._sessionData.isOnGoingSession() || t.length === 0))
      switch (e) {
        case GuideSessionController.SYSTEM_MSG_NOTIFICATION: {
          let r = this._chatMsgNotificationTemplate?.clone();
          let a = r?.findChildByName("content");
          if (r != null && a != null) {
            a.caption = t;
            this.addItemAndUpdateChatList(r);
          }
          break;
        }
        case GuideSessionController.SYSTEM_MSG_REMINDER: {
          let r = this._chatMsgReminderTemplate?.clone();
          let a = r?.findChildByName("content");
          if (r != null && a != null) {
            a.caption = t;
            this.addItemAndUpdateChatList(r);
          }
          break;
        }
        default: {
          let r = this._sessionData.isActiveGuideSession() ? this._sessionData.guideId : this._sessionData.userId;
          let a = this._sessionData.isActiveGuideSession() ? this._sessionData.guideName : this._sessionData.userName;
          let s = this._sessionData.isActiveGuideSession()
            ? this._sessionData.guideFigure
            : this._sessionData.userFigure;
          this.addChatMessageItem(r, a, s, t, true, GuideSessionController.CHAT_MSG_SYSTEM);
          break;
        }
      }
  }
  onChatMessageEvent = __name((e, t) => {
    if (!(this.disposed || this._window == null || e.type !== WindowMouseEvent.CLICK)) {
      this._guideHelp?.habboHelp.navigator?.goToPrivateRoom(t.id);
    }
  }, "onChatMessageEvent");
  getChatList() {
    return this._window?.findChildByName("chat_list");
  }
  getLastChatListItem() {
    if (this._window == null || this._window.disposed) return null;
    let e = this.getChatList();
    return e == null || e.numListItems <= 1 ? null : e.getListItemAt(e.numListItems - 2);
  }
  addItemAndUpdateChatList(e) {
    let t = this.getChatList();
    if (t != null) {
      if (e != null) {
        t.addListItemAt(e, Math.max(0, t.numListItems - 1));
      }
      t.arrangeListItems();
      t.scrollV = 1;
      this.resetTypingTimer();
    }
  }
  getInputWidget(e = this._window) {
    return e?.findChildByName("input_widget")?.widget ?? null;
  }
  resetTypingTimer() {
    this.stopTypingTimer();
    !(
      this._window == null ||
      this._window.disposed ||
      (this._window.name !== GuideSessionStateEnum.USER_ONGOING &&
        this._window.name !== GuideSessionStateEnum.GUIDE_ONGOING)
    ) &&
      ((this._lastMessageTypedLength = this.messageLength),
      this.displayPartnerIsTypingMessage(false),
      (this._typingTimer = setInterval(this.onTypingTimer, GuideSessionController.TYPING_TIMER_INTERVAL_MS)));
  }
  stopTypingTimer() {
    if (this._typingTimer != null) {
      clearInterval(this._typingTimer);
      this._typingTimer = null;
    }
  }
  get messageLength() {
    return this._window == null ||
      this._window.disposed ||
      (this._window.name !== GuideSessionStateEnum.USER_ONGOING &&
        this._window.name !== GuideSessionStateEnum.GUIDE_ONGOING)
      ? 0
      : (this.getInputWidget()?.message.length ?? 0);
  }
  onTypingTimer = __name(() => {
    if (
      this._window == null ||
      (this._window.name !== GuideSessionStateEnum.USER_ONGOING &&
        this._window.name !== GuideSessionStateEnum.GUIDE_ONGOING)
    )
      return;
    let e = this.messageLength;
    let t = this._lastMessageTypedLength !== e;
    if (this._lastTypingInfo !== t) {
      this._guideHelp?.habboHelp.sendMessage(new GuideSessionIsTypingMessageComposer(t));
      this._lastTypingInfo = t;
    }
    this._lastMessageTypedLength = e;
  }, "onTypingTimer");
  displayPartnerIsTypingMessage(e) {
    if (
      this._window == null ||
      this._window.disposed ||
      (this._window.name !== GuideSessionStateEnum.USER_ONGOING &&
        this._window.name !== GuideSessionStateEnum.GUIDE_ONGOING)
    )
      return;
    let t = this.getChatList();
    let r = t?.getListItemAt((t?.numListItems ?? 1) - 1) ?? null;
    if (r != null) {
      r.blend = e ? 1 : 0;
    }
  }
  setStateGuardianChatReviewVote(e) {
    let t = this._window?.findChildByName("chatlog");
    if (t == null) return;
    let r = e.substring(0, e.indexOf(";")).match(/\d+/g) ?? [];
    let a =
      r.length > 5
        ? new Date(Number(r[0]), Number(r[1]) - 1, Number(r[2]), Number(r[3]), Number(r[4]), Number(r[5]))
        : new Date();
    let s = (Date.now() - a.getTime()) / 1e3;
    this.setCaption(
      "incident_time",
      `(${FriendlyTime.getFriendlyTime(this._guideHelp?.habboHelp.localization, s, ".ago")})`,
    );
    let o = this._window?.findChildByName("reported_user_template");
    let d = t.getListItemByName("other_user_template");
    let c = this._window?.findChildByName("separator_template");
    if (o == null || d == null || c == null) return;
    t.removeListItems();
    let f = -1;
    let l = null;
    for (let b of e.split("\r")) {
      if (b.length === 0) continue;
      let _ = b.split(";", 3);
      if (_.length < 3) continue;
      let u = Number(_[1]);
      let p = String(_[2]).replace("<", "&lt;").replace(">", "&gt;");
      if (u === f && l != null) {
        let I = l.findChildByName("message");
        if (I != null) {
          I.caption += `
${p}`;
        }
        continue;
      }
      let m = u === 0;
      l = m ? o.clone() : d.clone();
      let v = m
        ? (this._guideHelp?.habboHelp.localization?.getLocalization("guide.bully.request.guide.vote.perpetrator", "") ??
          "")
        : (this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
            "guide.bully.request.guide.vote.anonymous",
            "%ID%",
            "id",
            `${u}`,
          ) ?? "");
      let w = l.findChildByName("message");
      if (w != null) {
        w.caption = `<b>${v}:</b> ${p}`;
      }
      t.addListItem(l);
      f = u;
    }
  }
  showOwnVote(e) {
    let t = GuideSessionController.statusFromVote(e);
    this.setCaption(
      "vote_text",
      `${GuideSessionController.STATUS_KEY_PREFIX}${GuideSessionController.STATUS_KEYS[t]}}`,
    );
    let r = this._window?.findChildByName("vote_image");
    if (r != null) {
      r.assetUri = `${GuideSessionController.STATUS_ICON_PREFIX}${GuideSessionController.STATUS_KEYS[t]}`;
    }
  }
  showStatus(e, t) {
    if (e == null || e.numListItems === 0) return;
    let r = e.getListItemAt(0);
    if (r == null) return;
    let a = null;
    for (; e.numListItems < t.length + 1;) {
      a = r.clone();
      e.addListItem(a);
    }
    a?.findChildByName("vote_separator")?.dispose();
    for (let s = 0; s < t.length; s++) {
      let o = e.getListItemAt(s + 1);
      let d = o?.findChildByName("vote_text");
      let c = o?.findChildByName("vote_image");
      let f = t[s];
      if (d != null) {
        d.caption = `${GuideSessionController.STATUS_KEY_PREFIX}${GuideSessionController.STATUS_KEYS[f]}}`;
      }
      this.stopWaitingAnimation(c);
      if (c != null)
        switch (f) {
          case ChatReviewSessionVotingStatusMessageParser.AWAITING_VOTE:
          case ChatReviewSessionVotingStatusMessageParser.FINDING_NEW_VOTER:
            this.startWaitingAnimation(
              c,
              `${GuideSessionController.STATUS_ICON_PREFIX}${GuideSessionController.STATUS_KEYS[f]}`,
              2,
            );
            break;
          default:
            c.assetUri = `${GuideSessionController.STATUS_ICON_PREFIX}${GuideSessionController.STATUS_KEYS[f]}`;
            break;
        }
    }
  }
  static statusFromVote(e) {
    switch (e) {
      case GuideSessionController.CHAT_REVIEW_VOTE_OK:
        return ChatReviewSessionVotingStatusMessageParser.VOTED_OK;
      case GuideSessionController.CHAT_REVIEW_VOTE_BAD:
        return ChatReviewSessionVotingStatusMessageParser.VOTED_BAD;
      case GuideSessionController.CHAT_REVIEW_VOTE_VERY_BAD:
        return ChatReviewSessionVotingStatusMessageParser.VOTED_VERY_BAD;
      case GuideSessionController.CHAT_REVIEW_VOTE_NONE:
        return ChatReviewSessionVotingStatusMessageParser.NO_VOTE;
      default:
        return ChatReviewSessionVotingStatusMessageParser.AWAITING_VOTE;
    }
  }
  setOnDuty(e) {
    this._onDuty = e;
    if (this._guideHelp?.habboHelp.toolbar != null) {
      this._guideHelp.habboHelp.toolbar.onDuty = e;
    }
  }
  tryOpeningReportWindow() {
    this._guideHelp?.habboHelp.queryForPendingCallsForHelp(HabboHelp.REPORT_TYPE_GUIDE);
  }
  onWaitingAnimationTimer = __name(() => {
    this._waitingAnimationFrame += 1;
    this._waitingAnimations = this._waitingAnimations.filter((e) => e.window != null && !e.window.disposed);
    for (let e of this._waitingAnimations) this.setAnimationFrame(e);
  }, "onWaitingAnimationTimer");
  startWaitingAnimation(e, t, r) {
    if (this._window == null || e == null) return;
    let a = new GuideHelpAnimationData(e, t, r);
    this.setAnimationFrame(a);
    this._waitingAnimations.push(a);
  }
  setAnimationFrame(e) {
    let t = this._waitingAnimationFrame % e.frameCount;
    e.window.assetUri = `${e.asset}_${t + 1}`;
  }
  stopWaitingAnimation(e) {
    if (e != null) {
      this._waitingAnimations = this._waitingAnimations.filter((t) => t.window !== e);
    }
  }
  onStageMouseMoveWhileDragging = __name(() => {
    this._lastActivityTime = getTimer();
  }, "onStageMouseMoveWhileDragging");
  onIdleCheckTimer = __name(() => {
    let e = (this._guideHelp?.habboHelp.getInteger("guidetool.idle.timeout", 300) ?? 300) * 1e3;
    if (this._onDuty && getTimer() - this._lastActivityTime > e) {
      this._guideHelp?.habboHelp.sendMessage(
        new GuideSessionOnDutyUpdateMessageComposer(
          false,
          this._handleTourRequests,
          this._handleHelpRequests,
          this._handleChatReviews,
        ),
      );
    }
  }, "onIdleCheckTimer");
  resetSessionData() {
    this._sessionData = new GuideSessionData();
  }
};
