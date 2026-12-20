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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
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
    let forumsListCallback = __name((event) => this.onForumsList(event), "onForumsListCallback");
    let threadListCallback = __name((event) => this.onThreadList(event), "onThreadListCallback");
    let updateThreadCallback = __name((event) => this.onUpdateThread(event), "onUpdateThreadCallback");
    let updateMessageCallback = __name((event) => this.onUpdateMessage(event), "onUpdateMessageCallback");
    let threadMessageListCallback = __name((event) => this.onThreadMessageList(event), "onThreadMessageListCallback");
    let forumDataCallback = __name((event) => this.onForumData(event), "onForumDataCallback");
    let postMessageMessageCallback = __name(
      (event) => this.onPostMessageMessage(event),
      "onPostMessageMessageCallback",
    );
    let postThreadMessageCallback = __name((event) => this.onPostThreadMessage(event), "onPostThreadMessageCallback");
    let unreadForumsCountMessageCallback = __name(
      (event) => this.onUnreadForumsCountMessage(event),
      "onUnreadForumsCountMessageCallback",
    );
    this._communicationManager?.addHabboConnectionMessageEvent(new ForumsListMessageEvent(forumsListCallback));
    this._communicationManager?.addHabboConnectionMessageEvent(new ForumThreadsMessageEvent(threadListCallback));
    this._communicationManager?.addHabboConnectionMessageEvent(new UpdateThreadMessageEvent(updateThreadCallback));
    this._communicationManager?.addHabboConnectionMessageEvent(new UpdateMessageMessageEvent(updateMessageCallback));
    this._communicationManager?.addHabboConnectionMessageEvent(
      new ThreadMessagesMessageEvent(threadMessageListCallback),
    );
    this._communicationManager?.addHabboConnectionMessageEvent(new ForumDataMessageEvent(forumDataCallback));
    this._communicationManager?.addHabboConnectionMessageEvent(new PostMessageMessageEvent(postMessageMessageCallback));
    this._communicationManager?.addHabboConnectionMessageEvent(new PostThreadMessageEvent(postThreadMessageCallback));
    this._communicationManager?.addHabboConnectionMessageEvent(
      new UnreadForumsCountMessageEvent(unreadForumsCountMessageCallback),
    );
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
  linkReceived(link) {
    if (this._communicationManager == null) return;
    let parts = link.split("/");
    if (parts.length < 2) return;
    if (parts[1] === "list") {
      if (parts.length === 3) {
        let listCode = GroupForumController.NO_ID;
        switch (parts[2]) {
          case "active":
            listCode = GroupForumController.FORUMS_LIST_CODE_ACTIVE;
            break;
          case "popular":
            listCode = GroupForumController.FORUMS_LIST_CODE_POPULAR;
            break;
          case "my":
            listCode = GroupForumController.FORUMS_LIST_CODE_MY_FORUMS;
            break;
          default:
            return;
        }
        this.openForumsList(listCode);
      }
      return;
    }
    let groupId = Number(parts[1]);
    if (groupId === 0) return;
    this._forumsListData = null;
    if (parts.length === 2) {
      this.openGroupForum(groupId);
      return;
    }
    let threadId = Number(parts[2]);
    let messageIndex = parts.length > 3 ? Number(parts[3]) : 0;
    this.initForum(groupId);
    this._communicationManager.connection.send(new GetThreadMessageComposer(groupId, threadId));
    this.goToMessageIndex(groupId, threadId, messageIndex);
  }
  openGroupForum(groupId) {
    if (this._communicationManager != null) {
      this.initForum(groupId);
      this.requestThreadList(groupId, 0);
    }
  }
  openForumsList(requestedForumsListCode, startIndex = 0) {
    this.markForumAsRead();
    this._requestedForumsListCode = requestedForumsListCode;
    this._requestedGroupId = GroupForumController.NO_ID;
    this._communicationManager?.connection.send(
      new GetForumsListMessageComposer(requestedForumsListCode, startIndex, ThreadsListData.PAGE_SIZE),
    );
  }
  requestThreadList(groupId, startIndex) {
    this._communicationManager?.connection.send(
      new GetThreadsMessageComposer(groupId, startIndex, ThreadsListData.PAGE_SIZE),
    );
  }
  requestThreadMessageList(groupId, threadId, startIndex) {
    this._communicationManager?.connection.send(
      new GetMessagesMessageComposer(groupId, threadId, startIndex, ThreadsListData.PAGE_SIZE),
    );
  }
  updateForumSettings(groupId, readPermissions, postMessagePermissions, postThreadPermissions, moderatePermissions) {
    this._communicationManager?.connection.send(
      new UpdateForumSettingsMessageComposer(
        groupId,
        readPermissions,
        postMessagePermissions,
        postThreadPermissions,
        moderatePermissions,
      ),
    );
  }
  postNewThread(groupId, subject, messageText) {
    if (this._communicationManager != null) {
      this._communicationManager.connection.send(new PostMessageMessageComposer(groupId, 0, subject, messageText));
      this._lastPostTime = getTimer();
    }
  }
  postNewMessage(groupId, threadId, messageText) {
    if (this._communicationManager != null) {
      this._communicationManager.connection.send(new PostMessageMessageComposer(groupId, threadId, "", messageText));
      this._lastPostTime = getTimer();
    }
  }
  deleteThread(extendedForumData, threadId) {
    if (this._communicationManager == null) return;
    let state = null;
    if (extendedForumData.canModerate) {
      state = ForumMessageStateEnum.HIDDEN_BY_ADMIN;
    }
    if (extendedForumData.isStaff) {
      state = ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD;
    }
    if (state != null) {
      this._communicationManager.connection.send(
        new ModerateThreadMessageComposer(extendedForumData.groupId, threadId, state),
      );
    }
  }
  unDeleteThread(forumData, threadId) {
    this._communicationManager?.connection.send(
      new ModerateThreadMessageComposer(forumData.groupId, threadId, ForumMessageStateEnum.RESTORED_BY_ADMIN),
    );
  }
  stickThread(forumData, threadId, isLocked, isSticky) {
    this._communicationManager?.connection.send(
      new UpdateThreadMessageComposer(forumData.groupId, threadId, isLocked, isSticky),
    );
  }
  lockThread(forumData, threadId, isLocked, isSticky) {
    this._communicationManager?.connection.send(
      new UpdateThreadMessageComposer(forumData.groupId, threadId, isLocked, isSticky),
    );
  }
  reportThread(forumData, threadId) {
    this._help?.reportThread(forumData.groupId, threadId);
  }
  deleteMessage(extendedForumData, threadId, messageId) {
    if (this._communicationManager == null) return;
    let state = ForumMessageStateEnum.HIDDEN_BY_ADMIN;
    if (extendedForumData.isStaff) {
      state = ForumMessageStateEnum.PERMANENTLY_HIDDEN_BY_MOD;
    }
    this._communicationManager.connection.send(
      new ModerateMessageMessageComposer(this._forumData.groupId, threadId, messageId, state),
    );
  }
  unDeleteMessage(forumData, threadId, messageId) {
    this._communicationManager?.connection.send(
      new ModerateMessageMessageComposer(
        forumData.groupId,
        threadId,
        messageId,
        ForumMessageStateEnum.RESTORED_BY_ADMIN,
      ),
    );
  }
  reportMessage(forumData, threadId, messageId) {
    this._help?.reportMessage(forumData.groupId, threadId, messageId);
  }
  goToMessageIndex(groupId, goToThreadId, messageIndex) {
    this._goToThreadId = goToThreadId;
    let pageIndex = Math.floor(messageIndex / ThreadsListData.PAGE_SIZE);
    this._goToMessageIndex = messageIndex % ThreadsListData.PAGE_SIZE;
    this.requestThreadMessageList(groupId, goToThreadId, pageIndex * ThreadsListData.PAGE_SIZE);
  }
  getUserInfo(userId) {
    this._communicationManager?.connection.send(new GetExtendedProfileMessageComposer(userId));
  }
  closeMainView() {
    this.markForumAsRead();
    this._mainView = null;
    this._forumData = null;
    this._requestedForumsListCode = GroupForumController.NO_ID;
    this._requestedGroupId = GroupForumController.NO_ID;
  }
  markForumAsRead(markAll = false) {
    if (
      this._communicationManager != null &&
      this._forumData != null &&
      (markAll || this._latestReadMessageId > this._forumData.lastReadMessageId)
    ) {
      let updateForumReadMarkerMessageComposer = new UpdateForumReadMarkerMessageComposer();
      if (markAll) {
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
    for (let forumData of this._forumsListData.forums)
      if (forumData.unreadMessages > 0) {
        updateForumReadMarkerMessageComposer.add(forumData.groupId, forumData.totalMessages, true);
      }
    if (updateForumReadMarkerMessageComposer.size > 0) {
      this._communicationManager.connection.send(updateForumReadMarkerMessageComposer);
      this.updateUnreadForumsCount(0);
    }
  }
  getThreadLastReadMessageIndex(threadId) {
    let value = this._lastReadMessageIndexByThread.getValue(threadId);
    if (value != null) return Number(value);
    let threadData = this._threadsListData?.threadsById.getValue(threadId) ?? null;
    return threadData != null ? threadData.nMessages - threadData.nUnreadMessages - 1 : -1;
  }
  updateUnreadMessageCounts(latestReadMessageId, threadId, messageIndex) {
    if (latestReadMessageId > this._latestReadMessageId) {
      this._latestReadMessageId = latestReadMessageId;
      if (this._forumsListData != null && this._forumData != null) {
        this._forumsListData.updateUnreadMessages(this._forumData, latestReadMessageId);
        if (this._forumsListData.listCode === GroupForumController.FORUMS_LIST_CODE_MY_FORUMS) {
          this.updateUnreadForumsCount(this._forumsListData.unreadForumsCount);
        }
      }
    }
    this._lastReadMessageIndexByThread.setProperty(threadId, messageIndex);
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
  onForumsList = __name((event) => {
    let parser = event.getParser();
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
  onForumData = __name((event) => {
    let forumData = event.getParser().forumData;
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
  onThreadList = __name((event) => {
    let parser = event.getParser();
    if (!(this._forumData == null || this._forumData.groupId !== parser.groupId)) {
      this._threadsListData = new ThreadsListData(this._forumData.totalThreads, parser.startIndex, parser.threads);
      if (this._mainView == null) {
        this._mainView = new GroupForumView(this);
      }
      this._mainView.openThreadList(this._forumsListData, this._forumData, this._threadsListData);
    }
  }, "onThreadList");
  onThreadMessageList = __name((event) => {
    let parser = event.getParser();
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
      let lastMessage = parser.messages[parser.messages.length - 1];
      if (lastMessage != null) {
        this.updateUnreadMessageCounts(lastMessage.messageId, lastMessage.threadId, lastMessage.messageIndex);
      }
    }
  }, "onThreadMessageList");
  onPostThreadMessage = __name((event) => {
    let parser = event.getParser();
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
  onPostMessageMessage = __name((event) => {
    this._composeMessageView?.dispose();
    if (this._mainView == null) return;
    let parser = event.getParser();
    let message = parser.message;
    if (
      message == null ||
      this._forumData == null ||
      parser.groupId !== this._forumData.groupId ||
      parser.threadId !== this._currentThreadId
    )
      return;
    let startIndex = message.messageIndex - (message.messageIndex % ThreadsListData.PAGE_SIZE);
    this.requestThreadMessageList(this._forumData.groupId, this._currentThreadId, startIndex);
  }, "onPostMessageMessage");
  onUpdateThread = __name((event) => {
    let parser = event.getParser();
    let thread = parser.thread;
    if (!(thread == null || this._forumData == null || this._forumData.groupId !== parser.groupId)) {
      if (this._threadsListData != null && this._mainView != null && this._threadsListData.updateThread(thread)) {
        this._mainView.updateThread(thread);
        return;
      }
      this._threadsListData = new ThreadsListData(1, 0, [thread]);
    }
  }, "onUpdateThread");
  onUpdateMessage = __name((event) => {
    let parser = event.getParser();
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
  onUnreadForumsCountMessage = __name((event) => {
    this.updateUnreadForumsCount(event.getParser().unreadForumsCount);
  }, "onUnreadForumsCountMessage");
};
