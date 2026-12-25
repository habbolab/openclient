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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._messageEvents ??= [];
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
  set outsideRoom(outsideRoom) {
    this._outsideRoom = outsideRoom;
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
  set reportedUserId(reportedUserId) {
    if (this._callForHelpManager) {
      this._callForHelpManager.reportedUserId = reportedUserId;
    }
  }
  get reportedUserName() {
    return this._callForHelpManager?.reportedUserName ?? "";
  }
  get reportedRoomId() {
    return this._callForHelpManager?.reportedRoomId ?? -1;
  }
  set reportedRoomId(reportedRoomId) {
    if (this._callForHelpManager) {
      this._callForHelpManager.reportedRoomId = reportedRoomId;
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
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (sessionDataManager) => {
          this._sessionDataManager = sessionDataManager;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboCommunicationManager(), (communicationManager) => {
        this._communicationManager = communicationManager;
      }),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (toolbar) => {
          this._toolbar = toolbar;
        },
        true,
        [
          {
            type: HabboToolbarEvent.TOOLBAR_CLICK,
            callback: __name((event) => this.onHabboToolbarEvent(event), "callback"),
          },
          {
            type: HabboToolbarEvent.GROUP_ROOM_INFO_CLICK,
            callback: __name((event) => this.onHabboToolbarEvent(event), "callback"),
          },
          { type: HabboToolbarEvent.RESIZED, callback: __name((event) => this.onHabboToolbarEvent(event), "callback") },
        ],
      ),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(
        new IIDHabboRoomSessionManager(),
        (roomSessionManager) => {
          this._roomSessionManager = roomSessionManager;
        },
        true,
      ),
      new ComponentDependency(
        new IIDHabboNavigator(),
        (navigator) => {
          this._navigator = navigator;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboTracking(),
        (tracking) => {
          this._tracking = tracking;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboSoundManager(),
        (soundManager) => {
          this._soundManager = soundManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboFriendList(),
        (friendList) => {
          this._friendList = friendList;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboFreeFlowChat(),
        (freeFlowChat) => {
          this._freeFlowChat = freeFlowChat;
        },
        false,
      ),
    ]);
  }
  initComponent() {
    this._messageEvents = [];
    this.addMessageEvent(new UsersMessageEvent(this.onUsers.bind(this)));
    this.addMessageEvent(new RoomReadyMessageEvent(this.onRoomReady.bind(this)));
    this.addMessageEvent(new GetGuestRoomResultEvent(this.onGuestRoomResult.bind(this)));
    this.addMessageEvent(new Game2StageStartingMessageEvent(this.onGameStageStarting.bind(this)));
    this.addMessageEvent(new CallForHelpPendingCallsMessageEvent(this.onPendingCallsForHelp.bind(this)));
    this.addMessageEvent(new CallForHelpPendingCallsDeletedMessageEvent(this.onPendingCallsForHelpDeleted.bind(this)));
    this.addMessageEvent(new CallForHelpDisabledNotifyMessageEvent(this.onCallForHelpDisabledNotify.bind(this)));
    this.addMessageEvent(new GuideReportingStatusMessageEvent(this.onGuideReportingStatus.bind(this)));
    this.addMessageEvent(new RoomEntryInfoMessageEvent(this.onRoomEnter.bind(this)));
    this.addMessageEvent(new CfhTopicsInitMessageEvent(this.onCfhTopics.bind(this)));
    this.addMessageEvent(new MySanctionStatusMessageEvent(this.onMySanctionStatusMessageEvent.bind(this)));
    this.addMessageEvent(new MyCfhReportStatusMessageEvent(this.onMyCfhReportStatusMessageEvent.bind(this)));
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
  addMessageEvent(messageEvent) {
    this._messageEvents.push(this._communicationManager?.addHabboConnectionMessageEvent(messageEvent) ?? messageEvent);
  }
  dispose() {
    if (!this.disposed) {
      if (this._messageEvents.length > 0 && this._communicationManager != null)
        for (let messageEvent of this._messageEvents)
          this._communicationManager.removeHabboConnectionMessageEvent(messageEvent);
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
  getXmlWindow(xmlName, layer = 1) {
    try {
      let asset = this.assets.getAssetByName(`${xmlName}_xml`);
      return asset == null || this._windowManager == null
        ? null
        : this._windowManager.buildFromXML(asset.content, layer);
    } catch {
      return null;
    }
  }
  getModalXmlWindow(xmlName) {
    try {
      let asset = this.assets.getAssetByName(`${xmlName}_xml`);
      return asset == null || this._windowManager == null
        ? null
        : this._windowManager.buildModalDialogFromXML(asset.content);
    } catch {
      return null;
    }
  }
  trackGoogle(category, action, value = -1) {
    this._tracking?.trackGoogle(category, action, value);
  }
  setReportMessage(reportMessage) {
    this._reportMessage = reportMessage;
  }
  sendMessage(messageComposer) {
    this._communicationManager?.connection?.send(messageComposer);
  }
  requestGuide() {
    if (this.getBoolean("guides.enabled")) {
      this._guideHelpManager?.createHelpRequest(GuideTicketType.NEW_USER_TOUR);
    }
  }
  reportBully(reportedUserId) {
    if (this._callForHelpManager != null) {
      this._callForHelpManager.reportBully(reportedUserId, this._currentRoomId);
    }
  }
  startPhotoReportingInNewCfhFlow(reportedUserId, reportedUserName, extraDataId, roomObjectId) {
    if (this._callForHelpManager != null) {
      this._callForHelpManager.reportedRoomId = this._currentRoomId;
      this._callForHelpManager.reportedUserId = reportedUserId;
      this._callForHelpManager.reportedUserName = reportedUserName;
      this._callForHelpManager.reportedRoomObjectId = roomObjectId;
      this._callForHelpManager.reportedExtraDataId = extraDataId;
      this._topicsFlowHelpController?.openReportingContentReasonCategory(HabboHelp.REPORT_TYPE_PHOTO);
    }
  }
  reportUser(reportedUserId, topicId, unusedExtra = null) {
    if (this._callForHelpManager) {
      this._callForHelpManager.reportedUserId = reportedUserId;
    }
    this._topicsFlowHelpController?.openReportingChatLineSelection();
  }
  reportUserName(reportedUserId, reportedUserName) {
    if (this._callForHelpManager != null) {
      this._callForHelpManager.reportedUserId = reportedUserId;
      this._callForHelpManager.reportedUserName = reportedUserName;
      this._callForHelpManager.reportedRoomId = -1;
      this._topicsFlowHelpController?.openReportingUserName();
    }
  }
  reportUserFromIM(reportedUserId) {
    if (this._callForHelpManager) {
      this._callForHelpManager.reportedUserId = reportedUserId;
    }
    this._topicsFlowHelpController?.openReportingIMSelection();
  }
  reportRoom(reportedRoomId, reportedRoomName, reportedRoomDescription) {
    if (this._callForHelpManager != null) {
      this._callForHelpManager.reportedRoomId = reportedRoomId;
      this._callForHelpManager.reportedRoomName = reportedRoomName;
      this._callForHelpManager.reportedUserId = -1;
      this._callForHelpManager.reportedUserName = "";
      this._topicsFlowHelpController?.openReportingContentReasonCategory(HabboHelp.REPORT_TYPE_ROOM);
    }
  }
  reportThread(reportedGroupId, reportedThreadId) {
    if (this._callForHelpManager != null) {
      this._callForHelpManager.reportedGroupId = reportedGroupId;
      this._callForHelpManager.reportedThreadId = reportedThreadId;
      this._topicsFlowHelpController?.openReportingContentReasonCategory(HabboHelp.REPORT_TYPE_THREAD);
    }
  }
  reportMessage(reportedGroupId, reportedThreadId, reportedMessageId) {
    if (this._callForHelpManager != null) {
      this._callForHelpManager.reportedGroupId = reportedGroupId;
      this._callForHelpManager.reportedThreadId = reportedThreadId;
      this._callForHelpManager.reportedMessageId = reportedMessageId;
      this._topicsFlowHelpController?.openReportingContentReasonCategory(HabboHelp.REPORT_TYPE_MESSAGE);
    }
  }
  reportPhoto(extraDataId, topicId, roomId, reportedUserId, roomObjectId) {
    return this._callForHelpManager == null
      ? false
      : topicId === 0
        ? (this._windowManager?.alert("${generic.alert.title}", "${help.cfh.error.notopic}", 0, null), false)
        : (this._callForHelpManager.reportPhoto(extraDataId, topicId, roomId, reportedUserId, roomObjectId), true);
  }
  reportSelfie(extraDataId, message, topicId, roomId, reportedUserId) {
    return this._callForHelpManager == null
      ? false
      : message.length < this.getInteger("help.cfh.length.minimum", 15)
        ? (this._windowManager?.alert("${generic.alert.title}", "${help.cfh.error.msgtooshort}", 0, null), false)
        : (this._callForHelpManager.reportSelfie(extraDataId, message, topicId, roomId, reportedUserId), true);
  }
  showWelcomeScreen(targetIconId, localizationKey, alignment, toolbarWindowId = null) {
    if (this._welcomeScreenController == null || this._welcomeScreenController.disposed) {
      this._welcomeScreenController = new WelcomeScreenController(this);
    }
    this._welcomeScreenController.showWelcomeScreen(targetIconId, localizationKey, alignment, toolbarWindowId);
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
  queryForPendingCallsForHelp(reportType) {
    this._reportType = reportType;
    this.sendMessage(new GetPendingCallsForHelpMessageComposer());
  }
  queryForGuideReportingStatus(requestType) {
    this._requestType = requestType;
    this.sendMessage(new GuideAdvertisementReadMessageComposer());
    this.sendMessage(new GetGuideReportingStatusMessageComposer());
  }
  ignoreAndUnfriendReportedUser(topicId) {
    let reportedUserId = this._callForHelpManager?.reportedUserId ?? 0;
    if (
      !(reportedUserId <= 0 || HabboHelp.TOPICS_WITHOUT_IGNORE_AND_UNFRIEND.includes(topicId)) &&
      (this.sendMessage(new IgnoreUserMessageComposer(reportedUserId)),
      this._friendList?.getFriend(reportedUserId) != null)
    ) {
      let removeFriendMessageComposer = new RemoveFriendMessageComposer();
      removeFriendMessageComposer.addRemovedFriend(reportedUserId);
      this.sendMessage(removeFriendMessageComposer);
    }
  }
  requestSanctionInfo(unused) {
    this.sendMessage(new GetMySanctionStatusMessageComposer());
  }
  requestReportsStatus() {
    this.sendMessage(new GetCfhMyReportStatus());
  }
  openCfhFaq() {
    let property = this.context.configuration?.getProperty("cfh.faq.url") ?? "";
    if (!StringUtil.isEmpty(property)) {
      HabboWebTools.openWebPage(property, "habboMain");
    }
  }
  linkReceived(link) {
    if (link === "help/tour") {
      this.requestGuide();
    }
    if (link.indexOf("help/report/room/") === 0) {
      let parts = link.split("/");
      if (parts.length >= 5) {
        let roomId = Number.parseInt(parts[3] ?? "", 10);
        let roomName = unescape(parts.splice(4).join("/"));
        if (!Number.isNaN(roomId)) {
          this.reportRoom(roomId, roomName, "");
        }
      }
    }
  }
  onPendingCallsForHelp(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, CallForHelpPendingCallsMessageParser);
    if (parser == null) return;
    if (parser.callCount === 0 || (this._reportType === HabboHelp.REPORT_TYPE_PHOTO && parser.callCount < 3)) {
      this.proceedWithReporting();
      return;
    }
    let pendingMessages = parser.callArray.slice(0, 10).map((call) => call.message).join(`
`);
    this._callForHelpManager?.showPendingRequest(pendingMessages);
  }
  onPendingCallsForHelpDeleted() {
    this._topicsFlowHelpController?.submitCallForHelp(false);
  }
  onGuideReportingStatus(guideReportingStatusMessageEvent) {
    let parser = ClassUtils.getParserAs(guideReportingStatusMessageEvent, GuideReportingStatusMessageParser);
    if (parser != null)
      switch (parser.statusCode) {
        case GuideReportingStatusMessageParser.GUIDE_REPORTING_STATUS_OK:
          this.toggleNewHelpWindow();
          break;
        case GuideReportingStatusMessageParser.GUIDE_REPORTING_STATUS_PENDING_TICKET:
          if (parser.pendingTicket) {
            this._guideHelpManager?.showPendingTicket(parser.pendingTicket);
          }
          break;
        default:
          this._guideHelpManager?.showFeedback(parser.localizationCode);
          break;
      }
  }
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
  onCallForHelpDisabledNotify(callForHelpDisabledNotifyMessageEvent) {
    this._windowManager?.simpleAlert(
      "${help.emergency.global_mute.caption}",
      "${help.emergency.global_mute.subtitle}",
      "${help.emergency.global_mute.message}",
      "${help.emergency.global_mute.link}",
      callForHelpDisabledNotifyMessageEvent.getParser().infoUrl,
    );
  }
  onUsers(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, UsersMessageParser);
    if (parser != null)
      for (let i = 0; i < parser.getUserCount(); i++) {
        let user = parser.getUser(i);
        if (user.webID !== this.ownUserId && user.userType === RoomObjectTypeEnum.OBJECT_TYPE_USER) {
          this._userRegistry.registerUser(user.webID, user.name, user.figure);
        }
      }
  }
  onGameStageStarting(game2StageStartingMessageEvent) {
    let parser = ClassUtils.getParserAs(game2StageStartingMessageEvent, Game2StageStartingMessageParser);
    if (parser == null) return;
    let roomId = this._userRegistry.roomId;
    let roomName = this._userRegistry.roomName;
    this._userRegistry.registerRoom(-1, "SnowStorm");
    for (let gameObject of parser.gameObjects?.gameObjects ?? []) {
      let gameUser = gameObject;
      if (gameUser.userId != null && gameUser.userId !== this.ownUserId) {
        this._userRegistry.registerUser(gameUser.userId, gameUser.name ?? "", gameUser.figure ?? "");
      }
    }
    this._userRegistry.registerRoom(roomId, roomName);
  }
  onRoomReady(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, RoomReadyMessageParser);
    if (parser != null) {
      this._userRegistry.registerRoom(parser.roomId, "");
    }
  }
  onGuestRoomResult(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, GetGuestRoomResultMessageParser);
    if (parser != null && parser.data != null) {
      this._userRegistry.registerRoom(parser.data.flatId, parser.data.roomName);
    }
  }
  onRoomEnter(roomEntryInfoMessageEvent) {
    let parser = ClassUtils.getParserAs(roomEntryInfoMessageEvent, RoomEntryInfoMessageParser);
    if (parser != null) {
      this._currentRoomId = parser.guestRoomId;
    }
  }
  onCfhTopics(cfhTopicsInitMessageEvent) {
    let parser = ClassUtils.getParserAs(cfhTopicsInitMessageEvent, CfhTopicsInitMessageParser);
    if (parser != null) {
      this._callForHelpCategories = parser.callForHelpCategories ?? [];
    }
  }
  onMySanctionStatusMessageEvent(mySanctionStatusMessageEvent) {
    this._sanctionInfo?.openWindow(mySanctionStatusMessageEvent);
  }
  onMyCfhReportStatusMessageEvent(myCfhReportStatusMessageEvent) {
    this._reportStatus?.openWindow(myCfhReportStatusMessageEvent);
  }
  onHabboToolbarEvent = __name((toolbarEvent) => {
    this._welcomeScreenController?.onHabboToolbarEvent(toolbarEvent);
    this._guideHelpManager?.onHabboToolbarEvent(toolbarEvent);
  }, "onHabboToolbarEvent");
};
