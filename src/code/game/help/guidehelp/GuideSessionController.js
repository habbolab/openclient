var GuideSessionController = class GuideSessionController {
  constructor(guideHelp) {
    this._guideHelp = guideHelp;
    let habboHelp = this._guideHelp?.habboHelp;
    this._handleHelpRequests = habboHelp?.getBoolean("guidetool.handle.help_requests") ?? false;
    this._handleChatReviews = habboHelp?.getBoolean("guidetool.handle.chat_reviews") ?? false;
    this._handleTourRequests = habboHelp?.getBoolean("guidetool.handle.tour_requests") ?? false;
    this._chatMsgTemplate = habboHelp?.getXmlWindow("chat_msg");
    this._chatMsgNotificationTemplate = habboHelp?.getXmlWindow("chat_msg_notification");
    this._chatMsgReminderTemplate = habboHelp?.getXmlWindow("chat_msg_reminder");
    habboHelp?.context?.displayObjectContainer_?.stage?.addEventListener(
      FlashMouseEvent.MOUSE_MOVE,
      this.onStageMouseMoveWhileDragging,
    );
    this._waitingAnimationTimer = setInterval(
      this.onWaitingAnimationTimer,
      GuideSessionController.WAITING_ANIMATION_INTERVAL_MS,
    );
    this._lastActivityTime = getTimer();
    this._idleCheckTimer = setInterval(this.onIdleCheckTimer, 5e3);
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionAttachedMessageEvent(this.onGuideSessionAttached),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionDetachedMessageEvent(this.onGuideSessionDetached),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionStartedMessageEvent(this.onGuideSessionStarted),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionEndedMessageEvent(this.onGuideSessionEnded),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionErrorMessageEvent(this.onGuideSessionError),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionMessageMessageEvent(this.onGuideSessionMessage),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionRequesterRoomMessageEvent(this.onGuideSessionRequesterRoom),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionInvitedToGuideRoomMessageEvent(this.onGuideSessionInvitedToGuideRoom),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideSessionPartnerIsTypingMessageEvent(this.onGuideSessionPartnerIsTyping),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new GuideOnDutyStatusMessageEvent(this.onGuideOnDutyStatus),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new PerkAllowancesMessageEvent(this.onPerkAllowances),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new ChatReviewSessionOfferedToGuideMessageEvent(this.onChatReviewSessionOfferedToGuide),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new ChatReviewSessionStartedMessageEvent(this.onChatReviewSessionStarted),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new ChatReviewSessionVotingStatusMessageEvent(this.onChatReviewSessionVotingStatus),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
      new ChatReviewSessionResultsMessageEvent(this.onChatReviewSessionResults),
    );
    habboHelp?.communicationManager?.addHabboConnectionMessageEvent(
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
  createHelpRequest(requestType) {
    let habboHelp = this._guideHelp?.habboHelp;
    if (!(habboHelp == null || this._sessionData.isActiveSession())) {
      if (requestType === GuideTicketType.NEW_USER_TOUR || requestType === GuideTicketType.USER_TOUR) {
        this._sessionData.role = GuideSessionData.ROLE_USER;
        this._sessionData.activeWindow = GuideSessionStateEnum.USER_CREATE;
        this._sessionData.requestType = requestType;
        habboHelp.sendMessage(
          new GuideSessionCreateMessageComposer(
            requestType,
            habboHelp.localization?.getLocalization("guide.help.request.tour.description") ?? "",
          ),
        );
        return;
      }
      this.setStateUserCreateRequest(requestType);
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
    let habboHelp = this._guideHelp?.habboHelp;
    if (this._reportWindow != null || this._window == null || habboHelp == null) return;
    let desktop = habboHelp.windowManager?.getDesktop(0);
    this._reportWindow = habboHelp.getXmlWindow("report_window");
    if (this._reportWindow == null) return;
    this._reportWindow.procedure = this.onReportWindowEvent;
    this._reportWindow.x = Math.max(
      0,
      Math.min(
        (desktop?.width ?? this._reportWindow.width) - this._reportWindow.width,
        this._window.x + this._window.width + 10,
      ),
    );
    this._reportWindow.y = Math.max(0, this._window.y);
    let inputWidget = this.getInputWidget(this._reportWindow);
    if (inputWidget != null) {
      inputWidget.submitHandler = this;
    }
  }
  onInput(widgetWindowController, message) {
    if (message.length === 0) return;
    this._guideHelp?.habboHelp.sendMessage(new GuideSessionMessageMessageComposer(message));
    let widget = widgetWindowController.widget;
    if (widget != null) {
      widget.message = "";
    }
    this.resetTypingTimer();
  }
  onGuideOnDutyStatus = __name((event) => {
    let parser = ClassUtils.getParserAs(event, GuideOnDutyStatusMessageParser);
    if (parser == null) return;
    let habboHelp = this._guideHelp?.habboHelp;
    this._onDuty = parser.onDuty;
    habboHelp?.localization?.registerParameter(
      "guide.help.guide.tool.guidesonduty",
      "amount",
      `${parser.guidesOnDuty}`,
    );
    habboHelp?.localization?.registerParameter(
      "guide.help.guide.tool.helpersonduty",
      "amount",
      `${parser.helpersOnDuty}`,
    );
    habboHelp?.localization?.registerParameter(
      "guide.help.guide.tool.guardiansonduty",
      "amount",
      `${parser.guardiansOnDuty}`,
    );
    this.setStateGuideTool();
  }, "onGuideOnDutyStatus");
  onGuideSessionAttached = __name((event) => {
    if (this._disposed) return;
    let parser = event.getParser();
    if (parser != null) {
      if (parser.asGuide) {
        if (this._sessionData.isActiveGuideSession()) {
          this.setStateError();
          return;
        }
        this.setStateGuideAccept(parser.helpRequestType, parser.helpRequestDescription, parser.roleSpecificWaitTime);
        return;
      }
      if (!this._sessionData.isActiveUserSession()) {
        this.setStateError();
        return;
      }
      this.setStateUserPendingRequest(
        parser.helpRequestType,
        parser.helpRequestDescription,
        parser.roleSpecificWaitTime,
      );
    }
  }, "onGuideSessionAttached");
  onGuideSessionStarted = __name((event) => {
    if (this._disposed) return;
    let parser = ClassUtils.getParserAs(event, GuideSessionStartedMessageParser);
    if (parser != null) {
      this._sessionData.userId = parser.requesterUserId;
      this._sessionData.userName = parser.requesterName;
      this._sessionData.userFigure = parser.requesterFigure;
      this._sessionData.guideId = parser.guideUserId;
      this._sessionData.guideName = parser.guideName;
      this._sessionData.guideFigure = parser.guideFigure;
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
        let requestType = this._sessionData.requestType;
        let requestDescription = this._sessionData.requestDescription;
        this.resetSessionData();
        this.setStateUserCreateRequest(requestType, requestDescription);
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
  onGuideSessionEnded = __name((event) => {
    if (this._disposed) return;
    let parser = ClassUtils.getParserAs(event, GuideSessionEndedMessageParser);
    if (parser != null) {
      if (this._sessionData.isActiveGuideSession()) {
        this.setStateGuideClosed(parser.endReason);
        return;
      }
      if (parser.endReason === GuideSessionData.END_REASON_DISCONNECTED) {
        this.setStateUserGuideDisconnected();
      } else {
        this.setStateUserFeedback();
      }
    }
  }, "onGuideSessionEnded");
  onGuideSessionError = __name((event) => {
    if (this._disposed) return;
    let parser = ClassUtils.getParserAs(event, GuideSessionErrorMessageParser);
    if (parser != null)
      switch (parser.errorCode) {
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
  onGuideSessionMessage = __name((event) => {
    if (this._disposed) return;
    let parser = ClassUtils.getParserAs(event, GuideSessionMessageMessageParser);
    if (parser == null || this._window == null || !this._sessionData.isOnGoingSession()) return;
    let senderName = this._sessionData.userName;
    let senderFigure = this._sessionData.userFigure;
    if (parser.senderId === this._sessionData.guideId) {
      senderName = this._sessionData.guideName;
      senderFigure = this._sessionData.guideFigure;
    }
    let flipped = true;
    if (
      (this._sessionData.isActiveGuideSession() && this._sessionData.guideId === parser.senderId) ||
      (!this._sessionData.isActiveGuideSession() && this._sessionData.userId === parser.senderId)
    ) {
      flipped = false;
    }
    this.addChatMessage(parser.senderId, senderName, senderFigure, parser.chatMessage, flipped);
  }, "onGuideSessionMessage");
  onGuideSessionRequesterRoom = __name((event) => {
    if (this._disposed || !this._sessionData.isOnGoingSession()) return;
    let parser = ClassUtils.getParserAs(event, GuideSessionRequesterRoomMessageParser);
    if (parser == null) return;
    let requesterRoomId = parser.getRequesterRoomId();
    if (requesterRoomId > 0) {
      this._guideHelp?.habboHelp.roomSessionManager?.gotoRoom(requesterRoomId);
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
  onGuideSessionInvitedToGuideRoom = __name((event) => {
    if (this._disposed || this._window == null || !this._sessionData.isOnGoingSession()) return;
    let parser = event.parser;
    let roomName = parser.getRoomName();
    let roomId = parser.getRoomId();
    if (this._sessionData.isActiveGuideSession()) {
      this.addSystemMessage(
        GuideSessionController.SYSTEM_MSG_CHAT,
        roomId > 0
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
    if (roomId > 0) {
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
          roomName,
        ) ?? "",
        true,
        GuideSessionController.CHAT_MSG_INVITE,
        roomId,
      );
    }
  }, "onGuideSessionInvitedToGuideRoom");
  onGuideSessionPartnerIsTyping = __name((event) => {
    let parser = ClassUtils.getParserAs(event, GuideSessionPartnerIsTypingMessageParser);
    if (parser != null) {
      this.displayPartnerIsTypingMessage(parser.isTyping);
    }
  }, "onGuideSessionPartnerIsTyping");
  onPerkAllowances = __name((event) => {
    if (this._sessionData.activeWindow === GuideSessionStateEnum.GUIDE_TOOL) {
      if (!(
        ClassUtils.getParserAs(event, PerkAllowancesMessageParser)?.isPerkAllowed(PerkEnum.USE_GUIDE_TOOL) ?? true
      )) {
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
  onChatReviewSessionOfferedToGuide = __name((event) => {
    let parser = ClassUtils.getParserAs(event, ChatReviewSessionOfferedToGuideMessageParser);
    if (parser != null) {
      this.setStateGuardianChatReviewAccept(parser.acceptanceTimeout);
    }
  }, "onChatReviewSessionOfferedToGuide");
  onChatReviewSessionStarted = __name((event) => {
    let parser = ClassUtils.getParserAs(event, ChatReviewSessionStartedMessageParser);
    if (parser != null) {
      this.openGuardianChatReviewVote(parser.votingTimeout, parser.chatRecord ?? "");
    }
  }, "onChatReviewSessionStarted");
  onChatReviewSessionVotingStatus = __name((event) => {
    let parser = ClassUtils.getParserAs(event, ChatReviewSessionVotingStatusMessageParser);
    if (
      parser != null &&
      this._sessionData.activeWindow === GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_WAIT_FOR_RESULTS
    ) {
      this.showStatus(this._window?.findChildByName("results"), parser.status ?? []);
    }
  }, "onChatReviewSessionVotingStatus");
  onChatReviewSessionResults = __name((event) => {
    let parser = ClassUtils.getParserAs(event, ChatReviewSessionResultsMessageParser);
    if (parser != null) {
      this.setStateGuardianChatReviewResults(parser.winningVoteCode, parser.ownVoteCode, parser.finalStatus ?? []);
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
      let handleSelectionContainer = this._window
        ?.findChildByName("list")
        ?.getListItemByName("handle_selection_container");
      let handleGuardianTickets = handleSelectionContainer?.findChildByName("handle_guardian_tickets");
      let selectionSeparator = handleSelectionContainer?.findChildByName("selection_separator");
      handleGuardianTickets?.dispose();
      if (selectionSeparator != null) {
        selectionSeparator.y -= 17;
      }
      if (handleSelectionContainer != null) {
        handleSelectionContainer.height -= 17;
      }
    }
  }
  setStateUserCreateRequest(requestType, requestDescription = "") {
    if (this._sessionData.isActiveSession()) return;
    this._sessionData.role = GuideSessionData.ROLE_USER;
    this._sessionData.activeWindow = GuideSessionStateEnum.USER_CREATE;
    this._sessionData.requestType = requestType;
    this.openWindow(this.onUserCreateEvent, true);
    let inputWidget = this.getInputWidget();
    if (inputWidget != null) {
      inputWidget.maxChars =
        this._guideHelp?.habboHelp.getInteger("guide.help.request.max.description.length", 255) ?? 255;
      inputWidget.message = requestDescription;
    }
  }
  setStateUserPendingRequest(requestType, requestDescription, waitTime) {
    if (!this._sessionData.isActiveUserSession()) return;
    this._sessionData.role = GuideSessionData.ROLE_USER;
    this._sessionData.requestType = requestType;
    this._sessionData.requestDescription = requestDescription;
    this._sessionData.activeWindow = GuideSessionStateEnum.USER_PENDING;
    this.openWindow(this.onUserPendingEvent, false);
    this.setCaption("request_type", this.getRequestTypeCaption(requestType));
    this.setCaption("request_description", requestDescription);
    let waitingTime =
      this._guideHelp?.habboHelp.localization != null
        ? FriendlyTime.getFriendlyTime(this._guideHelp.habboHelp.localization, waitTime)
        : `${waitTime}`;
    this.setCaption(
      "waiting_time",
      this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
        "guide.help.request.user.pending.info.waiting",
        "",
        "waitingtime",
        waitingTime,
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
    let inputWidget = this.getInputWidget();
    if (inputWidget != null) {
      inputWidget.submitHandler = this;
      inputWidget.emptyMessage =
        this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
          "guide.help.request.user.ongoing.input.help",
          "",
          "name",
          this._sessionData.guideName,
        ) ?? "";
      inputWidget.maxChars =
        this._guideHelp?.habboHelp.getInteger("guide.help.request.max.chat.message.length", 150) ?? 150;
    }
  }
  setStateGuideAccept(requestType, requestDescription, waitTime) {
    if (!(!this._onDuty || this._sessionData.isActiveSession())) {
      this._sessionData.role = GuideSessionData.ROLE_GUIDE;
      this._sessionData.requestType = requestType;
      this._sessionData.requestDescription = requestDescription;
      this._sessionData.activeWindow = GuideSessionStateEnum.GUIDE_ACCEPT;
      this.openWindow(this.onGuideAcceptEvent, false);
      this._guideHelp?.habboHelp.soundManager?.playSound(HabboSoundTypesEnum.SOUND_GUIDE_REQUEST);
      if (requestType === GuideTicketType.USER_TOUR || requestType === GuideTicketType.NEW_USER_TOUR) {
        let frankGreeting = this._window?.findChildByName("frank_greeting");
        let requestTitle = this._window?.findChildByName("request_title");
        let requestType = this._window?.findChildByName("request_type");
        let descriptionWrapper = this._window?.findChildByName("request_description_wrapper");
        let descriptionWindow = this._window?.findChildByName("request_description");
        let itemList = this._window?.findChildByName("itemlist");
        let border = this._window?.findChildByName("border");
        let skipLink = this._window?.findChildByName("skip_link");
        if (frankGreeting != null) {
          frankGreeting.visible = true;
        }
        if (requestTitle != null) {
          requestTitle.caption = "${guide.help.request.guide.accept.tour_request.title}";
        }
        requestType?.dispose();
        if (itemList != null && descriptionWrapper != null && descriptionWindow != null) {
          itemList.addListItemAt(descriptionWindow, itemList.getListItemIndex(descriptionWrapper));
          itemList.removeListItem(descriptionWrapper);
          descriptionWindow.x = requestTitle?.x ?? descriptionWindow.x;
          descriptionWindow.margins.top = 10;
          descriptionWindow.caption = requestDescription;
          let height = itemList.height;
          let bottom = skipLink?.bottom ?? height;
          itemList.height = bottom;
          if (border != null) {
            border.height += bottom - height;
          }
          if (this._window != null) {
            this._window.height += bottom - height + 40;
          }
        }
      } else {
        this.setCaption("request_type", this.getRequestTypeCaption(requestType));
        this.setCaption("request_description", requestDescription);
      }
      this.setCountdown(waitTime);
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
    let inputWidget = this.getInputWidget();
    if (inputWidget != null) {
      inputWidget.submitHandler = this;
      inputWidget.emptyMessage =
        this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
          "guide.help.request.guide.ongoing.input.empty",
          "",
          "name",
          this._sessionData.userName,
        ) ?? "";
      inputWidget.maxChars =
        this._guideHelp?.habboHelp.getInteger("guide.help.request.max.chat.message.length", 150) ?? 150;
    }
    if (
      this._sessionData.requestType === GuideTicketType.USER_TOUR ||
      this._sessionData.requestType === GuideTicketType.NEW_USER_TOUR
    ) {
      let title = "${guide.help.request.join.room.title}";
      let localizationWithParams =
        this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
          "guide.help.request.join.room.summary",
          "",
          "name",
          this._sessionData.userName,
        ) ?? "";
      this._guideHelp?.habboHelp.windowManager?.confirm(title, localizationWithParams, 0, (dialog, event) => {
        dialog.dispose();
        if (event.type === WindowEvent.WINDOW_EVENT_OK) {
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
  setStateGuideClosed(endReason) {
    if (!this._onDuty || !this._sessionData.isActiveGuideSession()) return;
    this._sessionData.activeWindow = GuideSessionStateEnum.GUIDE_CLOSED;
    this.openWindow(this.onGuideClosedEvent, true);
    this.setCaption(
      "close_reason",
      endReason === GuideSessionData.END_REASON_DISCONNECTED || endReason === GuideSessionData.END_REASON_USER_CLOSED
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
    let widget = this._window?.findChildByName("requester_avatar")?.widget;
    if (widget != null) {
      widget.figure = this._sessionData.userFigure;
    }
  }
  setStateGuardianChatReviewAccept(timeout) {
    this._sessionData.activeWindow = GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_ACCEPT;
    this.openWindow(this.onGuardianChatReviewAcceptEvent, false);
    this._guideHelp?.habboHelp.soundManager?.playSound(HabboSoundTypesEnum.SOUND_GUIDE_REQUEST);
    this.setCountdown(timeout);
  }
  openGuardianChatReviewVote(timeout, chatRecord) {
    this._sessionData.activeWindow = GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_VOTE;
    this.openWindow(this.onGuardianChatReviewVoteEvent, false);
    this.setCountdown(timeout);
    this.setStateGuardianChatReviewVote(chatRecord);
  }
  setStateGuardianChatReviewWaitForOtherVoters() {
    this._sessionData.activeWindow = GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_WAIT_FOR_VOTERS;
    this.openWindow(this.onGuardianChatReviewWaitForOtherVotersEvent, false);
    this.startWaitingAnimation(this._window?.findChildByName("waiting_animation"), "help_chat_review_progress_big", 4);
  }
  setStateGuardianChatReviewWaitForResults(ownVote) {
    this._sessionData.activeWindow = GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_WAIT_FOR_RESULTS;
    this.openWindow(this.onGuardianChatReviewWaitForResultsEvent, true);
    this.showOwnVote(ownVote);
  }
  setStateGuardianChatReviewResults(winningVote, ownVote, finalStatus) {
    this._sessionData.activeWindow = GuideSessionStateEnum.GUARDIAN_CHAT_REVIEW_RESULTS;
    this.openWindow(this.onGuardianChatReviewResultsEvent, true);
    let status = GuideSessionController.statusFromVote(winningVote);
    this.setCaption(
      "result_text",
      `${GuideSessionController.STATUS_KEY_PREFIX}${GuideSessionController.RESULT_KEYS[status]}}`,
    );
    let resultImage = this._window?.findChildByName("result_image");
    if (resultImage != null) {
      resultImage.assetUri = `${GuideSessionController.STATUS_ICON_PREFIX}${GuideSessionController.STATUS_KEYS[status]}`;
    }
    this.showOwnVote(ownVote);
    this.showStatus(this._window?.findChildByName("results"), finalStatus);
  }
  setStateClosedWithNotification(localizationKey) {
    this._guideHelp?.habboHelp.windowManager?.simpleAlert(
      `\${${localizationKey}.title}`,
      `\${${localizationKey}.heading}`,
      `\${${localizationKey}.message}`,
    );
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
  setStateClosed(reopenGuideTool) {
    this.resetSessionData();
    this.closeWindow();
    if (
      this._onDuty &&
      !(this._guideHelp?.habboHelp.sessionDataManager?.isPerkAllowed(PerkEnum.USE_GUIDE_TOOL) ?? true)
    ) {
      this.setOnDuty(false);
    }
    if (reopenGuideTool && this._onDuty) {
      this.setStateGuideTool();
    }
  }
  onGuideToolEvent = __name((windowEvent, windowModel) => {
    if (!(this.disposed || this._window == null || this._window.name !== GuideSessionStateEnum.GUIDE_TOOL))
      switch (windowModel.name) {
        case "header_button_close":
          if (windowEvent.type === WindowMouseEvent.CLICK) {
            this.setStateClosed(false);
          }
          break;
        case "helper_group_link":
          if (windowEvent.type === WindowMouseEvent.CLICK) {
            let integer = this._guideHelp?.habboHelp.getInteger("guide.help.alpha.groupid", 0) ?? 0;
            if (integer > 0) {
              this._guideHelp?.habboHelp.sendMessage(new GetHabboGroupDetailsMessageComposer(integer, true));
              this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_groupProfile`);
            }
          }
          break;
        case "guide_forum_link":
          if (windowEvent.type === WindowMouseEvent.CLICK) {
            let integer = this._guideHelp?.habboHelp.getInteger("guide.help.alpha.groupid", 0) ?? 0;
            if (integer > 0) {
              let homepageUrl = this._guideHelp?.habboHelp.getProperty("group.homepage.url") ?? "";
              homepageUrl = homepageUrl.replace("%groupid%", `${integer}`);
              HabboWebTools.openWebPage(homepageUrl, "habboMain");
              this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_groupForum`);
            }
          }
          break;
        case "guide_tool_duty":
          switch (windowEvent.type) {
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
            windowEvent.type === WindowMouseEvent.CLICK &&
            (this._guideHelp?.habboHelp.getBoolean("talent.track.enabled") ?? false)
          ) {
            this._guideHelp?.habboHelp.tracking?.trackTalentTrackOpen(TalentEnum.HELPER, "guidetool");
            this._guideHelp?.habboHelp.sendMessage(new GetTalentTrackMessageComposer(TalentEnum.HELPER));
            this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_talent`);
          }
          break;
      }
  }, "onGuideToolEvent");
  onUserCreateEvent = __name((windowEvent, windowModel) => {
    let habboHelp = this._guideHelp?.habboHelp;
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.USER_CREATE ||
      windowEvent.type !== WindowMouseEvent.CLICK ||
      habboHelp == null
    ))
      switch (windowModel.name) {
        case "create_button": {
          let description = StringUtil.trim(this.getInputWidget()?.message ?? "");
          if (description.length < habboHelp.getInteger("guide.help.request.min.description.length", 15)) {
            let createError = this._window.findChildByName("create_error");
            if (createError != null) {
              createError.visible = true;
            }
            this._window.findChildByName("list")?.arrangeListItems();
            return;
          }
          habboHelp.sendMessage(new GuideSessionCreateMessageComposer(this._sessionData.requestType, description));
          habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickCreate`);
          this.closeWindow();
          break;
        }
        case "header_button_close":
        case "cancel_link":
          habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickCancel`);
          this.setStateClosed(true);
          break;
      }
  }, "onUserCreateEvent");
  onGuideAcceptEvent = __name((windowEvent, windowModel) => {
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.GUIDE_ACCEPT ||
      windowEvent.type !== WindowMouseEvent.CLICK
    ))
      switch (windowModel.name) {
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
  onGuideOngoingEvent = __name((windowEvent, windowModel) => {
    let habboHelp = this._guideHelp?.habboHelp;
    if (!(
      this.disposed ||
      windowEvent.type !== WindowMouseEvent.CLICK ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.GUIDE_ONGOING ||
      habboHelp == null
    ))
      switch (windowModel.name) {
        case "visit_button":
          habboHelp.sendMessage(new GuideSessionGetRequesterRoomMessageComposer());
          habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickVisit`);
          break;
        case "invite_button":
          habboHelp.sendMessage(new GuideSessionInviteRequesterMessageComposer());
          habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickInvite`);
          break;
        case "report_link":
          this.tryOpeningReportWindow();
          habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickReport`);
          break;
        case "close_link":
          habboHelp.sendMessage(new GuideSessionResolvedMessageComposer());
          habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickClose`);
          this.closeWindow();
          break;
      }
  }, "onGuideOngoingEvent");
  onUserOngoingEvent = __name((windowEvent, windowModel) => {
    let habboHelp = this._guideHelp?.habboHelp;
    if (!(
      this.disposed ||
      windowEvent.type !== WindowMouseEvent.CLICK ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.USER_ONGOING ||
      habboHelp == null
    ))
      switch (windowModel.name) {
        case "guide_name_link":
          habboHelp.sendMessage(new GetExtendedProfileMessageComposer(this._sessionData.guideId));
          habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickProfile`);
          break;
        case "report_guide_link":
          this.tryOpeningReportWindow();
          habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickReport`);
          break;
        case "close_link":
          habboHelp.sendMessage(new GuideSessionResolvedMessageComposer());
          habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickClose`);
          this.closeWindow();
          break;
      }
  }, "onUserOngoingEvent");
  onUserPendingEvent = __name((windowEvent, windowModel) => {
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.USER_PENDING ||
      windowEvent.type !== WindowMouseEvent.CLICK
    )) {
      if (windowModel.name === "cancel_button") {
        this._guideHelp?.habboHelp.sendMessage(new GuideSessionRequesterCancelsMessageComposer());
        this._guideHelp?.habboHelp.trackGoogle("guideHelp", `${this._window.name}_clickCancel`);
        this.closeWindow();
      }
    }
  }, "onUserPendingEvent");
  onGuideClosedEvent = __name((windowEvent, windowModel) => {
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.GUIDE_CLOSED ||
      windowEvent.type !== WindowMouseEvent.CLICK
    ))
      switch (windowModel.name) {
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
  onUserFeedbackEvent = __name((windowEvent, windowModel) => {
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.USER_FEEDBACK ||
      windowEvent.type !== WindowMouseEvent.CLICK
    ))
      switch (windowModel.name) {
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
  onUserGuideDisconnected = __name((windowEvent, windowModel) => {
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.USER_GUIDE_DISCONNECTED ||
      windowEvent.type !== WindowMouseEvent.CLICK
    ))
      switch (windowModel.name) {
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
  onUserThanksEvent = __name((windowEvent, windowModel) => {
    if (!(
      this.disposed ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.USER_THANKS ||
      windowEvent.type !== WindowMouseEvent.CLICK
    ))
      switch (windowModel.name) {
        case "header_button_close":
        case "close_button":
          this.setStateClosed(false);
          break;
      }
  }, "onUserThanksEvent");
  onClosableWindowEvent = __name((windowEvent, windowModel) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._window == null)) {
      if (windowModel.name === "header_button_close" || windowModel.name === "close_button") {
        this.setStateClosed(true);
      }
    }
  }, "onClosableWindowEvent");
  onErrorWindowEvent = __name((windowEvent, windowModel) => {
    if (!(
      windowEvent.type !== WindowMouseEvent.CLICK ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.ERROR
    )) {
      if (windowModel.name === "header_button_close" || windowModel.name === "close_button") {
        this.setStateClosed(true);
      }
    }
  }, "onErrorWindowEvent");
  onRejectedWindowEvent = __name((windowEvent, windowModel) => {
    if (!(
      windowEvent.type !== WindowMouseEvent.CLICK ||
      this._window == null ||
      this._window.name !== GuideSessionStateEnum.REJECTED
    )) {
      if (windowModel.name === "header_button_close" || windowModel.name === "close_button") {
        this.setStateClosed(true);
      }
    }
  }, "onRejectedWindowEvent");
  onGuardianChatReviewAcceptEvent = __name((windowEvent, windowModel) => {
    if (!(this.disposed || this._window == null || windowEvent.type !== WindowMouseEvent.CLICK))
      switch (windowModel.name) {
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
  onGuardianChatReviewVoteEvent = __name((windowEvent, windowModel) => {
    if (!(this.disposed || this._window == null)) {
      if (windowEvent.type === WindowMouseEvent.CLICK) {
        switch (windowModel.name) {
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
      if (windowModel.type === WindowType.WINDOW_TYPE_REGION && windowModel.name.startsWith("vote_")) {
        let voteCode = windowModel.name.substring(5);
        let region = windowModel;
        let assetPrefix = `help_chat_review_vote_${voteCode}`;
        let voteImage = region.getChildAt(0);
        if (voteImage == null) return;
        switch (windowEvent.type) {
          case WindowMouseEvent.OVER:
            voteImage.id |= 1;
            break;
          case WindowMouseEvent.OUT:
            voteImage.id &= -2;
            break;
          case WindowMouseEvent.DOWN:
            voteImage.id |= 2;
            break;
          case WindowMouseEvent.UP:
          case WindowMouseEvent.UP_OUTSIDE:
            voteImage.id &= -3;
            break;
        }
        switch (voteImage.id) {
          case 1:
            voteImage.assetUri = `${assetPrefix}_over`;
            break;
          case 3:
            voteImage.assetUri = `${assetPrefix}_down`;
            break;
          default:
            voteImage.assetUri = assetPrefix;
            break;
        }
      }
    }
  }, "onGuardianChatReviewVoteEvent");
  onGuardianChatReviewWaitForOtherVotersEvent = __name((windowEvent, windowModel) => {
    if (!(this.disposed || this._window == null || windowEvent.type !== WindowMouseEvent.CLICK)) {
      if (windowModel.name === "close_link") {
        this._guideHelp?.habboHelp.sendMessage(new ChatReviewGuideDetachedMessageComposer());
        this.setStateClosed(true);
      }
    }
  }, "onGuardianChatReviewWaitForOtherVotersEvent");
  onGuardianChatReviewWaitForResultsEvent = __name((windowEvent, windowModel) => {
    if (!(this.disposed || this._window == null || windowEvent.type !== WindowMouseEvent.CLICK)) {
      if (windowModel.name === "close_button" || windowModel.name === "header_button_close") {
        this._guideHelp?.habboHelp.sendMessage(new ChatReviewGuideDetachedMessageComposer());
        this.setStateClosed(true);
      }
    }
  }, "onGuardianChatReviewWaitForResultsEvent");
  onGuardianChatReviewResultsEvent = __name((windowEvent, windowModel) => {
    if (!(this.disposed || this._window == null || windowEvent.type !== WindowMouseEvent.CLICK)) {
      if (windowModel.name === "close_button" || windowModel.name === "header_button_close") {
        this._guideHelp?.habboHelp.sendMessage(new ChatReviewGuideDetachedMessageComposer());
        this.setStateClosed(true);
      }
    }
  }, "onGuardianChatReviewResultsEvent");
  onReportWindowEvent = __name((windowEvent, windowModel) => {
    let habboHelp = this._guideHelp?.habboHelp;
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._reportWindow == null || habboHelp == null))
      switch (windowModel.name) {
        case "header_button_close":
        case "cancel_link":
          habboHelp.trackGoogle("guideHelp", `${this._reportWindow.name}_clickClose`);
          this.closeReportWindow();
          break;
        case "submit_button": {
          let message = this.getInputWidget(this._reportWindow)?.message ?? "";
          if (message.length === 0) {
            let reportError = this._reportWindow.findChildByName("report_error");
            if (reportError != null) {
              reportError.visible = true;
            }
            this._reportWindow.findChildByName("list")?.arrangeListItems();
            return;
          }
          habboHelp.sendMessage(new GuideSessionReportMessageComposer(message));
          habboHelp.trackGoogle("guideHelp", `${this._reportWindow.name}_clickReport`);
          this.closeReportWindow();
          this.closeWindow();
          break;
        }
      }
  }, "onReportWindowEvent");
  openWindow(callback, closeButtonVisible) {
    let habboHelp = this._guideHelp?.habboHelp;
    if (
      this._disposed ||
      habboHelp == null ||
      (this.closeWindow(),
      (this._window = habboHelp.getXmlWindow(this._sessionData.activeWindow)),
      this._window == null)
    )
      return;
    this._window.position = new FlashPoint(this._savedWindowPosition.x, this._savedWindowPosition.y);
    this._window.procedure = callback;
    let headerButtonClose = this._window.findChildByName("header_button_close");
    if (headerButtonClose != null) {
      headerButtonClose.visible = closeButtonVisible;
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
  setCountdown(seconds) {
    let widget = this._window?.findChildByName("countdown")?.widget;
    if (widget != null && seconds >= 0) {
      widget.seconds = seconds;
      widget.running = true;
    }
  }
  setCaption(name, caption) {
    let captionWindow = this._window?.findChildByName(name);
    if (captionWindow != null) {
      captionWindow.caption = caption;
    }
  }
  setOnDutyStatus(onDuty) {
    let guideToolDuty = this._window?.findChildByName("guide_tool_duty");
    this.setOnDuty(onDuty);
    if (guideToolDuty != null) {
      guideToolDuty.isSelected = onDuty;
      guideToolDuty.caption =
        this._guideHelp?.habboHelp.localization?.getLocalization(
          onDuty ? "guide.help.guide.tool.duty.on" : "guide.help.guide.tool.duty.off",
          "",
        ) ?? "";
    }
    let disabledScreen = this._window?.findChildByName("disabled_screen");
    if (disabledScreen != null) {
      disabledScreen.visible = onDuty;
    }
  }
  setCheckBoxValue(name, selected) {
    let checkBox = this._window?.findChildByName(name);
    if (checkBox != null) {
      checkBox.isSelected = selected;
    }
  }
  getRequestTypeCaption(requestType) {
    if (requestType === GuideTicketType.USER_TOUR) {
      requestType = GuideTicketType.NEW_USER_TOUR;
    }
    return this._guideHelp?.habboHelp.localization?.getLocalization(`guide.help.request.type.${requestType}`, "") ?? "";
  }
  addChatMessage(
    userId,
    userName,
    figure,
    message,
    flipped,
    messageType = GuideSessionController.CHAT_MSG_DEFAULT,
    roomId = null,
  ) {
    this.addChatMessageItem(userId, userName, figure, message, flipped, messageType, roomId);
  }
  addChatMessageItem(userId, userName, figure, message, flipped, messageType, roomId = null) {
    let lastChatListItem = this.getLastChatListItem();
    let lastWidget = null;
    if (lastChatListItem != null && lastChatListItem.name === `chat_msg_${GuideSessionController.CHAT_MSG_DEFAULT}`) {
      lastWidget = lastChatListItem.widget;
    }
    if (lastWidget != null && lastWidget.userId === userId && messageType === GuideSessionController.CHAT_MSG_DEFAULT) {
      lastWidget.appendMessage(message);
      this.addItemAndUpdateChatList(null);
      return;
    }
    let chatItem = this._chatMsgTemplate?.clone();
    let widget = chatItem?.widget;
    if (!(chatItem == null || widget == null)) {
      chatItem.name = `chat_msg_${messageType}`;
      widget.figure = figure;
      widget.flipped = flipped;
      widget.userName = userName;
      widget.userId = userId;
      widget.appendMessage(message);
      if (messageType === GuideSessionController.CHAT_MSG_INVITE) {
        let messageRegion = (chatItem.rootWindow ?? chatItem).findChildByName("message_region");
        if (messageRegion != null) {
          messageRegion.procedure = this.onChatMessageEvent;
          messageRegion.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, true);
          messageRegion.id = Number(roomId ?? 0);
          let message = messageRegion.findChildByName("message");
          if (message != null) {
            message.underline = true;
          }
        }
      }
      this.addItemAndUpdateChatList(chatItem);
    }
  }
  addSystemMessage(messageType, message) {
    if (!(!this._sessionData.isOnGoingSession() || message.length === 0))
      switch (messageType) {
        case GuideSessionController.SYSTEM_MSG_NOTIFICATION: {
          let notificationItem = this._chatMsgNotificationTemplate?.clone();
          let content = notificationItem?.findChildByName("content");
          if (notificationItem != null && content != null) {
            content.caption = message;
            this.addItemAndUpdateChatList(notificationItem);
          }
          break;
        }
        case GuideSessionController.SYSTEM_MSG_REMINDER: {
          let reminderItem = this._chatMsgReminderTemplate?.clone();
          let content = reminderItem?.findChildByName("content");
          if (reminderItem != null && content != null) {
            content.caption = message;
            this.addItemAndUpdateChatList(reminderItem);
          }
          break;
        }
        default: {
          let senderId = this._sessionData.isActiveGuideSession()
            ? this._sessionData.guideId
            : this._sessionData.userId;
          let userName = this._sessionData.isActiveGuideSession()
            ? this._sessionData.guideName
            : this._sessionData.userName;
          let userFigure = this._sessionData.isActiveGuideSession()
            ? this._sessionData.guideFigure
            : this._sessionData.userFigure;
          this.addChatMessageItem(
            senderId,
            userName,
            userFigure,
            message,
            true,
            GuideSessionController.CHAT_MSG_SYSTEM,
          );
          break;
        }
      }
  }
  onChatMessageEvent = __name((windowEvent, windowModel) => {
    if (!(this.disposed || this._window == null || windowEvent.type !== WindowMouseEvent.CLICK)) {
      this._guideHelp?.habboHelp.navigator?.goToPrivateRoom(windowModel.id);
    }
  }, "onChatMessageEvent");
  getChatList() {
    return this._window?.findChildByName("chat_list");
  }
  getLastChatListItem() {
    if (this._window == null || this._window.disposed) return null;
    let chatList = this.getChatList();
    return chatList == null || chatList.numListItems <= 1 ? null : chatList.getListItemAt(chatList.numListItems - 2);
  }
  addItemAndUpdateChatList(windowModel) {
    let chatList = this.getChatList();
    if (chatList != null) {
      if (windowModel != null) {
        chatList.addListItemAt(windowModel, Math.max(0, chatList.numListItems - 1));
      }
      chatList.arrangeListItems();
      chatList.scrollV = 1;
      this.resetTypingTimer();
    }
  }
  getInputWidget(container = this._window) {
    return container?.findChildByName("input_widget")?.widget ?? null;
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
    let messageLength = this.messageLength;
    let isTyping = this._lastMessageTypedLength !== messageLength;
    if (this._lastTypingInfo !== isTyping) {
      this._guideHelp?.habboHelp.sendMessage(new GuideSessionIsTypingMessageComposer(isTyping));
      this._lastTypingInfo = isTyping;
    }
    this._lastMessageTypedLength = messageLength;
  }, "onTypingTimer");
  displayPartnerIsTypingMessage(isTyping) {
    if (
      this._window == null ||
      this._window.disposed ||
      (this._window.name !== GuideSessionStateEnum.USER_ONGOING &&
        this._window.name !== GuideSessionStateEnum.GUIDE_ONGOING)
    )
      return;
    let chatList = this.getChatList();
    let typingItem = chatList?.getListItemAt((chatList?.numListItems ?? 1) - 1) ?? null;
    if (typingItem != null) {
      typingItem.blend = isTyping ? 1 : 0;
    }
  }
  setStateGuardianChatReviewVote(chatRecord) {
    let chatlog = this._window?.findChildByName("chatlog");
    if (chatlog == null) return;
    let dateParts = chatRecord.substring(0, chatRecord.indexOf(";")).match(/\d+/g) ?? [];
    let incidentTime =
      dateParts.length > 5
        ? new Date(
            Number(dateParts[0]),
            Number(dateParts[1]) - 1,
            Number(dateParts[2]),
            Number(dateParts[3]),
            Number(dateParts[4]),
            Number(dateParts[5]),
          )
        : new Date();
    let secondsAgo = (Date.now() - incidentTime.getTime()) / 1e3;
    this.setCaption(
      "incident_time",
      `(${FriendlyTime.getFriendlyTime(this._guideHelp?.habboHelp.localization, secondsAgo, ".ago")})`,
    );
    let reportedUserTemplate = this._window?.findChildByName("reported_user_template");
    let otherUserTemplate = chatlog.getListItemByName("other_user_template");
    let separatorTemplate = this._window?.findChildByName("separator_template");
    if (reportedUserTemplate == null || otherUserTemplate == null || separatorTemplate == null) return;
    chatlog.removeListItems();
    let lastUserId = -1;
    let lastItem = null;
    for (let line of chatRecord.split("\r")) {
      if (line.length === 0) continue;
      let fields = line.split(";", 3);
      if (fields.length < 3) continue;
      let speakerId = Number(fields[1]);
      let message = String(fields[2]).replace("<", "&lt;").replace(">", "&gt;");
      if (speakerId === lastUserId && lastItem != null) {
        let messageText = lastItem.findChildByName("message");
        if (messageText != null) {
          messageText.caption += `
${message}`;
        }
        continue;
      }
      let isPerpetrator = speakerId === 0;
      lastItem = isPerpetrator ? reportedUserTemplate.clone() : otherUserTemplate.clone();
      let speakerLabel = isPerpetrator
        ? (this._guideHelp?.habboHelp.localization?.getLocalization("guide.bully.request.guide.vote.perpetrator", "") ??
          "")
        : (this._guideHelp?.habboHelp.localization?.getLocalizationWithParams(
            "guide.bully.request.guide.vote.anonymous",
            "%ID%",
            "id",
            `${speakerId}`,
          ) ?? "");
      let messageText = lastItem.findChildByName("message");
      if (messageText != null) {
        messageText.caption = `<b>${speakerLabel}:</b> ${message}`;
      }
      chatlog.addListItem(lastItem);
      lastUserId = speakerId;
    }
  }
  showOwnVote(vote) {
    let status = GuideSessionController.statusFromVote(vote);
    this.setCaption(
      "vote_text",
      `${GuideSessionController.STATUS_KEY_PREFIX}${GuideSessionController.STATUS_KEYS[status]}}`,
    );
    let voteImage = this._window?.findChildByName("vote_image");
    if (voteImage != null) {
      voteImage.assetUri = `${GuideSessionController.STATUS_ICON_PREFIX}${GuideSessionController.STATUS_KEYS[status]}`;
    }
  }
  showStatus(itemListWindow, statuses) {
    if (itemListWindow == null || itemListWindow.numListItems === 0) return;
    let templateItem = itemListWindow.getListItemAt(0);
    if (templateItem == null) return;
    let newItem = null;
    for (; itemListWindow.numListItems < statuses.length + 1;) {
      newItem = templateItem.clone();
      itemListWindow.addListItem(newItem);
    }
    newItem?.findChildByName("vote_separator")?.dispose();
    for (let i = 0; i < statuses.length; i++) {
      let listItem = itemListWindow.getListItemAt(i + 1);
      let voteText = listItem?.findChildByName("vote_text");
      let voteImage = listItem?.findChildByName("vote_image");
      let status = statuses[i];
      if (voteText != null) {
        voteText.caption = `${GuideSessionController.STATUS_KEY_PREFIX}${GuideSessionController.STATUS_KEYS[status]}}`;
      }
      this.stopWaitingAnimation(voteImage);
      if (voteImage != null)
        switch (status) {
          case ChatReviewSessionVotingStatusMessageParser.AWAITING_VOTE:
          case ChatReviewSessionVotingStatusMessageParser.FINDING_NEW_VOTER:
            this.startWaitingAnimation(
              voteImage,
              `${GuideSessionController.STATUS_ICON_PREFIX}${GuideSessionController.STATUS_KEYS[status]}`,
              2,
            );
            break;
          default:
            voteImage.assetUri = `${GuideSessionController.STATUS_ICON_PREFIX}${GuideSessionController.STATUS_KEYS[status]}`;
            break;
        }
    }
  }
  static statusFromVote(vote) {
    switch (vote) {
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
  setOnDuty(onDuty) {
    this._onDuty = onDuty;
    if (this._guideHelp?.habboHelp.toolbar != null) {
      this._guideHelp.habboHelp.toolbar.onDuty = onDuty;
    }
  }
  tryOpeningReportWindow() {
    this._guideHelp?.habboHelp.queryForPendingCallsForHelp(HabboHelp.REPORT_TYPE_GUIDE);
  }
  onWaitingAnimationTimer = __name(() => {
    this._waitingAnimationFrame += 1;
    this._waitingAnimations = this._waitingAnimations.filter(
      (animation) => animation.window != null && !animation.window.disposed,
    );
    for (let animation of this._waitingAnimations) this.setAnimationFrame(animation);
  }, "onWaitingAnimationTimer");
  startWaitingAnimation(staticBitmapWrapperWindow, asset, frameCount) {
    if (this._window == null || staticBitmapWrapperWindow == null) return;
    let guideHelpAnimationData = new GuideHelpAnimationData(staticBitmapWrapperWindow, asset, frameCount);
    this.setAnimationFrame(guideHelpAnimationData);
    this._waitingAnimations.push(guideHelpAnimationData);
  }
  setAnimationFrame(animationData) {
    let frame = this._waitingAnimationFrame % animationData.frameCount;
    animationData.window.assetUri = `${animationData.asset}_${frame + 1}`;
  }
  stopWaitingAnimation(staticBitmapWrapperWindow) {
    if (staticBitmapWrapperWindow != null) {
      this._waitingAnimations = this._waitingAnimations.filter(
        (animation) => animation.window !== staticBitmapWrapperWindow,
      );
    }
  }
  onStageMouseMoveWhileDragging = __name(() => {
    this._lastActivityTime = getTimer();
  }, "onStageMouseMoveWhileDragging");
  onIdleCheckTimer = __name(() => {
    let idleTimeout = (this._guideHelp?.habboHelp.getInteger("guidetool.idle.timeout", 300) ?? 300) * 1e3;
    if (this._onDuty && getTimer() - this._lastActivityTime > idleTimeout) {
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
