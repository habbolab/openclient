var HabboFriendBarData = class HabboFriendBarData extends Component {
  static {
    __name(this, "HabboFriendBarData");
  }
  static SHOW_OFFLINE_FRIENDS = false;
  static SORT_ALPHABETICALLY = false;
  static TRACKING_EVENT_CATEGORY = "Navigation";
  static TRACKING_EVENT_TYPE = "Friend Bar";
  static TRACKING_EVENT_ACTION_VISIT = "go.friendbar";
  static TRACKING_EVENT_ACTION_CHAT = "chat_btn_click";
  static TRACKING_EVENT_ACTION_FIND_FRIENDS = "find_friends_btn_click";
  static TRACKING_EVENT_ACTION_PLAY_SNOWSTORM_TAB = "play_snowstorm_tab_click";
  static TRACKING_EVENT_ACTION_PLAY_SNOWSTORM_BUTTON = "play_snowstorm_btn_click";
  static LEGACY_TRACKING_EVENT_CATEGORY = "Toolbar";
  static LEGACY_TRACKING_EVENT_ACTION_OPEN = "open";
  static LEGACY_TRACKING_EVENT_ACTION_CLOSE = "close";
  static LEGACY_TRACKING_EVENT_TYPE_FRIENDLIST = "FRIENDLIST";
  static LEGACY_TRACKING_EVENT_TYPE_MESSENGER = "MESSENGER";
  _friendEntries = [];
  _friendsById = new HabboMap();
  _friendRequests = [];
  _lastMessageSenderId = 0;
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboConfigurationManager(), null, false),
      new ComponentDependency(new IIDHabboCommunicationManager(), (habboCommunicationManager) => {
        this._habboCommunicationManager = habboCommunicationManager;
      }),
      new ComponentDependency(new IIDHabboFriendList(), (habboFriendListComponent) => {
        this._habboFriendListComponent = habboFriendListComponent;
      }),
      new ComponentDependency(new IIDHabboMessenger(), (habboMessengerComponent) => {
        this._habboMessengerComponent = habboMessengerComponent;
      }),
      new ComponentDependency(new IIDHabboTracking(), (tracking) => {
        this._tracking = tracking;
      }),
    ]);
  }
  initComponent() {
    let e = __name((event) => this.onMessengerInitialized(event), "onMessengerInitializedCallback");
    let t = __name((event) => this.onFriendsListFragment(event), "onFriendsListFragmentCallback");
    let r = __name((event) => this.onFriendListUpdate(event), "onFriendListUpdateCallback");
    let a = __name((event) => this.onFindFriendProcessResult(event), "onFindFriendProcessResultCallback");
    let s = __name((event) => this.onNewFriendRequest(event), "onNewFriendRequestCallback");
    let o = __name((event) => this.onFriendRequestList(event), "onFriendRequestListCallback");
    let d = __name((event) => this.onNewConsoleMessage(event), "onNewConsoleMessageCallback");
    let c = __name((event) => this.onRoomInvite(event), "onRoomInviteCallback");
    let f = __name((event) => this.onFriendNotification(event), "onFriendNotificationCallback");
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(new MessengerInitEvent(e));
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(new FriendListFragmentMessageEvent(t));
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(new FriendListUpdateEvent(r));
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(new FindFriendsProcessResultEvent(a));
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(new NewFriendRequestEvent(s));
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(new FriendRequestsEvent(o));
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(new NewConsoleMessageEvent(d));
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(new RoomInviteEvent(c));
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(new FriendNotificationEvent(f));
    this.onFriendRequestEvent = (event) => this.onFriendRequestRemoved(event);
    this._habboFriendListComponent?.events.addEventListener?.(FriendRequestEvent.ACCEPTED, this.onFriendRequestEvent);
    this._habboFriendListComponent?.events.addEventListener?.(FriendRequestEvent.DECLINED, this.onFriendRequestEvent);
  }
  dispose() {
    if (!this.disposed) {
      this._habboFriendListComponent?.events.removeEventListener?.(
        FriendRequestEvent.ACCEPTED,
        this.onFriendRequestEvent,
      );
      this._habboFriendListComponent?.events.removeEventListener?.(
        FriendRequestEvent.DECLINED,
        this.onFriendRequestEvent,
      );
      this._friendEntries = [];
      this._friendsById.dispose();
      this._friendRequests = [];
      super.dispose();
    }
  }
  get numFriends() {
    return this._friendEntries.length;
  }
  getFriendAt(e) {
    return this._friendEntries[e] ?? null;
  }
  getFriendByID(e) {
    return this._friendsById.getValue(e) ?? null;
  }
  getFriendRequestByName(e) {
    return this._friendEntries.find((t) => t.name === e) ?? null;
  }
  setFriendAt(friendEntity, t) {
    let r = friendEntity;
    let index = this._friendEntries.indexOf(r);
    if (index > -1 && index !== t) {
      this._friendEntries.splice(index, 1);
      this._friendEntries.splice(t, 0, r);
      this.events.dispatchEvent?.(new FriendBarUpdateEvent());
    }
  }
  get numFriendRequests() {
    return this._friendRequests.length;
  }
  getFriendRequestAt(e) {
    return this._friendRequests[e] ?? null;
  }
  getFriendRequestByID(e) {
    return this._friendRequests.find((t) => t.id === e) ?? null;
  }
  findFriendRequestByName(e) {
    return this._friendRequests.find((t) => t.name === e) ?? null;
  }
  getFriendRequestList() {
    return this._friendRequests;
  }
  acceptFriendRequest(e) {
    this.removeFriendRequest(e);
    this._habboFriendListComponent?.acceptFriendRequest(e);
  }
  acceptAllFriendRequests() {
    this._friendRequests = [];
    this._habboFriendListComponent?.acceptAllFriendRequests();
    this.events.dispatchEvent?.(new FriendRequestUpdateEvent());
  }
  declineFriendRequest(e) {
    this.removeFriendRequest(e);
    this._habboFriendListComponent?.declineFriendRequest(e);
  }
  declineAllFriendRequests() {
    this._friendRequests = [];
    this._habboFriendListComponent?.declineAllFriendRequests();
    this.events.dispatchEvent?.(new FriendRequestUpdateEvent());
  }
  followToRoom(e) {
    this._habboCommunicationManager?.connection.send(new FollowFriendMessageComposer(e));
    this._habboCommunicationManager?.connection.send(
      new EventLogMessageComposer(
        HabboFriendBarData.TRACKING_EVENT_CATEGORY,
        HabboFriendBarData.TRACKING_EVENT_TYPE,
        HabboFriendBarData.TRACKING_EVENT_ACTION_VISIT,
      ),
    );
  }
  startConversation(e) {
    if (this._habboMessengerComponent != null) {
      this._habboMessengerComponent.startConversation(e);
      this.events.dispatchEvent?.(new NewMessageEvent(false, e));
      this._habboCommunicationManager?.connection.send(
        new EventLogMessageComposer(
          HabboFriendBarData.TRACKING_EVENT_CATEGORY,
          HabboFriendBarData.TRACKING_EVENT_TYPE,
          HabboFriendBarData.TRACKING_EVENT_ACTION_CHAT,
        ),
      );
    }
  }
  findNewFriends() {
    this._habboCommunicationManager?.connection.send(new FindNewFriendsMessageComposer());
    this._habboCommunicationManager?.connection.send(
      new EventLogMessageComposer(
        HabboFriendBarData.TRACKING_EVENT_CATEGORY,
        HabboFriendBarData.TRACKING_EVENT_TYPE,
        HabboFriendBarData.TRACKING_EVENT_ACTION_FIND_FRIENDS,
      ),
    );
  }
  openUserTextSearch() {
    if (this._habboFriendListComponent != null) {
      if (this._habboFriendListComponent.currentTabId() !== FriendListTabId.TABID_SEARCH) {
        this._habboFriendListComponent.openFriendSearch();
      } else {
        this._habboFriendListComponent.close();
      }
    }
  }
  sendGameTabTracking(e) {
    this.sendEventLogTracking(HabboFriendBarData.TRACKING_EVENT_ACTION_PLAY_SNOWSTORM_TAB, e);
  }
  sendGameButtonTracking(e) {
    this.sendEventLogTracking(HabboFriendBarData.TRACKING_EVENT_ACTION_PLAY_SNOWSTORM_BUTTON, e);
  }
  toggleFriendList() {
    if (this._habboFriendListComponent != null) {
      if (!this._habboFriendListComponent.isOpen()) {
        if (this._friendRequests.length > 0) {
          this._habboFriendListComponent.openFriendRequests();
        } else {
          this._habboFriendListComponent.openFriendList();
        }
      } else {
        let mainWindow = this._habboFriendListComponent.mainWindow;
        if (mainWindow != null && WindowToggle.isHiddenByOtherWindows(mainWindow)) {
          mainWindow.activate();
          return;
        }
        this._habboFriendListComponent.close();
      }
      this._habboCommunicationManager?.connection.send(
        new EventLogMessageComposer(
          HabboFriendBarData.LEGACY_TRACKING_EVENT_CATEGORY,
          HabboFriendBarData.LEGACY_TRACKING_EVENT_TYPE_FRIENDLIST,
          this._habboFriendListComponent.isOpen()
            ? HabboFriendBarData.LEGACY_TRACKING_EVENT_ACTION_OPEN
            : HabboFriendBarData.LEGACY_TRACKING_EVENT_ACTION_CLOSE,
        ),
      );
    }
  }
  toggleMessenger() {
    if (this._habboMessengerComponent != null) {
      this._habboMessengerComponent.toggleMessenger();
      this._habboCommunicationManager?.connection.send(
        new EventLogMessageComposer(
          HabboFriendBarData.LEGACY_TRACKING_EVENT_CATEGORY,
          HabboFriendBarData.LEGACY_TRACKING_EVENT_TYPE_MESSENGER,
          this._habboMessengerComponent.isOpen()
            ? HabboFriendBarData.LEGACY_TRACKING_EVENT_ACTION_OPEN
            : HabboFriendBarData.LEGACY_TRACKING_EVENT_ACTION_CLOSE,
        ),
      );
    }
  }
  showProfile(e) {
    if (this._habboCommunicationManager != null) {
      if (e > 0) {
        this._habboCommunicationManager.connection.send(new GetExtendedProfileMessageComposer(e));
      } else {
        this._habboCommunicationManager.connection.send(new GetHabboGroupDetailsMessageComposer(Math.abs(e), true));
      }
    }
  }
  showProfileByName(e) {
    this._habboCommunicationManager?.connection.send(new GetExtendedProfileByNameMessageComposer(e));
  }
  get showFriendNotifications() {
    return this.getBoolean("friendbar.notifications.enabled");
  }
  get showFriendRequests() {
    return this.getBoolean("friendbar.requests.enabled");
  }
  removeFriendRequest(e) {
    let index = this._friendRequests.findIndex((r) => r.id === e);
    if (index >= 0) {
      this._friendRequests.splice(index, 1);
      this.events.dispatchEvent?.(new FriendRequestUpdateEvent());
    }
  }
  sendEventLogTracking(e, t) {
    this._habboCommunicationManager?.connection.send(
      new EventLogMessageComposer(
        HabboFriendBarData.TRACKING_EVENT_CATEGORY,
        HabboFriendBarData.TRACKING_EVENT_TYPE,
        e,
        t,
        this.numFriends,
      ),
    );
  }
  buildFriendList(e) {
    for (let t of e)
      if (t.online || HabboFriendBarData.SHOW_OFFLINE_FRIENDS) {
        let friendEntity = new FriendEntity(
          t.id,
          t.name,
          t.realName,
          t.motto,
          t.gender,
          t.online,
          t.followingAllowed,
          t.figure,
          t.categoryId,
          t.lastAccess,
        );
        this._friendEntries.push(friendEntity);
        this._friendsById.add(friendEntity.id, friendEntity);
      }
    this._friendEntries = HabboFriendBarData.SHOW_OFFLINE_FRIENDS
      ? this.sortOnlineFirst(this._friendEntries)
      : this.sortByName(this._friendEntries);
    this.events.dispatchEvent?.(new FriendBarUpdateEvent());
  }
  sortByName(e) {
    if (HabboFriendBarData.SORT_ALPHABETICALLY) {
      e.sort((t, r) => t.name.localeCompare(r.name, void 0, { sensitivity: "accent" }));
    }
    return e;
  }
  sortOnlineFirst(e) {
    let t = e.filter((a) => a.online);
    let r = e.filter((a) => !a.online);
    if (HabboFriendBarData.SORT_ALPHABETICALLY) {
      t.sort((a, s) => a.name.localeCompare(s.name, void 0, { sensitivity: "accent" }));
      r.sort((a, s) => a.name.localeCompare(s.name, void 0, { sensitivity: "accent" }));
    }
    return t.concat(r);
  }
  makeNotification(e, t, r, a, s, o = true) {
    if (!this.showFriendNotifications) return;
    let friendByID = this.getFriendByID(Number.parseInt(e, 10));
    if (friendByID == null) return;
    let c = friendByID.notifications.find((l) => l.typeCode === t);
    let f = c != null;
    if (c != null) {
      c.message = r ?? "";
      c.viewOnce = a;
    } else {
      c = new FriendNotification(t, r ?? "", a);
      friendByID.notifications.push(c);
    }
    !(f && !o) &&
      (this.events.dispatchEvent?.(new NotificationEvent(friendByID.id, c)),
      s && this.setFriendAt(friendByID, 0),
      friendByID.logEventId < 0 && (friendByID.logEventId = friendByID.getNextLogEventId()),
      this._tracking?.trackEventLog(
        "FriendBar",
        FriendNotification.typeCodeToString(t),
        "notified",
        "",
        friendByID.logEventId > 0 ? friendByID.logEventId : 0,
      ));
  }
  onMessengerInitialized = __name((e) => {
    this._habboMessengerComponent?.events.addEventListener?.(
      ActiveConversationEvent.ACTIVE_CONVERSATION_COUNT_CHANGED,
      this.onUpdateActiveConversationCount,
    );
  }, "onMessengerInitialized");
  onFriendsListFragment = __name((e) => {
    let t = ClassUtils.getParserAs(e, FriendsListFragmentMessageParser);
    if (t != null) {
      this.buildFriendList(t.friendFragment);
    }
  }, "onFriendsListFragment");
  onFriendListUpdate = __name((e) => {
    let t = ClassUtils.getParserAs(e, FriendListUpdateMessageParser);
    if (t == null) return;
    let removedFriendIds = t.removedFriendIds;
    let updatedFriends = t.updatedFriends;
    let addedFriends = t.addedFriends;
    for (let o of removedFriendIds) {
      let value = this._friendsById.getValue(o) ?? null;
      if (value != null) {
        this._friendsById.remove(o);
        this._friendEntries.splice(this._friendEntries.indexOf(value), 1);
        this._habboMessengerComponent?.closeConversation(o);
      }
    }
    for (let o of updatedFriends) {
      let d = this._friendsById.getValue(o.id) ?? null;
      if (d != null) {
        if (o.online || HabboFriendBarData.SHOW_OFFLINE_FRIENDS) {
          d.name = o.name;
          d.realName = o.realName;
          d.motto = o.motto;
          d.gender = o.gender;
          d.online = o.online;
          d.allowFollow = o.followingAllowed;
          d.figure = o.figure;
          d.categoryId = o.categoryId;
          d.lastAccess = o.lastAccess;
        } else {
          this._friendsById.remove(o.id);
          this._friendEntries.splice(this._friendEntries.indexOf(d), 1);
        }
      } else {
        if (o.online || HabboFriendBarData.SHOW_OFFLINE_FRIENDS) {
          d = new FriendEntity(
            o.id,
            o.name,
            o.realName,
            o.motto,
            o.gender,
            o.online,
            o.followingAllowed,
            o.figure,
            o.categoryId,
            o.lastAccess,
          );
          this._friendEntries.splice(0, 0, d);
          this._friendsById.add(d.id, d);
        }
      }
    }
    for (let o of addedFriends) {
      if ((o.online || HabboFriendBarData.SHOW_OFFLINE_FRIENDS) && this._friendsById.getValue(o.id) == null) {
        let friendEntity = new FriendEntity(
          o.id,
          o.name,
          o.realName,
          o.motto,
          o.gender,
          o.online,
          o.followingAllowed,
          o.figure,
          o.categoryId,
          o.lastAccess,
        );
        this._friendEntries.push(friendEntity);
        this._friendsById.add(friendEntity.id, friendEntity);
      }
      this.removeFriendRequest(o.id);
    }
    if (addedFriends.length > 0 || updatedFriends.length > 0) {
      this._friendEntries = HabboFriendBarData.SHOW_OFFLINE_FRIENDS
        ? this.sortOnlineFirst(this._friendEntries)
        : this.sortByName(this._friendEntries);
    }
    this.events.dispatchEvent?.(new FriendBarUpdateEvent());
  }, "onFriendListUpdate");
  onFindFriendProcessResult = __name((e) => {
    this.events.dispatchEvent?.(new FindFriendsNotificationEvent(e.success));
  }, "onFindFriendProcessResult");
  onNewFriendRequest = __name((e) => {
    if (!this.showFriendRequests) return;
    let t = ClassUtils.getParserAs(e, NewFriendRequestMessageParser);
    if (t?.req == null) return;
    let req = t.req;
    this._friendRequests.push(new FriendRequest(req.requestId, req.requesterName, req.figureString));
    this.events.dispatchEvent?.(new FriendRequestUpdateEvent());
  }, "onNewFriendRequest");
  onFriendRequestList = __name((e) => {
    if (!this.showFriendRequests) return;
    let t = ClassUtils.getParserAs(e, FriendRequestsMessageParser);
    if (t == null) return;
    let reqs = t.reqs;
    for (let a of reqs) this._friendRequests.push(new FriendRequest(a.requestId, a.requesterName, a.figureString));
    this.events.dispatchEvent?.(new FriendRequestUpdateEvent());
  }, "onFriendRequestList");
  onFriendRequestRemoved = __name((e) => {
    this.removeFriendRequest(e.requestId);
  }, "onFriendRequestRemoved");
  onNewConsoleMessage = __name((e) => {
    let t = ClassUtils.getParserAs(e, NewConsoleMessageMessageParser);
    if (t == null) return;
    this._lastMessageSenderId = t.chatId;
    let r = true;
    if (this._habboMessengerComponent?.isOpen()) {
      r = false;
    }
    if (this._habboFriendListComponent?.hasfriendsListInitialized) {
      this.events.dispatchEvent?.(new NewMessageEvent(r, this._lastMessageSenderId));
    }
    if (r) {
      this.makeNotification(String(this._lastMessageSenderId), FriendNotification.TYPE_MESSENGER, null, false, false);
    }
  }, "onNewConsoleMessage");
  onUpdateActiveConversationCount = __name((e) => {
    let t = e;
    this.events.dispatchEvent?.(new ActiveConversationsCountEvent(t.activeConversationsCount, t.hasUnread));
  }, "onUpdateActiveConversationCount");
  onRoomInvite = __name((e) => {
    let t = ClassUtils.getParserAs(e, RoomInviteMessageParser);
    if (t != null) {
      this._lastMessageSenderId = t.senderId;
      if (this._habboMessengerComponent != null && !this._habboMessengerComponent.isOpen()) {
        this.events.dispatchEvent?.(new NewMessageEvent(true, this._lastMessageSenderId));
        this.makeNotification(String(this._lastMessageSenderId), FriendNotification.TYPE_MESSENGER, null, true, false);
      }
    }
  }, "onRoomInvite");
  onFriendNotification = __name((e) => {
    let t = ClassUtils.getParserAs(e, FriendNotificationMessageParser);
    if (t == null) return;
    let r = t.typeCode !== FriendNotification.TYPE_PLAYING_GAME;
    let a = t.typeCode !== FriendNotification.TYPE_FINISHED_GAME;
    let s = t.typeCode !== FriendNotification.TYPE_PLAYING_GAME;
    this.makeNotification(t.avatarId, t.typeCode, t.message, r, a, s);
  }, "onFriendNotification");
};
