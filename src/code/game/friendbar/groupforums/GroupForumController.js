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
  _unreadForumsCountUpdateTimer = null;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboConfigurationManager(), (e) => {
        this._configurationManager = e;
      }),
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communicationManager = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localizationManager = e;
      }),
      new ComponentDependency(new IIDHabboHelp(), (e) => {
        this._help = e;
      }),
      new ComponentDependency(new IIDHabboNotifications(), (e) => {
        this._notifications = e;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDHabboSoundManager(), (e) => {
        this._soundManager = e;
      }),
      new ComponentDependency(new IIDHabboTracking(), (e) => {
        this._tracking = e;
      }),
      new ComponentDependency(new IIDHabboToolbar(), null, false),
    ]);
  }
  get composeMessageView() {
    return this._composeMessageView;
  }
  set composeMessageView(e) {
    this._composeMessageView = e;
  }
  get forumSettingsView() {
    return this._forumSettingsView;
  }
  set forumSettingsView(e) {
    this._forumSettingsView = e;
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
    let e = __name((l) => this.onForumsList(l), "onForumsListCallback");
    let t = __name((l) => this.onThreadList(l), "onThreadListCallback");
    let r = __name((l) => this.onUpdateThread(l), "onUpdateThreadCallback");
    let a = __name((l) => this.onUpdateMessage(l), "onUpdateMessageCallback");
    let s = __name((l) => this.onThreadMessageList(l), "onThreadMessageListCallback");
    let o = __name((l) => this.onForumData(l), "onForumDataCallback");
    let d = __name((l) => this.onPostMessageMessage(l), "onPostMessageMessageCallback");
    let c = __name((l) => this.onPostThreadMessage(l), "onPostThreadMessageCallback");
    let f = __name((l) => this.onUnreadForumsCountMessage(l), "onUnreadForumsCountMessageCallback");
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
  openForumsList(e, t = 0) {
    this.markForumAsRead();
    this._requestedForumsListCode = e;
    this._requestedGroupId = GroupForumController.NO_ID;
    this._communicationManager?.connection.send(new GetForumsListMessageComposer(e, t, ThreadsListData.PAGE_SIZE));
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
  deleteThread(e, t) {
    if (this._communicationManager == null) return;
    let r = null;
    if (e.canModerate) {
      r = ForumMessageStateEnum.HIDDEN_BY_ADMIN;
    }
    if (e.isStaff) {
      r = ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD;
    }
    if (r != null) {
      this._communicationManager.connection.send(new ModerateThreadMessageComposer(e.groupId, t, r));
    }
  }
  unDeleteThread(e, t) {
    this._communicationManager?.connection.send(
      new ModerateThreadMessageComposer(e.groupId, t, ForumMessageStateEnum.RESTORED_BY_ADMIN),
    );
  }
  stickThread(e, t, r, a) {
    this._communicationManager?.connection.send(new UpdateThreadMessageComposer(e.groupId, t, r, a));
  }
  lockThread(e, t, r, a) {
    this._communicationManager?.connection.send(new UpdateThreadMessageComposer(e.groupId, t, r, a));
  }
  reportThread(e, t) {
    this._help?.reportThread(e.groupId, t);
  }
  deleteMessage(e, t, r) {
    if (this._communicationManager == null) return;
    let a = ForumMessageStateEnum.HIDDEN_BY_ADMIN;
    if (e.isStaff) {
      a = ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD;
    }
    this._communicationManager.connection.send(new ModerateMessageMessageComposer(this._forumData.groupId, t, r, a));
  }
  unDeleteMessage(e, t, r) {
    this._communicationManager?.connection.send(
      new ModerateMessageMessageComposer(e.groupId, t, r, ForumMessageStateEnum.RESTORED_BY_ADMIN),
    );
  }
  reportMessage(e, t, r) {
    this._help?.reportMessage(e.groupId, t, r);
  }
  goToMessageIndex(e, t, r) {
    this._goToThreadId = t;
    let a = Math.floor(r / ThreadsListData.PAGE_SIZE);
    this._goToMessageIndex = r % ThreadsListData.PAGE_SIZE;
    this.requestThreadMessageList(e, t, a * ThreadsListData.PAGE_SIZE);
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
      let t = new UpdateForumReadMarkerMessageComposer();
      if (e) {
        t.add(
          this._forumData.groupId,
          Math.max(this._forumData.totalMessages, this._latestReadMessageId),
          this._latestReadMessageId === 0,
        );
      } else {
        t.add(this._forumData.groupId, this._latestReadMessageId, false);
      }
      this._communicationManager.connection.send(t);
    }
    this._latestReadMessageId = 0;
    this._lastReadMessageIndexByThread = new HabboMap();
  }
  markForumsAsRead() {
    if (this._communicationManager == null || this._forumsListData == null) return;
    let e = new UpdateForumReadMarkerMessageComposer();
    for (let t of this._forumsListData.forums)
      if (t.unreadMessages > 0) {
        e.add(t.groupId, t.totalMessages, true);
      }
    if (e.size > 0) {
      this._communicationManager.connection.send(e);
      this.updateUnreadForumsCount(0);
    }
  }
  getThreadLastReadMessageIndex(e) {
    let t = this._lastReadMessageIndexByThread.getValue(e);
    if (t != null) return Number(t);
    let r = this._threadsListData?.threadsById.getValue(e) ?? null;
    return r != null ? r.nMessages - r.nUnreadMessages - 1 : -1;
  }
  updateUnreadMessageCounts(e, t, r) {
    if (e > this._latestReadMessageId) {
      this._latestReadMessageId = e;
      if (this._forumsListData != null && this._forumData != null) {
        this._forumsListData.updateUnreadMessages(this._forumData, e);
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
  updateUnreadForumsCount(e) {
    if (this._unreadForumsCount !== e) {
      this._unreadForumsCount = e;
      this.events.dispatchEvent?.(new UnseenForumsCountUpdatedEvent(UnseenForumsCountUpdatedEvent.TYPE, e));
      this._mainView?.updateUnreadForumsCount(e);
    }
  }
  startPollingForUnreadForumsCount() {
    let e = this._configurationManager.getInteger("groupforum.poll.period", 300);
    this._unreadForumsCountUpdateTimer = new Timer(e * 1e3, 0);
    this._unreadForumsCountUpdateListener = () => this.onUnreadForumsCountUpdateTimerEvent();
    this._unreadForumsCountUpdateTimer.addEventListener(TimerEvent.TIMER, this._unreadForumsCountUpdateListener);
    this._unreadForumsCountUpdateTimer.start();
    this.onUnreadForumsCountUpdateTimerEvent();
  }
  initForum(e) {
    this.markForumAsRead();
    this._requestedForumsListCode = GroupForumController.NO_ID;
    this._requestedGroupId = e;
    this._latestReadMessageId = 0;
    this._communicationManager?.connection.send(new GetForumStatsMessageComposer(e));
  }
  onForumsList = __name((e) => {
    let t = e.getParser();
    let r = new ForumsListData(t);
    if (this._forumData != null && this._latestReadMessageId > 0) {
      r.updateUnreadMessages(this._forumData, this._latestReadMessageId);
    }
    if (r.listCode === GroupForumController.FORUMS_LIST_CODE_MY_FORUMS) {
      this.updateUnreadForumsCount(r.unreadForumsCount);
    }
    if (this._requestedForumsListCode === r.listCode) {
      this._forumsListData = r;
      if (this._mainView == null) {
        this._mainView = new GroupForumView(this);
      }
      this._mainView.openForumsList(this._forumsListData);
    }
  }, "onForumsList");
  onForumData = __name((e) => {
    let t = e.getParser().forumData;
    if (!(t == null || this._requestedGroupId !== t.groupId)) {
      if (!t.canRead) {
        this._mainView?.dispose();
        this._forumData = null;
        this._requestedGroupId = 0;
        let r = new HabboMap();
        let a = this.localizationManager.getLocalization("groupforum.view.error.operation_read");
        r.add(
          "message",
          this.localizationManager.getLocalizationWithParams(
            `groupforum.view.error.${t.readPermissionError}`,
            "",
            "operation",
            a,
          ),
        );
        this._notifications?.showNotification("forums.error.access_denied", r);
        return;
      }
      this._forumData = t;
      this._latestReadMessageId = t.lastReadMessageId;
    }
  }, "onForumData");
  onThreadList = __name((e) => {
    let t = e.getParser();
    if (!(this._forumData == null || this._forumData.groupId !== t.groupId)) {
      this._threadsListData = new ThreadsListData(this._forumData.totalThreads, t.startIndex, t.threads);
      if (this._mainView == null) {
        this._mainView = new GroupForumView(this);
      }
      this._mainView.openThreadList(this._forumsListData, this._forumData, this._threadsListData);
    }
  }, "onThreadList");
  onThreadMessageList = __name((e) => {
    let t = e.getParser();
    if (this._forumData == null || this._forumData.groupId !== t.groupId || this._threadsListData == null) return;
    this._currentThreadId = t.threadId;
    let r = this._threadsListData.threadsById.getValue(this._currentThreadId) ?? null;
    if (
      r != null &&
      ((this._messagesListData = new MessagesListData(this._currentThreadId, r.nMessages, t.startIndex, t.messages)),
      this._mainView == null && (this._mainView = new GroupForumView(this)),
      this._mainView.openMessagesList(
        this._forumsListData,
        this._forumData,
        this._threadsListData,
        this._messagesListData,
      ),
      t.messages.length > 0)
    ) {
      let a = t.messages[t.messages.length - 1];
      if (a != null) {
        this.updateUnreadMessageCounts(a.messageId, a.threadId, a.messageIndex);
      }
    }
  }, "onThreadMessageList");
  onPostThreadMessage = __name((e) => {
    let t = e.getParser();
    let r = t.thread;
    this._composeMessageView?.dispose();
    if (r != null && this._forumData != null && this._forumData.groupId === t.groupId) {
      this.updateUnreadMessageCounts(r.lastMessageId, r.threadId, r.nMessages - 1);
    }
    if (r != null && this._forumsListData != null) {
      this._forumsListData.getForumData(t.groupId)?.addNewThread(r);
    }
    !(this._mainView == null || this._forumData == null || t.groupId !== this._forumData.groupId) &&
      this.requestThreadList(this._forumData.groupId, 0);
  }, "onPostThreadMessage");
  onPostMessageMessage = __name((e) => {
    this._composeMessageView?.dispose();
    if (this._mainView == null) return;
    let t = e.getParser();
    let r = t.message;
    if (
      r == null ||
      this._forumData == null ||
      t.groupId !== this._forumData.groupId ||
      t.threadId !== this._currentThreadId
    )
      return;
    let a = r.messageIndex - (r.messageIndex % ThreadsListData.PAGE_SIZE);
    this.requestThreadMessageList(this._forumData.groupId, this._currentThreadId, a);
  }, "onPostMessageMessage");
  onUpdateThread = __name((e) => {
    let t = e.getParser();
    let r = t.thread;
    if (!(r == null || this._forumData == null || this._forumData.groupId !== t.groupId)) {
      if (this._threadsListData != null && this._mainView != null && this._threadsListData.updateThread(r)) {
        this._mainView.updateThread(r);
        return;
      }
      this._threadsListData = new ThreadsListData(1, 0, [r]);
    }
  }, "onUpdateThread");
  onUpdateMessage = __name((e) => {
    let t = e.getParser();
    let r = t.message;
    if (
      r == null ||
      this._forumData == null ||
      this._forumData.groupId !== t.groupId ||
      this._currentThreadId !== t.threadId ||
      this._messagesListData == null
    )
      return;
    let a = this._messagesListData.messages;
    for (let s = 0; s < a.length; s++)
      if (a[s].messageId === r.messageId) {
        a[s] = r;
        this._mainView?.updateMessage(r);
        return;
      }
  }, "onUpdateMessage");
  onUnreadForumsCountUpdateTimerEvent = __name(() => {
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
  }, "onUnreadForumsCountUpdateTimerEvent");
  onUnreadForumsCountMessage = __name((e) => {
    this.updateUnreadForumsCount(e.getParser().unreadForumsCount);
  }, "onUnreadForumsCountMessage");
};
