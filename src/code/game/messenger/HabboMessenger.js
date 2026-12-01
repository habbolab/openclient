var HabboMessenger = class extends Component {
  static {
    __name(this, "HabboMessenger");
  }
  _mainView = null;
  _unseenMiniMailMessageCount = 0;
  _roomInvitesIgnored = false;
  _onlineIndicatorPreference = OnlineIndicatorPreferenceEnum.EVERYONE;
  _followingToGroupRoom = false;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDHabboSoundManager(), (e) => {
        this._soundManager = e;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communication = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localization = e;
      }),
      new ComponentDependency(new IIDHabboFriendList(), (e) => {
        this._friendList = e;
      }),
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionDataManager = e;
      }),
      new ComponentDependency(new IIDHabboTracking(), (e) => {
        this._tracking = e;
      }),
      new ComponentDependency(new IIDHabboHelp(), (e) => {
        this._help = e;
      }),
      new ComponentDependency(
        new IIDHabbiconController(),
        (e) => {
          this._habbiconController = e;
        },
        false,
      ),
    ]);
  }
  initComponent() {
    this._messageEvents = [];
    this.addMessageEvent(new MessengerInitEvent((e) => this.onMessengerInit(e)));
    this.addMessageEvent(new AccountPreferencesEvent((e) => this.onAccountPreferences(e)));
    this.addMessageEvent(new HabboGroupDetailsMessageEvent((e) => this.onHabboGroupDetails(e)));
    if (this.getBoolean("client.minimail.embed.enabled")) {
      this.addMessageEvent(new MiniMailNewMessageEvent((e) => this.onMiniMailMessage(e)));
      this.addMessageEvent(new MiniMailUnreadCountEvent((e) => this.onMiniMailUnreadCount(e)));
    }
    this.context.addLinkEventTracker(this);
  }
  dispose() {
    if (!this.disposed) {
      if (this._communication != null)
        for (let e of this._messageEvents) this._communication.removeHabboConnectionMessageEvent(e);
      this.context.removeLinkEventTracker(this);
      this._mainView?.dispose();
      this._mainView = null;
      super.dispose();
    }
  }
  get localization() {
    return this._localization;
  }
  get windowManager() {
    return this._windowManager;
  }
  get habbiconController() {
    return this._habbiconController;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get followingToGroupRoom() {
    return this._followingToGroupRoom;
  }
  set followingToGroupRoom(e) {
    this._followingToGroupRoom = e;
  }
  get linkPattern() {
    return "messenger/";
  }
  startConversation(e) {
    this._mainView?.startConversation(e);
    this._mainView?.show(true);
  }
  closeConversation(e) {
    this._mainView?.hideConversation(e);
  }
  getOnlineIndicatorPreference() {
    return this._unseenMiniMailMessageCount;
  }
  setFollowingAllowed(e, t) {
    this._mainView?.setFollowingAllowed(e, t);
  }
  setOnlineStatus(e, t) {
    this._mainView?.setOnlineStatus(e, t);
  }
  send(e) {
    this._communication?.connection.send(e);
  }
  playSendSound() {
    this._soundManager?.playSound(HabboSoundTypesEnum.SOUND_MESSAGE_SENT);
  }
  isOpen() {
    return this._mainView?.isOpen ?? false;
  }
  toggleMessenger() {
    this._mainView?.toggle();
  }
  hideTransientSelectors() {
    this._mainView?.hideTransientSelectors();
  }
  getText(e) {
    return this._localization?.getLocalization(e, e) ?? e;
  }
  getRoomInvitesIgnored() {
    return this._roomInvitesIgnored;
  }
  getUnseenMiniMailMessageCount(e) {
    this._roomInvitesIgnored = e;
  }
  getOnlineIndicatorSetting() {
    return this._onlineIndicatorPreference;
  }
  setOnlineIndicatorPreference(e) {
    this._onlineIndicatorPreference = e | 0;
  }
  conversationCountUpdated(e, t) {
    this.events.dispatchEvent?.(
      new ActiveConversationEvent(ActiveConversationEvent.ACTIVE_CONVERSATION_COUNT_CHANGED, e, t),
    );
  }
  getXmlWindow(e) {
    let r = this.assets.getAssetByName(`${e}_xml`)?.content ?? null;
    return r == null ? null : (this._windowManager?.buildFromXML(r) ?? null);
  }
  trackGoogle(e, t, r = -1) {
    this._tracking?.trackGoogle(e, t, r);
  }
  getFriend(e, t = null) {
    let r = this._friendList?.getFriend(e) ?? null;
    return r == null && t != null ? new DummyFriend(t.senderId, t.senderName ?? "", t.senderFigure ?? "") : r;
  }
  reportUser(e) {
    this._help?.reportUserFromIM(e);
  }
  linkReceived(e) {
    let t = e.split("/");
    if (t.length < 2) return;
    let r = Number(t[1]);
    if (!Number.isNaN(r)) {
      this.startConversation(r);
    }
  }
  addMessageEvent(e) {
    this._messageEvents.push(this._communication?.addHabboConnectionMessageEvent(e) ?? e);
  }
  playMessageReceivedSound() {
    this._soundManager?.playSound(HabboSoundTypesEnum.SOUND_MESSAGE_RECEIVED);
  }
  onMiniMailMessage = __name((e) => {
    this._unseenMiniMailMessageCount += 1;
    this.playMessageReceivedSound();
    this.events.dispatchEvent?.(
      new MiniMailMessageEvent(MiniMailMessageEvent.NEW_MESSAGE_NOTIFICATION, this._unseenMiniMailMessageCount),
    );
  }, "onMiniMailMessage");
  onMiniMailUnreadCount = __name((e) => {
    let t = ClassUtils.getParserAs(e, MiniMailUnreadCountMessageParser);
    if (t != null) {
      this._unseenMiniMailMessageCount = t.unreadMessageCount;
      this.events.dispatchEvent?.(
        new MiniMailMessageEvent(MiniMailMessageEvent.UNREAD, this._unseenMiniMailMessageCount),
      );
    }
  }, "onMiniMailUnreadCount");
  onAccountPreferences = __name((e) => {
    this._roomInvitesIgnored = e.getParser().roomInvitesIgnored;
    this._onlineIndicatorPreference = e.getParser().onlineIndicatorPreference;
  }, "onAccountPreferences");
  onHabboGroupDetails = __name((e) => {
    if (this._followingToGroupRoom) {
      this._followingToGroupRoom = false;
      this.send(new OpenFlatConnectionMessageComposer(e.data.roomId));
    }
  }, "onHabboGroupDetails");
  onMessengerInit = __name((e) => {
    this._mainView = new MainView(this);
    this.addMessageEvent(new NewConsoleMessageEvent(this.onNewConsoleMessage));
    this.addMessageEvent(new ConsoleMessageHistoryEvent(this.onConsoleHistory));
    this.addMessageEvent(new InstantMessageErrorEvent(this.onInstantMessageError));
    this.addMessageEvent(new RoomInviteEvent(this.onRoomInvite));
  }, "onMessengerInit");
  onNewConsoleMessage = __name((e) => {
    let t = ClassUtils.getParserAs(e, NewConsoleMessageMessageParser);
    if (t != null) {
      this._mainView?.addConsoleMessage(
        t.chatId | 0,
        t.messageType,
        t.messageText,
        t.habbiconId,
        t.secondsSinceSent,
        t.messageId,
        t.confirmationId,
        t.senderId | 0,
        t.senderName,
        t.senderFigure,
      );
      if (this._mainView != null && !this._mainView.isOpen) {
        this.playMessageReceivedSound();
      }
    }
  }, "onNewConsoleMessage");
  onConsoleHistory = __name((e) => {
    let t = ClassUtils.getParserAs(e, ConsoleMessageHistoryMessageParser);
    if (t != null) {
      this._mainView?.loadMessageHistory(t.chatId | 0, t.historyFragment);
    }
  }, "onConsoleHistory");
  onRoomInvite = __name((e) => {
    let t = ClassUtils.getParserAs(e, RoomInviteMessageParser);
    if (t != null) {
      this._mainView?.addRoomInvite(t.senderId, t.messageText);
      if (this._mainView != null && !this._mainView.isOpen) {
        this.playMessageReceivedSound();
      }
    }
  }, "onRoomInvite");
  onInstantMessageError = __name((e) => {
    let t = ClassUtils.getParserAs(e, InstantMessageErrorMessageParser);
    if (t != null) {
      this._mainView?.onInstantMessageError(t.userId, t.errorCode, t.message);
    }
  }, "onInstantMessageError");
};
