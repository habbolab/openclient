var HabboMessenger = class extends Component {
  static {
    __name(this, "HabboMessenger");
  }
  _mainView = null;
  _unseenMiniMailMessageCount = 0;
  _roomInvitesIgnored = false;
  _onlineIndicatorPreference = OnlineIndicatorPreferenceEnum.EVERYONE;
  _followingToGroupRoom = false;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboSoundManager(), (soundManager) => {
        this._soundManager = soundManager;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(new IIDHabboFriendList(), (friendList) => {
        this._friendList = friendList;
      }),
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(new IIDHabboTracking(), (tracking) => {
        this._tracking = tracking;
      }),
      new ComponentDependency(new IIDHabboHelp(), (help) => {
        this._help = help;
      }),
      new ComponentDependency(
        new IIDHabbiconController(),
        (habbiconController) => {
          this._habbiconController = habbiconController;
        },
        false,
      ),
    ]);
  }
  initComponent() {
    this._messageEvents = [];
    this.addMessageEvent(new MessengerInitEvent((event) => this.onMessengerInit(event)));
    this.addMessageEvent(new AccountPreferencesEvent((event) => this.onAccountPreferences(event)));
    this.addMessageEvent(new HabboGroupDetailsMessageEvent((event) => this.onHabboGroupDetails(event)));
    if (this.getBoolean("client.minimail.embed.enabled")) {
      this.addMessageEvent(new MiniMailNewMessageEvent((event) => this.onMiniMailMessage(event)));
      this.addMessageEvent(new MiniMailUnreadCountEvent((event) => this.onMiniMailUnreadCount(event)));
    }
    this.context.addLinkEventTracker(this);
  }
  dispose() {
    if (!this.disposed) {
      if (this._messageEvents != null && this._communication != null)
        for (let messageEvent of this._messageEvents)
          this._communication.removeHabboConnectionMessageEvent(messageEvent);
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
  set followingToGroupRoom(followingToGroupRoom) {
    this._followingToGroupRoom = followingToGroupRoom;
  }
  get linkPattern() {
    return "messenger/";
  }
  startConversation(conversationId) {
    this._mainView?.startConversation(conversationId);
    this._mainView?.show(true);
  }
  closeConversation(conversationId) {
    this._mainView?.hideConversation(conversationId);
  }
  getOnlineIndicatorPreference() {
    return this._unseenMiniMailMessageCount;
  }
  setFollowingAllowed(conversationId, followingAllowed) {
    this._mainView?.setFollowingAllowed(conversationId, followingAllowed);
  }
  setOnlineStatus(conversationId, online) {
    this._mainView?.setOnlineStatus(conversationId, online);
  }
  send(messageComposer) {
    this._communication?.connection.send(messageComposer);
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
  getText(key) {
    return this._localization?.getLocalization(key, key) ?? key;
  }
  getRoomInvitesIgnored() {
    return this._roomInvitesIgnored;
  }
  getUnseenMiniMailMessageCount(roomInvitesIgnored) {
    this._roomInvitesIgnored = roomInvitesIgnored;
  }
  getOnlineIndicatorSetting() {
    return this._onlineIndicatorPreference;
  }
  setOnlineIndicatorPreference(onlineIndicatorPreference) {
    this._onlineIndicatorPreference = onlineIndicatorPreference | 0;
  }
  conversationCountUpdated(activeConversationsCount, hasUnread) {
    this.events.dispatchEvent?.(
      new ActiveConversationEvent(
        ActiveConversationEvent.ACTIVE_CONVERSATION_COUNT_CHANGED,
        activeConversationsCount,
        hasUnread,
      ),
    );
  }
  getXmlWindow(name) {
    let content = this.assets.getAssetByName(`${name}_xml`)?.content ?? null;
    return content == null ? null : (this._windowManager?.buildFromXML(content) ?? null);
  }
  trackGoogle(category, action, value = -1) {
    this._tracking?.trackGoogle(category, action, value);
  }
  getFriend(friendId, chatEntry = null) {
    let friend = this._friendList?.getFriend(friendId) ?? null;
    return friend == null && chatEntry != null
      ? new DummyFriend(chatEntry.senderId, chatEntry.senderName ?? "", chatEntry.senderFigure ?? "")
      : friend;
  }
  reportUser(userId) {
    this._help?.reportUserFromIM(userId);
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (parts.length < 2) return;
    let conversationId = Number(parts[1]);
    if (!Number.isNaN(conversationId)) {
      this.startConversation(conversationId);
    }
  }
  addMessageEvent(messageEvent) {
    this._messageEvents.push(this._communication?.addHabboConnectionMessageEvent(messageEvent) ?? messageEvent);
  }
  playMessageReceivedSound() {
    this._soundManager?.playSound(HabboSoundTypesEnum.SOUND_MESSAGE_RECEIVED);
  }
  onMiniMailMessage = __name((event) => {
    this._unseenMiniMailMessageCount += 1;
    this.playMessageReceivedSound();
    this.events.dispatchEvent?.(
      new MiniMailMessageEvent(MiniMailMessageEvent.NEW_MESSAGE_NOTIFICATION, this._unseenMiniMailMessageCount),
    );
  }, "onMiniMailMessage");
  onMiniMailUnreadCount = __name((event) => {
    let parser = ClassUtils.getParserAs(event, MiniMailUnreadCountMessageParser);
    if (parser != null) {
      this._unseenMiniMailMessageCount = parser.unreadMessageCount;
      this.events.dispatchEvent?.(
        new MiniMailMessageEvent(MiniMailMessageEvent.UNREAD, this._unseenMiniMailMessageCount),
      );
    }
  }, "onMiniMailUnreadCount");
  onAccountPreferences = __name((event) => {
    this._roomInvitesIgnored = event.getParser().roomInvitesIgnored;
    this._onlineIndicatorPreference = event.getParser().onlineIndicatorPreference;
  }, "onAccountPreferences");
  onHabboGroupDetails = __name((event) => {
    if (this._followingToGroupRoom) {
      this._followingToGroupRoom = false;
      this.send(new OpenFlatConnectionMessageComposer(event.data.roomId));
    }
  }, "onHabboGroupDetails");
  onMessengerInit = __name((event) => {
    this._mainView = new MainView(this);
    this.addMessageEvent(new NewConsoleMessageEvent(this.onNewConsoleMessage));
    this.addMessageEvent(new ConsoleMessageHistoryEvent(this.onConsoleHistory));
    this.addMessageEvent(new InstantMessageErrorEvent(this.onInstantMessageError));
    this.addMessageEvent(new RoomInviteEvent(this.onRoomInvite));
  }, "onMessengerInit");
  onNewConsoleMessage = __name((event) => {
    let parser = ClassUtils.getParserAs(event, NewConsoleMessageMessageParser);
    if (parser != null) {
      this._mainView?.addConsoleMessage(
        parser.chatId | 0,
        parser.messageType,
        parser.messageText,
        parser.habbiconId,
        parser.secondsSinceSent,
        parser.messageId,
        parser.confirmationId,
        parser.senderId | 0,
        parser.senderName,
        parser.senderFigure,
      );
      if (this._mainView != null && !this._mainView.isOpen) {
        this.playMessageReceivedSound();
      }
    }
  }, "onNewConsoleMessage");
  onConsoleHistory = __name((event) => {
    let parser = ClassUtils.getParserAs(event, ConsoleMessageHistoryMessageParser);
    if (parser != null) {
      this._mainView?.loadMessageHistory(parser.chatId | 0, parser.historyFragment);
    }
  }, "onConsoleHistory");
  onRoomInvite = __name((event) => {
    let parser = ClassUtils.getParserAs(event, RoomInviteMessageParser);
    if (parser != null) {
      this._mainView?.addRoomInvite(parser.senderId, parser.messageText);
      if (this._mainView != null && !this._mainView.isOpen) {
        this.playMessageReceivedSound();
      }
    }
  }, "onRoomInvite");
  onInstantMessageError = __name((event) => {
    let parser = ClassUtils.getParserAs(event, InstantMessageErrorMessageParser);
    if (parser != null) {
      this._mainView?.onInstantMessageError(parser.userId, parser.errorCode, parser.message);
    }
  }, "onInstantMessageError");
};
