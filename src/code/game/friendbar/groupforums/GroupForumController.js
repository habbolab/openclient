var GroupForumController = class GroupForumController extends Component {
  static {
    __name(this, "GroupForumController");
  }
  static FORUMS_LIST_CODE_ACTIVE = 0;
  static FORUMS_LIST_CODE_POPULAR = 1;
  static FORUMS_LIST_CODE_MY_FORUMS = 2;
  static NO_ID = -1;
  _mainView = null;
  _composeMessageView = null;
  _forumSettingsView = null;
  _requestedForumsListCode = GroupForumController.NO_ID;
  _requestedGroupId = GroupForumController.NO_ID;
  _forumData = null;
  _currentThreadId = 0;
  _latestReadMessageId = 0;
  _forumsListData = null;
  _threadsListData = null;
  _messagesListData = null;
  _lastReadMessageIndexByThread = new HabboMap();
  _goToThreadId = GroupForumController.NO_ID;
  _goToMessageIndex = 0;
  _lastPostTime = -ComposeMessageView.POST_COOLDOWN_MS;
  _unreadForumsCount = 0;
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboConfigurationManager(), (configurationManager) => {
        this._configurationManager = configurationManager;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (communicationManager) => {
        this._communicationManager = communicationManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(new IIDHabboHelp(), (help) => {
        this._help = help;
      }),
      new ComponentDependency(new IIDHabboNotifications(), (notifications) => {
        this._notifications = notifications;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboSoundManager(), (soundManager) => {
        this._soundManager = soundManager;
      }),
      new ComponentDependency(new IIDHabboTracking(), (tracking) => {
        this._tracking = tracking;
      }),
      new ComponentDependency(new IIDHabboToolbar(), null, false),
    ]);
  }
  get composeMessageView() {
    return this._composeMessageView;
  }
  set composeMessageView(composeMessageView) {
    this._composeMessageView = composeMessageView;
  }
  get forumSettingsView() {
    return this._forumSettingsView;
  }
  set forumSettingsView(forumSettingsView) {
    this._forumSettingsView = forumSettingsView;
  }
  get notifications() {
    return this._notifications;
  }
  get windowManager() {
    return this._windowManager;
  }
  get localizationManager() {
    return this._localizationManager;
  }
  get tracking() {
    return this._tracking;
  }
  get lastPostTime() {
    return this._lastPostTime;
  }
  get unreadForumsCount() {
    return this._unreadForumsCount;
  }
  get linkPattern() {
    return "groupforum/";
  }
  initComponent() {
    let e = __name((event) => this.onForumsList(event), "onForumsListCallback");
    let t = __name((event) => this.onThreadList(event), "onThreadListCallback");
    let r = __name((event) => this.onUpdateThread(event), "onUpdateThreadCallback");
    let a = __name((event) => this.onUpdateMessage(event), "onUpdateMessageCallback");
    let s = __name((event) => this.onThreadMessageList(event), "onThreadMessageListCallback");
    let o = __name((event) => this.onForumData(event), "onForumDataCallback");
    let d = __name((event) => this.onPostMessageMessage(event), "onPostMessageMessageCallback");
    let c = __name((event) => this.onPostThreadMessage(event), "onPostThreadMessageCallback");
    let f = __name((event) => this.onUnreadForumsCountMessage(event), "onUnreadForumsCountMessageCallback");
    this._communicationManager?.addHabboConnectionMessageEvent(new ForumsListMessageEvent(e));
    this._communicationManager?.addHabboConnectionMessageEvent(new ForumThreadsMessageEvent(t));
    this._communicationManager?.addHabboConnectionMessageEvent(new UpdateThreadMessageEvent(r));
    this._communicationManager?.addHabboConnectionMessageEvent(new UpdateMessageMessageEvent(a));
    this._communicationManager?.addHabboConnectionMessageEvent(new ThreadMessagesMessageEvent(s));
    this._communicationManager?.addHabboConnectionMessageEvent(new ForumDataMessageEvent(o));
    this._communicationManager?.addHabboConnectionMessageEvent(new PostMessageMessageEvent(d));
    this._communicationManager?.addHabboConnectionMessageEvent(new PostThreadMessageEvent(c));
    this._communicationManager?.addHabboConnectionMessageEvent(new UnreadForumsCountMessageEvent(f));
    this.context.addLinkEventTracker(this);
    this.startPollingForUnreadForumsCount();
  }
  dispose() {
    this.context.removeLinkEventTracker(this);
    if (this._unreadForumsCountUpdateTimer != null) {
      this._unreadForumsCountUpdateTimer.stop();
      this._unreadForumsCountUpdateTimer.removeEventListener(TimerEvent.TIMER, this._unreadForumsCountUpdateListener);
      this._unreadForumsCountUpdateTimer = null;
    }
    super.dispose();
  }
  linkReceived(e) {
    if (this._communicationManager == null) return;
    let t = e.split("/");
    if (t.length < 2) return;
    if (t[1] === "list") {
      if (t.length === 3) {
        let o = GroupForumController.NO_ID;
        switch (t[2]) {
          case "active":
            o = GroupForumController.FORUMS_LIST_CODE_ACTIVE;
            break;
          case "popular":
            o = GroupForumController.FORUMS_LIST_CODE_POPULAR;
            break;
          case "my":
            o = GroupForumController.FORUMS_LIST_CODE_MY_FORUMS;
            break;
          default:
            return;
        }
        this.openForumsList(o);
      }
      return;
    }
    let r = Number(t[1]);
    if (r === 0) return;
    this._forumsListData = null;
    if (t.length === 2) {
      this.openGroupForum(r);
      return;
    }
    let a = Number(t[2]);
    let s = t.length > 3 ? Number(t[3]) : 0;
    this.initForum(r);
    this._communicationManager.connection.send(new GetThreadMessageComposer(r, a));
    this.goToMessageIndex(r, a, s);
  }
  openGroupForum(e) {
    if (this._communicationManager != null) {
      this.initForum(e);
      this.requestThreadList(e, 0);
    }
  }
  openForumsList(requestedForumsListCode, t = 0) {
    this.markForumAsRead();
    this._requestedForumsListCode = requestedForumsListCode;
    this._requestedGroupId = GroupForumController.NO_ID;
    this._communicationManager?.connection.send(
      new GetForumsListMessageComposer(requestedForumsListCode, t, ThreadsListData.PAGE_SIZE),
    );
  }
  requestThreadList(e, t) {
    this._communicationManager?.connection.send(new GetThreadsMessageComposer(e, t, ThreadsListData.PAGE_SIZE));
  }
  requestThreadMessageList(e, t, r) {
    this._communicationManager?.connection.send(new GetMessagesMessageComposer(e, t, r, ThreadsListData.PAGE_SIZE));
  }
  updateForumSettings(e, t, r, a, s) {
    this._communicationManager?.connection.send(new UpdateForumSettingsMessageComposer(e, t, r, a, s));
  }
  postNewThread(e, t, r) {
    if (this._communicationManager != null) {
      this._communicationManager.connection.send(new PostMessageMessageComposer(e, 0, t, r));
      this._lastPostTime = getTimer();
    }
  }
  postNewMessage(e, t, r) {
    if (this._communicationManager != null) {
      this._communicationManager.connection.send(new PostMessageMessageComposer(e, t, "", r));
      this._lastPostTime = getTimer();
    }
  }
  deleteThread(extendedForumData, t) {
    if (this._communicationManager == null) return;
    let r = null;
    if (extendedForumData.canModerate) {
      r = ForumMessageStateEnum.HIDDEN_BY_ADMIN;
    }
    if (extendedForumData.isStaff) {
      r = ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD;
    }
    if (r != null) {
      this._communicationManager.connection.send(new ModerateThreadMessageComposer(extendedForumData.groupId, t, r));
    }
  }
  unDeleteThread(forumData, t) {
    this._communicationManager?.connection.send(
      new ModerateThreadMessageComposer(forumData.groupId, t, ForumMessageStateEnum.RESTORED_BY_ADMIN),
    );
  }
  stickThread(forumData, t, r, a) {
    this._communicationManager?.connection.send(new UpdateThreadMessageComposer(forumData.groupId, t, r, a));
  }
  lockThread(forumData, t, r, a) {
    this._communicationManager?.connection.send(new UpdateThreadMessageComposer(forumData.groupId, t, r, a));
  }
  reportThread(forumData, t) {
    this._help?.reportThread(forumData.groupId, t);
  }
  deleteMessage(extendedForumData, t, r) {
    if (this._communicationManager == null) return;
    let a = ForumMessageStateEnum.HIDDEN_BY_ADMIN;
    if (extendedForumData.isStaff) {
      a = ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD;
    }
    this._communicationManager.connection.send(new ModerateMessageMessageComposer(this._forumData.groupId, t, r, a));
  }
  unDeleteMessage(forumData, t, r) {
    this._communicationManager?.connection.send(
      new ModerateMessageMessageComposer(forumData.groupId, t, r, ForumMessageStateEnum.RESTORED_BY_ADMIN),
    );
  }
  reportMessage(forumData, t, r) {
    this._help?.reportMessage(forumData.groupId, t, r);
  }
  goToMessageIndex(e, goToThreadId, r) {
    this._goToThreadId = goToThreadId;
    let a = Math.floor(r / ThreadsListData.PAGE_SIZE);
    this._goToMessageIndex = r % ThreadsListData.PAGE_SIZE;
    this.requestThreadMessageList(e, goToThreadId, a * ThreadsListData.PAGE_SIZE);
  }
  getUserInfo(e) {
    this._communicationManager?.connection.send(new GetExtendedProfileMessageComposer(e));
  }
  closeMainView() {
    this.markForumAsRead();
    this._mainView = null;
    this._forumData = null;
    this._requestedForumsListCode = GroupForumController.NO_ID;
    this._requestedGroupId = GroupForumController.NO_ID;
  }
  markForumAsRead(e = false) {
    if (
      this._communicationManager != null &&
      this._forumData != null &&
      (e || this._latestReadMessageId > this._forumData.lastReadMessageId)
    ) {
      let updateForumReadMarkerMessageComposer = new UpdateForumReadMarkerMessageComposer();
      if (e) {
        updateForumReadMarkerMessageComposer.add(
          this._forumData.groupId,
          Math.max(this._forumData.totalMessages, this._latestReadMessageId),
          this._latestReadMessageId === 0,
        );
      } else {
        updateForumReadMarkerMessageComposer.add(this._forumData.groupId, this._latestReadMessageId, false);
      }
      this._communicationManager.connection.send(updateForumReadMarkerMessageComposer);
    }
    this._latestReadMessageId = 0;
    this._lastReadMessageIndexByThread = new HabboMap();
  }
  markForumsAsRead() {
    if (this._communicationManager == null || this._forumsListData == null) return;
    let updateForumReadMarkerMessageComposer = new UpdateForumReadMarkerMessageComposer();
    for (let t of this._forumsListData.forums)
      if (t.unreadMessages > 0) {
        updateForumReadMarkerMessageComposer.add(t.groupId, t.totalMessages, true);
      }
    if (updateForumReadMarkerMessageComposer.size > 0) {
      this._communicationManager.connection.send(updateForumReadMarkerMessageComposer);
      this.updateUnreadForumsCount(0);
    }
  }
  getThreadLastReadMessageIndex(e) {
    let value = this._lastReadMessageIndexByThread.getValue(e);
    if (value != null) return Number(value);
    let value2 = this._threadsListData?.threadsById.getValue(e) ?? null;
    return value2 != null ? value2.nMessages - value2.nUnreadMessages - 1 : -1;
  }
  updateUnreadMessageCounts(latestReadMessageId, t, r) {
    if (latestReadMessageId > this._latestReadMessageId) {
      this._latestReadMessageId = latestReadMessageId;
      if (this._forumsListData != null && this._forumData != null) {
        this._forumsListData.updateUnreadMessages(this._forumData, latestReadMessageId);
        if (this._forumsListData.listCode === GroupForumController.FORUMS_LIST_CODE_MY_FORUMS) {
          this.updateUnreadForumsCount(this._forumsListData.unreadForumsCount);
        }
      }
    }
    this._lastReadMessageIndexByThread.setProperty(t, r);
  }
  getGoToMessageIndex() {
    return this._goToMessageIndex;
  }
  getGoToThreadId() {
    return this._goToThreadId;
  }
  resetGoTo() {
    this._goToThreadId = -1;
    this._goToMessageIndex = -1;
  }
  updateUnreadForumsCount(unreadForumsCount) {
    if (this._unreadForumsCount !== unreadForumsCount) {
      this._unreadForumsCount = unreadForumsCount;
      this.events.dispatchEvent?.(
        new UnseenForumsCountUpdatedEvent(UnseenForumsCountUpdatedEvent.TYPE, unreadForumsCount),
      );
      this._mainView?.updateUnreadForumsCount(unreadForumsCount);
    }
  }
  startPollingForUnreadForumsCount() {
    let integer = this._configurationManager.getInteger("groupforum.poll.period", 300);
    this._unreadForumsCountUpdateTimer = new Timer(integer * 1e3, 0);
    this._unreadForumsCountUpdateListener = () => this.onUnreadForumsCountUpdateTimerEvent();
    this._unreadForumsCountUpdateTimer.addEventListener(TimerEvent.TIMER, this._unreadForumsCountUpdateListener);
    this._unreadForumsCountUpdateTimer.start();
    this.onUnreadForumsCountUpdateTimerEvent();
  }
  initForum(requestedGroupId) {
    this.markForumAsRead();
    this._requestedForumsListCode = GroupForumController.NO_ID;
    this._requestedGroupId = requestedGroupId;
    this._latestReadMessageId = 0;
    this._communicationManager?.connection.send(new GetForumStatsMessageComposer(requestedGroupId));
  }
  onForumsList = __name((e) => {
    let parser = e.getParser();
    let forumsListData = new ForumsListData(parser);
    if (this._forumData != null && this._latestReadMessageId > 0) {
      forumsListData.updateUnreadMessages(this._forumData, this._latestReadMessageId);
    }
    if (forumsListData.listCode === GroupForumController.FORUMS_LIST_CODE_MY_FORUMS) {
      this.updateUnreadForumsCount(forumsListData.unreadForumsCount);
    }
    if (this._requestedForumsListCode === forumsListData.listCode) {
      this._forumsListData = forumsListData;
      if (this._mainView == null) {
        this._mainView = new GroupForumView(this);
      }
      this._mainView.openForumsList(this._forumsListData);
    }
  }, "onForumsList");
  onForumData = __name((e) => {
    let forumData = e.getParser().forumData;
    if (!(forumData == null || this._requestedGroupId !== forumData.groupId)) {
      if (!forumData.canRead) {
        this._mainView?.dispose();
        this._forumData = null;
        this._requestedGroupId = 0;
        let habboMap = new HabboMap();
        let localization = this.localizationManager.getLocalization("groupforum.view.error.operation_read");
        habboMap.add(
          "message",
          this.localizationManager.getLocalizationWithParams(
            `groupforum.view.error.${forumData.readPermissionError}`,
            "",
            "operation",
            localization,
          ),
        );
        this._notifications?.showNotification("forums.error.access_denied", habboMap);
        return;
      }
      this._forumData = forumData;
      this._latestReadMessageId = forumData.lastReadMessageId;
    }
  }, "onForumData");
  onThreadList = __name((e) => {
    let parser = e.getParser();
    if (!(this._forumData == null || this._forumData.groupId !== parser.groupId)) {
      this._threadsListData = new ThreadsListData(this._forumData.totalThreads, parser.startIndex, parser.threads);
      if (this._mainView == null) {
        this._mainView = new GroupForumView(this);
      }
      this._mainView.openThreadList(this._forumsListData, this._forumData, this._threadsListData);
    }
  }, "onThreadList");
  onThreadMessageList = __name((e) => {
    let parser = e.getParser();
    if (this._forumData == null || this._forumData.groupId !== parser.groupId || this._threadsListData == null) return;
    this._currentThreadId = parser.threadId;
    let value = this._threadsListData.threadsById.getValue(this._currentThreadId) ?? null;
    if (
      value != null &&
      ((this._messagesListData = new MessagesListData(
        this._currentThreadId,
        value.nMessages,
        parser.startIndex,
        parser.messages,
      )),
      this._mainView == null && (this._mainView = new GroupForumView(this)),
      this._mainView.openMessagesList(
        this._forumsListData,
        this._forumData,
        this._threadsListData,
        this._messagesListData,
      ),
      parser.messages.length > 0)
    ) {
      let a = parser.messages[parser.messages.length - 1];
      if (a != null) {
        this.updateUnreadMessageCounts(a.messageId, a.threadId, a.messageIndex);
      }
    }
  }, "onThreadMessageList");
  onPostThreadMessage = __name((e) => {
    let parser = e.getParser();
    let thread = parser.thread;
    this._composeMessageView?.dispose();
    if (thread != null && this._forumData != null && this._forumData.groupId === parser.groupId) {
      this.updateUnreadMessageCounts(thread.lastMessageId, thread.threadId, thread.nMessages - 1);
    }
    if (thread != null && this._forumsListData != null) {
      this._forumsListData.getForumData(parser.groupId)?.addNewThread(thread);
    }
    !(this._mainView == null || this._forumData == null || parser.groupId !== this._forumData.groupId) &&
      this.requestThreadList(this._forumData.groupId, 0);
  }, "onPostThreadMessage");
  onPostMessageMessage = __name((e) => {
    this._composeMessageView?.dispose();
    if (this._mainView == null) return;
    let parser = e.getParser();
    let message = parser.message;
    if (
      message == null ||
      this._forumData == null ||
      parser.groupId !== this._forumData.groupId ||
      parser.threadId !== this._currentThreadId
    )
      return;
    let a = message.messageIndex - (message.messageIndex % ThreadsListData.PAGE_SIZE);
    this.requestThreadMessageList(this._forumData.groupId, this._currentThreadId, a);
  }, "onPostMessageMessage");
  onUpdateThread = __name((e) => {
    let parser = e.getParser();
    let thread = parser.thread;
    if (!(thread == null || this._forumData == null || this._forumData.groupId !== parser.groupId)) {
      if (this._threadsListData != null && this._mainView != null && this._threadsListData.updateThread(thread)) {
        this._mainView.updateThread(thread);
        return;
      }
      this._threadsListData = new ThreadsListData(1, 0, [thread]);
    }
  }, "onUpdateThread");
  onUpdateMessage = __name((e) => {
    let parser = e.getParser();
    let message = parser.message;
    if (
      message == null ||
      this._forumData == null ||
      this._forumData.groupId !== parser.groupId ||
      this._currentThreadId !== parser.threadId ||
      this._messagesListData == null
    )
      return;
    let messages = this._messagesListData.messages;
    for (let i = 0; i < messages.length; i++)
      if (messages[i].messageId === message.messageId) {
        messages[i] = message;
        this._mainView?.updateMessage(message);
        return;
      }
  }, "onUpdateMessage");
  onUnreadForumsCountUpdateTimerEvent() {
    if (this._communicationManager != null) {
      if (this._mainView != null) {
        this._communicationManager.connection.send(
          new GetForumsListMessageComposer(
            GroupForumController.FORUMS_LIST_CODE_MY_FORUMS,
            0,
            ThreadsListData.PAGE_SIZE,
          ),
        );
      } else {
        this._communicationManager.connection.send(new GetUnreadForumsCountMessageComposer());
      }
    }
  }
  onUnreadForumsCountMessage = __name((e) => {
    this.updateUnreadForumsCount(e.getParser().unreadForumsCount);
  }, "onUnreadForumsCountMessage");
};
