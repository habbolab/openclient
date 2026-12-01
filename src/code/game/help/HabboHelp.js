var HabboHelp = class HabboHelp extends Component {
  static {
    __name(this, "HabboHelp");
  }
  static REPORT_TYPE_EMERGENCY = 1;
  static REPORT_TYPE_GUIDE = 2;
  static REPORT_TYPE_IM = 3;
  static REPORT_TYPE_ROOM = 4;
  static REPORT_TYPE_BULLY = 6;
  static REPORT_TYPE_THREAD = 7;
  static REPORT_TYPE_MESSAGE = 8;
  static REPORT_TYPE_PHOTO = 9;
  static TOPICS_WITHOUT_IGNORE_AND_UNFRIEND = [21];
  _messageEvents = [];
  _welcomeScreenController = null;
  _habboWayController = null;
  _habboWayQuizController = null;
  _safetyBookletController = null;
  _userRegistry = new UserRegistry();
  _chatRegistry = new ChatRegistry();
  _instantMessageRegistry = new InstantMessageRegistry();
  _outsideRoom = false;
  _reportType = 0;
  _reportMessage = null;
  _requestType = -1;
  _currentRoomId = 0;
  _callForHelpCategories = [];
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get localization() {
    return this._localizationManager;
  }
  get windowManager() {
    return this._windowManager;
  }
  get toolbar() {
    return this._toolbar;
  }
  get roomSessionManager() {
    return this._roomSessionManager;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get communicationManager() {
    return this._communicationManager;
  }
  get navigator() {
    return this._navigator;
  }
  get tracking() {
    return this._tracking;
  }
  get soundManager() {
    return this._soundManager;
  }
  get freeFlowChat() {
    return this._freeFlowChat;
  }
  get friendList() {
    return this._friendList;
  }
  get newUserTourEnabled() {
    return this.getBoolean("guide.help.new.user.tour.enabled");
  }
  get newIdentity() {
    return this.getInteger("new.identity", 0) > 0;
  }
  get citizenshipEnabled() {
    return this.getBoolean("talent.track.citizenship.enabled");
  }
  get safetyQuizDisabled() {
    return this.getBoolean("safety_quiz.disabled");
  }
  get outsideRoom() {
    return this._outsideRoom;
  }
  set outsideRoom(e) {
    this._outsideRoom = e;
  }
  get userRegistry() {
    return this._userRegistry;
  }
  get chatRegistry() {
    return this._chatRegistry;
  }
  get instantMessageRegistry() {
    return this._instantMessageRegistry;
  }
  get callForHelpCategories() {
    return this._callForHelpCategories;
  }
  get guardiansEnabled() {
    return this.getBoolean("guardians.enabled");
  }
  get linkPattern() {
    return "help/";
  }
  get guideHelpManager() {
    return this._guideHelpManager;
  }
  get callForHelpManager() {
    return this._callForHelpManager;
  }
  get ownUserName() {
    return this._nameChangeController?.ownUserName ?? "";
  }
  get ownUserId() {
    return this._nameChangeController?.ownUserId ?? 0;
  }
  get reportedUserId() {
    return this._callForHelpManager?.reportedUserId ?? -1;
  }
  set reportedUserId(e) {
    if (this._callForHelpManager) {
      this._callForHelpManager.reportedUserId = e;
    }
  }
  get reportedUserName() {
    return this._callForHelpManager?.reportedUserName ?? "";
  }
  get reportedRoomId() {
    return this._callForHelpManager?.reportedRoomId ?? -1;
  }
  set reportedRoomId(e) {
    if (this._callForHelpManager) {
      this._callForHelpManager.reportedRoomId = e;
    }
  }
  get reportedExtraDataId() {
    return this._callForHelpManager?.reportedExtraDataId ?? "";
  }
  get reportedRoomObjectId() {
    return this._callForHelpManager?.reportedRoomObjectId ?? -1;
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (e) => {
          this._sessionDataManager = e;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communicationManager = e;
      }),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (e) => {
          this._toolbar = e;
        },
        true,
        [
          { type: HabboToolbarEvent.TOOLBAR_CLICK, callback: __name((e) => this.onHabboToolbarEvent(e), "callback") },
          {
            type: HabboToolbarEvent.GROUP_ROOM_INFO_CLICK,
            callback: __name((e) => this.onHabboToolbarEvent(e), "callback"),
          },
          { type: HabboToolbarEvent.RESIZED, callback: __name((e) => this.onHabboToolbarEvent(e), "callback") },
        ],
      ),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localizationManager = e;
      }),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (e) => {
          this._roomSessionManager = e;
        },
        true,
      ),
      new ComponentDependency(
        new IIDHabboNavigator(),
        (e) => {
          this._navigator = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboTracking(),
        (e) => {
          this._tracking = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboSoundManager(),
        (e) => {
          this._soundManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboFriendList(),
        (e) => {
          this._friendList = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboFreeFlowChat(),
        (e) => {
          this._freeFlowChat = e;
        },
        false,
      ),
    ]);
  }
  initComponent() {
    this.addMessageEvent(new UsersMessageEvent(this.onUsers));
    this.addMessageEvent(new RoomReadyMessageEvent(this.onRoomReady));
    this.addMessageEvent(new GetGuestRoomResultEvent(this.onGuestRoomResult));
    this.addMessageEvent(new Game2StageStartingMessageEvent(this.onGameStageStarting));
    this.addMessageEvent(new CallForHelpPendingCallsMessageEvent(this.onPendingCallsForHelp));
    this.addMessageEvent(new CallForHelpPendingCallsDeletedMessageEvent(this.onPendingCallsForHelpDeleted));
    this.addMessageEvent(new CallForHelpDisabledNotifyMessageEvent(this.onCallForHelpDisabledNotify));
    this.addMessageEvent(new GuideReportingStatusMessageEvent(this.onGuideReportingStatus));
    this.addMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEnter));
    this.addMessageEvent(new CfhTopicsInitMessageEvent(this.onCfhTopics));
    this.addMessageEvent(new MySanctionStatusMessageEvent(this.onMySanctionStatusMessageEvent));
    this.addMessageEvent(new MyCfhReportStatusMessageEvent(this.onMyCfhReportStatusMessageEvent));
    this._chatEventHandler = new CfhChatEventHandler(this);
    this._guideHelpManager = new GuideHelpManager(this);
    this._callForHelpManager = new CallForHelpManager(this);
    this._nameChangeController = new NameChangeController(this);
    this._instantMessageEventHandler = new InstantMessageEventHandler(this);
    this._topicsFlowHelpController = new TopicsFlowHelpController(this);
    this._sanctionInfo = new SanctionInfo(this);
    this._reportStatus = new MyReportStatus(this);
    this.context.addLinkEventTracker?.(this);
    if (this.getBoolean("show.sanction.info.on.login") && Math.random() < 0.2) {
      this.requestSanctionInfo(true);
    }
  }
  addMessageEvent(e) {
    this._messageEvents.push(this._communicationManager?.addHabboConnectionMessageEvent(e) ?? e);
  }
  dispose() {
    if (!this.disposed) {
      if (this._messageEvents.length > 0 && this._communicationManager != null)
        for (let e of this._messageEvents) this._communicationManager.removeHabboConnectionMessageEvent(e);
      this._messageEvents = [];
      this._safetyBookletController?.dispose();
      this._safetyBookletController = null;
      this._habboWayController?.dispose();
      this._habboWayController = null;
      this._welcomeScreenController?.dispose();
      this._welcomeScreenController = null;
      this._nameChangeController?.dispose();
      this._nameChangeController = null;
      this._guideHelpManager?.dispose();
      this._guideHelpManager = null;
      this._callForHelpManager?.dispose();
      this._callForHelpManager = null;
      this._habboWayQuizController?.dispose();
      this._habboWayQuizController = null;
      this._topicsFlowHelpController?.dispose();
      this._topicsFlowHelpController = null;
      this._sanctionInfo?.dispose();
      this._sanctionInfo = null;
      this._reportStatus?.dispose();
      this._reportStatus = null;
      this.context.removeLinkEventTracker?.(this);
      super.dispose();
    }
  }
  getXmlWindow(e, t = 1) {
    try {
      let a = this.assets.getAssetByName(`${e}_xml`);
      return a == null || this._windowManager == null ? null : this._windowManager.buildFromXML(a.content, t);
    } catch {
      return null;
    }
  }
  getModalXmlWindow(e) {
    try {
      let r = this.assets.getAssetByName(`${e}_xml`);
      return r == null || this._windowManager == null ? null : this._windowManager.buildModalDialogFromXML(r.content);
    } catch {
      return null;
    }
  }
  trackGoogle(e, t, r = -1) {
    this._tracking?.trackGoogle(e, t, r);
  }
  setReportMessage(e) {
    this._reportMessage = e;
  }
  sendMessage(e) {
    this._communicationManager?.connection?.send(e);
  }
  requestGuide() {
    if (this.getBoolean("guides.enabled")) {
      this._guideHelpManager?.createHelpRequest(GuideTicketType.NEW_USER_TOUR);
    }
  }
  reportBully(e) {
    if (this._callForHelpManager != null) {
      this._callForHelpManager.reportBully(e, this._currentRoomId);
    }
  }
  startPhotoReportingInNewCfhFlow(e, t, r, a) {
    if (this._callForHelpManager != null) {
      this._callForHelpManager.reportedRoomId = this._currentRoomId;
      this._callForHelpManager.reportedUserId = e;
      this._callForHelpManager.reportedUserName = t;
      this._callForHelpManager.reportedRoomObjectId = a;
      this._callForHelpManager.reportedExtraDataId = r;
      this._topicsFlowHelpController?.openReportingContentReasonCategory(HabboHelp.REPORT_TYPE_PHOTO);
    }
  }
  reportUser(e, t, r = null) {
    if (this._callForHelpManager) {
      this._callForHelpManager.reportedUserId = e;
    }
    this._topicsFlowHelpController?.openReportingChatLineSelection();
  }
  reportUserName(e, t) {
    if (this._callForHelpManager != null) {
      this._callForHelpManager.reportedUserId = e;
      this._callForHelpManager.reportedUserName = t;
      this._callForHelpManager.reportedRoomId = -1;
      this._topicsFlowHelpController?.openReportingUserName();
    }
  }
  reportUserFromIM(e) {
    if (this._callForHelpManager) {
      this._callForHelpManager.reportedUserId = e;
    }
    this._topicsFlowHelpController?.openReportingIMSelection();
  }
  reportRoom(e, t, r) {
    if (this._callForHelpManager != null) {
      this._callForHelpManager.reportedRoomId = e;
      this._callForHelpManager.reportedRoomName = t;
      this._callForHelpManager.reportedUserId = -1;
      this._callForHelpManager.reportedUserName = "";
      this._topicsFlowHelpController?.openReportingContentReasonCategory(HabboHelp.REPORT_TYPE_ROOM);
    }
  }
  reportThread(e, t) {
    if (this._callForHelpManager != null) {
      this._callForHelpManager.reportedGroupId = e;
      this._callForHelpManager.reportedThreadId = t;
      this._topicsFlowHelpController?.openReportingContentReasonCategory(HabboHelp.REPORT_TYPE_THREAD);
    }
  }
  reportMessage(e, t, r) {
    if (this._callForHelpManager != null) {
      this._callForHelpManager.reportedGroupId = e;
      this._callForHelpManager.reportedThreadId = t;
      this._callForHelpManager.reportedMessageId = r;
      this._topicsFlowHelpController?.openReportingContentReasonCategory(HabboHelp.REPORT_TYPE_MESSAGE);
    }
  }
  reportPhoto(e, t, r, a, s) {
    return this._callForHelpManager == null
      ? false
      : t === 0
        ? (this._windowManager?.alert("${generic.alert.title}", "${help.cfh.error.notopic}", 0, null), false)
        : (this._callForHelpManager.reportPhoto(e, t, r, a, s), true);
  }
  reportSelfie(e, t, r, a, s) {
    return this._callForHelpManager == null
      ? false
      : t.length < this.getInteger("help.cfh.length.minimum", 15)
        ? (this._windowManager?.alert("${generic.alert.title}", "${help.cfh.error.msgtooshort}", 0, null), false)
        : (this._callForHelpManager.reportSelfie(e, t, r, a, s), true);
  }
  showWelcomeScreen(e, t, r, a = null) {
    if (this._welcomeScreenController == null || this._welcomeScreenController.disposed) {
      this._welcomeScreenController = new WelcomeScreenController(this);
    }
    this._welcomeScreenController.showWelcomeScreen(e, t, r, a);
  }
  showHabboWay() {
    this._habboWayController ??= new HabboWayController(this);
    this._habboWayController.showHabboWay();
  }
  closeHabboWay() {
    this._habboWayController?.closeWindow();
  }
  showSafetyBooklet() {
    this._safetyBookletController ??= new SafetyBookletController(this);
    this._safetyBookletController.openSafetyBooklet();
  }
  closeSafetyBooklet() {
    this._safetyBookletController?.closeWindow();
  }
  showHabboWayQuiz() {
    this._habboWayQuizController ??= new HabboWayQuizController(this);
    this._habboWayQuizController.showHabboWayQuiz();
  }
  showSafetyQuiz() {
    this._habboWayQuizController ??= new HabboWayQuizController(this);
    this._habboWayQuizController.showSafetyQuiz();
  }
  showTourPopup() {
    this._guideHelpManager?.openTourPopup();
  }
  startNameChange() {
    this._nameChangeController?.showView();
  }
  startEmergencyRequest() {
    this._callForHelpManager?.openEmergencyHelpRequest();
  }
  toggleNewHelpWindow() {
    this._topicsFlowHelpController?.toggleWindow();
  }
  queryForPendingCallsForHelp(e) {
    this._reportType = e;
    this.sendMessage(new GetPendingCallsForHelpMessageComposer());
  }
  queryForGuideReportingStatus(e) {
    this._requestType = e;
    this.sendMessage(new GuideAdvertisementReadMessageComposer());
    this.sendMessage(new GetGuideReportingStatusMessageComposer());
  }
  ignoreAndUnfriendReportedUser(e) {
    let t = this._callForHelpManager?.reportedUserId ?? 0;
    if (
      !(t <= 0 || HabboHelp.TOPICS_WITHOUT_IGNORE_AND_UNFRIEND.includes(e)) &&
      (this.sendMessage(new IgnoreUserMessageComposer(t)), this._friendList?.getFriend(t) != null)
    ) {
      let r = new RemoveFriendMessageComposer();
      r.addRemovedFriend(t);
      this.sendMessage(r);
    }
  }
  requestSanctionInfo(e) {
    this.sendMessage(new GetMySanctionStatusMessageComposer());
  }
  requestReportsStatus() {
    this.sendMessage(new GetCfhMyReportStatus());
  }
  openCfhFaq() {
    let e = this.context.configuration?.getProperty("cfh.faq.url") ?? "";
    if (!StringUtil.isEmpty(e)) {
      HabboWebTools.openWebPage(e, "habboMain");
    }
  }
  linkReceived(e) {
    if (e === "help/tour") {
      this.requestGuide();
    }
    if (e.indexOf("help/report/room/") === 0) {
      let t = e.split("/");
      if (t.length >= 5) {
        let r = Number.parseInt(t[3] ?? "", 10);
        let a = unescape(t.splice(4).join("/"));
        if (!Number.isNaN(r)) {
          this.reportRoom(r, a, "");
        }
      }
    }
  }
  onPendingCallsForHelp = __name((e) => {
    let t = ClassUtils.getParserAs(e, CallForHelpPendingCallsMessageParser);
    if (t == null) return;
    if (t.callCount === 0 || (this._reportType === HabboHelp.REPORT_TYPE_PHOTO && t.callCount < 3)) {
      this.proceedWithReporting();
      return;
    }
    let r = t.callArray.slice(0, 10).map((a) => a.message).join(`
`);
    this._callForHelpManager?.showPendingRequest(r);
  }, "onPendingCallsForHelp");
  onPendingCallsForHelpDeleted = __name(() => {
    this._topicsFlowHelpController?.submitCallForHelp(false);
  }, "onPendingCallsForHelpDeleted");
  onGuideReportingStatus = __name((e) => {
    let t = ClassUtils.getParserAs(e, GuideReportingStatusMessageParser);
    if (t != null)
      switch (t.statusCode) {
        case GuideReportingStatusMessageParser.GUIDE_REPORTING_STATUS_OK:
          this.toggleNewHelpWindow();
          break;
        case GuideReportingStatusMessageParser.GUIDE_REPORTING_STATUS_PENDING_TICKET:
          if (t.pendingTicket) {
            this._guideHelpManager?.showPendingTicket(t.pendingTicket);
          }
          break;
        default:
          this._guideHelpManager?.showFeedback(t.localizationCode);
          break;
      }
  }, "onGuideReportingStatus");
  proceedWithReporting() {
    switch (this._reportType) {
      case HabboHelp.REPORT_TYPE_EMERGENCY:
      case HabboHelp.REPORT_TYPE_IM:
      case HabboHelp.REPORT_TYPE_ROOM:
      case HabboHelp.REPORT_TYPE_THREAD:
      case HabboHelp.REPORT_TYPE_MESSAGE:
        this._callForHelpManager?.showEmergencyHelpRequest(this._reportType);
        break;
      case HabboHelp.REPORT_TYPE_GUIDE:
        this._guideHelpManager?.openReportWindow();
        break;
      case HabboHelp.REPORT_TYPE_PHOTO:
        if (this._reportMessage) {
          this.sendMessage(this._reportMessage);
        }
        this._reportMessage = null;
        break;
    }
    this._reportType = 0;
  }
  onCallForHelpDisabledNotify = __name((e) => {
    this._windowManager?.simpleAlert(
      "${help.emergency.global_mute.caption}",
      "${help.emergency.global_mute.subtitle}",
      "${help.emergency.global_mute.message}",
      "${help.emergency.global_mute.link}",
      e.getParser().infoUrl,
    );
  }, "onCallForHelpDisabledNotify");
  onUsers = __name((e) => {
    let t = ClassUtils.getParserAs(e, UsersMessageParser);
    if (t != null)
      for (let r = 0; r < t.getUserCount(); r++) {
        let a = t.getUser(r);
        if (a.webID !== this.ownUserId && a.userType === RoomObjectTypeEnum.OBJECT_TYPE_USER) {
          this._userRegistry.registerUser(a.webID, a.name, a.figure);
        }
      }
  }, "onUsers");
  onGameStageStarting = __name((e) => {
    let t = ClassUtils.getParserAs(e, Game2StageStartingMessageParser);
    if (t == null) return;
    let r = this._userRegistry.roomId;
    let a = this._userRegistry.roomName;
    this._userRegistry.registerRoom(-1, "SnowStorm");
    for (let s of t.gameObjects?.gameObjects ?? []) {
      let o = s;
      if (o.userId != null && o.userId !== this.ownUserId) {
        this._userRegistry.registerUser(o.userId, o.name ?? "", o.figure ?? "");
      }
    }
    this._userRegistry.registerRoom(r, a);
  }, "onGameStageStarting");
  onRoomReady = __name((e) => {
    let t = ClassUtils.getParserAs(e, RoomReadyMessageParser);
    if (t != null) {
      this._userRegistry.registerRoom(t.roomId, "");
    }
  }, "onRoomReady");
  onGuestRoomResult = __name((e) => {
    let t = ClassUtils.getParserAs(e, GetGuestRoomResultMessageParser);
    if (t != null && t.data != null) {
      this._userRegistry.registerRoom(t.data.flatId, t.data.roomName);
    }
  }, "onGuestRoomResult");
  onRoomEnter = __name((e) => {
    let t = ClassUtils.getParserAs(e, RoomEntryInfoMessageParser);
    if (t != null) {
      this._currentRoomId = t.guestRoomId;
    }
  }, "onRoomEnter");
  onCfhTopics = __name((e) => {
    let t = ClassUtils.getParserAs(e, CfhTopicsInitMessageParser);
    if (t != null) {
      this._callForHelpCategories = t.callForHelpCategories ?? [];
    }
  }, "onCfhTopics");
  onMySanctionStatusMessageEvent = __name((e) => {
    this._sanctionInfo?.openWindow(e);
  }, "onMySanctionStatusMessageEvent");
  onMyCfhReportStatusMessageEvent = __name((e) => {
    this._reportStatus?.openWindow(e);
  }, "onMyCfhReportStatusMessageEvent");
  onHabboToolbarEvent = __name((e) => {
    this._welcomeScreenController?.onHabboToolbarEvent(e);
    this._guideHelpManager?.onHabboToolbarEvent(e);
  }, "onHabboToolbarEvent");
};
