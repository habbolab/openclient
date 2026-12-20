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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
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
    let messengerInitCallback = __name((event) => this.onMessengerInitialized(event), "onMessengerInitializedCallback");
    let friendsListFragmentCallback = __name(
      (event) => this.onFriendsListFragment(event),
      "onFriendsListFragmentCallback",
    );
    let friendListUpdateCallback = __name((event) => this.onFriendListUpdate(event), "onFriendListUpdateCallback");
    let findFriendProcessResultCallback = __name(
      (event) => this.onFindFriendProcessResult(event),
      "onFindFriendProcessResultCallback",
    );
    let newFriendRequestCallback = __name((event) => this.onNewFriendRequest(event), "onNewFriendRequestCallback");
    let friendRequestListCallback = __name((event) => this.onFriendRequestList(event), "onFriendRequestListCallback");
    let newConsoleMessageCallback = __name((event) => this.onNewConsoleMessage(event), "onNewConsoleMessageCallback");
    let roomInviteCallback = __name((event) => this.onRoomInvite(event), "onRoomInviteCallback");
    let friendNotificationCallback = __name(
      (event) => this.onFriendNotification(event),
      "onFriendNotificationCallback",
    );
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(new MessengerInitEvent(messengerInitCallback));
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(
      new FriendListFragmentMessageEvent(friendsListFragmentCallback),
    );
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(
      new FriendListUpdateEvent(friendListUpdateCallback),
    );
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(
      new FindFriendsProcessResultEvent(findFriendProcessResultCallback),
    );
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(
      new NewFriendRequestEvent(newFriendRequestCallback),
    );
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(new FriendRequestsEvent(friendRequestListCallback));
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(
      new NewConsoleMessageEvent(newConsoleMessageCallback),
    );
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(new RoomInviteEvent(roomInviteCallback));
    this._habboCommunicationManager?.addHabboConnectionMessageEvent(
      new FriendNotificationEvent(friendNotificationCallback),
    );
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
  getFriendAt(index) {
    return this._friendEntries[index] ?? null;
  }
  getFriendByID(friendId) {
    return this._friendsById.getValue(friendId) ?? null;
  }
  getFriendRequestByName(name) {
    return this._friendEntries.find((friend) => friend.name === name) ?? null;
  }
  setFriendAt(friendEntity, newIndex) {
    let friend = friendEntity;
    let index = this._friendEntries.indexOf(friend);
    if (index > -1 && index !== newIndex) {
      this._friendEntries.splice(index, 1);
      this._friendEntries.splice(newIndex, 0, friend);
      this.events.dispatchEvent?.(new FriendBarUpdateEvent());
    }
  }
  get numFriendRequests() {
    return this._friendRequests.length;
  }
  getFriendRequestAt(index) {
    return this._friendRequests[index] ?? null;
  }
  getFriendRequestByID(requestId) {
    return this._friendRequests.find((friendRequest) => friendRequest.id === requestId) ?? null;
  }
  findFriendRequestByName(name) {
    return this._friendRequests.find((friendRequest) => friendRequest.name === name) ?? null;
  }
  getFriendRequestList() {
    return this._friendRequests;
  }
  acceptFriendRequest(requestId) {
    this.removeFriendRequest(requestId);
    this._habboFriendListComponent?.acceptFriendRequest(requestId);
  }
  acceptAllFriendRequests() {
    this._friendRequests = [];
    this._habboFriendListComponent?.acceptAllFriendRequests();
    this.events.dispatchEvent?.(new FriendRequestUpdateEvent());
  }
  declineFriendRequest(requestId) {
    this.removeFriendRequest(requestId);
    this._habboFriendListComponent?.declineFriendRequest(requestId);
  }
  declineAllFriendRequests() {
    this._friendRequests = [];
    this._habboFriendListComponent?.declineAllFriendRequests();
    this.events.dispatchEvent?.(new FriendRequestUpdateEvent());
  }
  followToRoom(friendId) {
    this._habboCommunicationManager?.connection.send(new FollowFriendMessageComposer(friendId));
    this._habboCommunicationManager?.connection.send(
      new EventLogMessageComposer(
        HabboFriendBarData.TRACKING_EVENT_CATEGORY,
        HabboFriendBarData.TRACKING_EVENT_TYPE,
        HabboFriendBarData.TRACKING_EVENT_ACTION_VISIT,
      ),
    );
  }
  startConversation(friendId) {
    if (this._habboMessengerComponent != null) {
      this._habboMessengerComponent.startConversation(friendId);
      this.events.dispatchEvent?.(new NewMessageEvent(false, friendId));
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
  sendGameTabTracking(extraString) {
    this.sendEventLogTracking(HabboFriendBarData.TRACKING_EVENT_ACTION_PLAY_SNOWSTORM_TAB, extraString);
  }
  sendGameButtonTracking(extraString) {
    this.sendEventLogTracking(HabboFriendBarData.TRACKING_EVENT_ACTION_PLAY_SNOWSTORM_BUTTON, extraString);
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
  showProfile(userId) {
    if (this._habboCommunicationManager != null) {
      if (userId > 0) {
        this._habboCommunicationManager.connection.send(new GetExtendedProfileMessageComposer(userId));
      } else {
        this._habboCommunicationManager.connection.send(
          new GetHabboGroupDetailsMessageComposer(Math.abs(userId), true),
        );
      }
    }
  }
  showProfileByName(name) {
    this._habboCommunicationManager?.connection.send(new GetExtendedProfileByNameMessageComposer(name));
  }
  get showFriendNotifications() {
    return this.getBoolean("friendbar.notifications.enabled");
  }
  get showFriendRequests() {
    return this.getBoolean("friendbar.requests.enabled");
  }
  removeFriendRequest(requestId) {
    let index = this._friendRequests.findIndex((friendRequest) => friendRequest.id === requestId);
    if (index >= 0) {
      this._friendRequests.splice(index, 1);
      this.events.dispatchEvent?.(new FriendRequestUpdateEvent());
    }
  }
  sendEventLogTracking(action, extraString) {
    this._habboCommunicationManager?.connection.send(
      new EventLogMessageComposer(
        HabboFriendBarData.TRACKING_EVENT_CATEGORY,
        HabboFriendBarData.TRACKING_EVENT_TYPE,
        action,
        extraString,
        this.numFriends,
      ),
    );
  }
  buildFriendList(friends) {
    for (let friend of friends)
      if (friend.online || HabboFriendBarData.SHOW_OFFLINE_FRIENDS) {
        let friendEntity = new FriendEntity(
          friend.id,
          friend.name,
          friend.realName,
          friend.motto,
          friend.gender,
          friend.online,
          friend.followingAllowed,
          friend.figure,
          friend.categoryId,
          friend.lastAccess,
        );
        this._friendEntries.push(friendEntity);
        this._friendsById.add(friendEntity.id, friendEntity);
      }
    this._friendEntries = HabboFriendBarData.SHOW_OFFLINE_FRIENDS
      ? this.sortOnlineFirst(this._friendEntries)
      : this.sortByName(this._friendEntries);
    this.events.dispatchEvent?.(new FriendBarUpdateEvent());
  }
  sortByName(entries) {
    if (HabboFriendBarData.SORT_ALPHABETICALLY) {
      entries.sort((first, second) => first.name.localeCompare(second.name, void 0, { sensitivity: "accent" }));
    }
    return entries;
  }
  sortOnlineFirst(entries) {
    let online = entries.filter((entry) => entry.online);
    let offline = entries.filter((entry) => !entry.online);
    if (HabboFriendBarData.SORT_ALPHABETICALLY) {
      online.sort((first, second) => first.name.localeCompare(second.name, void 0, { sensitivity: "accent" }));
      offline.sort((first, second) => first.name.localeCompare(second.name, void 0, { sensitivity: "accent" }));
    }
    return online.concat(offline);
  }
  makeNotification(avatarId, typeCode, message, viewOnce, moveToFront, renotify = true) {
    if (!this.showFriendNotifications) return;
    let friendByID = this.getFriendByID(Number.parseInt(avatarId, 10));
    if (friendByID == null) return;
    let notification = friendByID.notifications.find((friendNotification) => friendNotification.typeCode === typeCode);
    let existed = notification != null;
    if (notification != null) {
      notification.message = message ?? "";
      notification.viewOnce = viewOnce;
    } else {
      notification = new FriendNotification(typeCode, message ?? "", viewOnce);
      friendByID.notifications.push(notification);
    }
    !(existed && !renotify) &&
      (this.events.dispatchEvent?.(new NotificationEvent(friendByID.id, notification)),
      moveToFront && this.setFriendAt(friendByID, 0),
      friendByID.logEventId < 0 && (friendByID.logEventId = friendByID.getNextLogEventId()),
      this._tracking?.trackEventLog(
        "FriendBar",
        FriendNotification.typeCodeToString(typeCode),
        "notified",
        "",
        friendByID.logEventId > 0 ? friendByID.logEventId : 0,
      ));
  }
  onMessengerInitialized = __name((event) => {
    this._habboMessengerComponent?.events.addEventListener?.(
      ActiveConversationEvent.ACTIVE_CONVERSATION_COUNT_CHANGED,
      this.onUpdateActiveConversationCount,
    );
  }, "onMessengerInitialized");
  onFriendsListFragment = __name((event) => {
    let parser = ClassUtils.getParserAs(event, FriendsListFragmentMessageParser);
    if (parser != null) {
      this.buildFriendList(parser.friendFragment);
    }
  }, "onFriendsListFragment");
  onFriendListUpdate = __name((event) => {
    let parser = ClassUtils.getParserAs(event, FriendListUpdateMessageParser);
    if (parser == null) return;
    let removedFriendIds = parser.removedFriendIds;
    let updatedFriends = parser.updatedFriends;
    let addedFriends = parser.addedFriends;
    for (let removedFriendId of removedFriendIds) {
      let value = this._friendsById.getValue(removedFriendId) ?? null;
      if (value != null) {
        this._friendsById.remove(removedFriendId);
        this._friendEntries.splice(this._friendEntries.indexOf(value), 1);
        this._habboMessengerComponent?.closeConversation(removedFriendId);
      }
    }
    for (let updatedFriend of updatedFriends) {
      let existingFriend = this._friendsById.getValue(updatedFriend.id) ?? null;
      if (existingFriend != null) {
        if (updatedFriend.online || HabboFriendBarData.SHOW_OFFLINE_FRIENDS) {
          existingFriend.name = updatedFriend.name;
          existingFriend.realName = updatedFriend.realName;
          existingFriend.motto = updatedFriend.motto;
          existingFriend.gender = updatedFriend.gender;
          existingFriend.online = updatedFriend.online;
          existingFriend.allowFollow = updatedFriend.followingAllowed;
          existingFriend.figure = updatedFriend.figure;
          existingFriend.categoryId = updatedFriend.categoryId;
          existingFriend.lastAccess = updatedFriend.lastAccess;
        } else {
          this._friendsById.remove(updatedFriend.id);
          this._friendEntries.splice(this._friendEntries.indexOf(existingFriend), 1);
        }
      } else {
        if (updatedFriend.online || HabboFriendBarData.SHOW_OFFLINE_FRIENDS) {
          existingFriend = new FriendEntity(
            updatedFriend.id,
            updatedFriend.name,
            updatedFriend.realName,
            updatedFriend.motto,
            updatedFriend.gender,
            updatedFriend.online,
            updatedFriend.followingAllowed,
            updatedFriend.figure,
            updatedFriend.categoryId,
            updatedFriend.lastAccess,
          );
          this._friendEntries.splice(0, 0, existingFriend);
          this._friendsById.add(existingFriend.id, existingFriend);
        }
      }
    }
    for (let addedFriend of addedFriends) {
      if (
        (addedFriend.online || HabboFriendBarData.SHOW_OFFLINE_FRIENDS) &&
        this._friendsById.getValue(addedFriend.id) == null
      ) {
        let friendEntity = new FriendEntity(
          addedFriend.id,
          addedFriend.name,
          addedFriend.realName,
          addedFriend.motto,
          addedFriend.gender,
          addedFriend.online,
          addedFriend.followingAllowed,
          addedFriend.figure,
          addedFriend.categoryId,
          addedFriend.lastAccess,
        );
        this._friendEntries.push(friendEntity);
        this._friendsById.add(friendEntity.id, friendEntity);
      }
      this.removeFriendRequest(addedFriend.id);
    }
    if (addedFriends.length > 0 || updatedFriends.length > 0) {
      this._friendEntries = HabboFriendBarData.SHOW_OFFLINE_FRIENDS
        ? this.sortOnlineFirst(this._friendEntries)
        : this.sortByName(this._friendEntries);
    }
    this.events.dispatchEvent?.(new FriendBarUpdateEvent());
  }, "onFriendListUpdate");
  onFindFriendProcessResult = __name((event) => {
    this.events.dispatchEvent?.(new FindFriendsNotificationEvent(event.success));
  }, "onFindFriendProcessResult");
  onNewFriendRequest = __name((event) => {
    if (!this.showFriendRequests) return;
    let parser = ClassUtils.getParserAs(event, NewFriendRequestMessageParser);
    if (parser?.req == null) return;
    let req = parser.req;
    this._friendRequests.push(new FriendRequest(req.requestId, req.requesterName, req.figureString));
    this.events.dispatchEvent?.(new FriendRequestUpdateEvent());
  }, "onNewFriendRequest");
  onFriendRequestList = __name((event) => {
    if (!this.showFriendRequests) return;
    let parser = ClassUtils.getParserAs(event, FriendRequestsMessageParser);
    if (parser == null) return;
    let reqs = parser.reqs;
    for (let friendRequest of reqs)
      this._friendRequests.push(
        new FriendRequest(friendRequest.requestId, friendRequest.requesterName, friendRequest.figureString),
      );
    this.events.dispatchEvent?.(new FriendRequestUpdateEvent());
  }, "onFriendRequestList");
  onFriendRequestRemoved = __name((event) => {
    this.removeFriendRequest(event.requestId);
  }, "onFriendRequestRemoved");
  onNewConsoleMessage = __name((event) => {
    let parser = ClassUtils.getParserAs(event, NewConsoleMessageMessageParser);
    if (parser == null) return;
    this._lastMessageSenderId = parser.chatId;
    let notify = true;
    if (this._habboMessengerComponent?.isOpen()) {
      notify = false;
    }
    if (this._habboFriendListComponent?.hasfriendsListInitialized) {
      this.events.dispatchEvent?.(new NewMessageEvent(notify, this._lastMessageSenderId));
    }
    if (notify) {
      this.makeNotification(String(this._lastMessageSenderId), FriendNotification.TYPE_MESSENGER, null, false, false);
    }
  }, "onNewConsoleMessage");
  onUpdateActiveConversationCount = __name((event) => {
    let countEvent = event;
    this.events.dispatchEvent?.(
      new ActiveConversationsCountEvent(countEvent.activeConversationsCount, countEvent.hasUnread),
    );
  }, "onUpdateActiveConversationCount");
  onRoomInvite = __name((event) => {
    let parser = ClassUtils.getParserAs(event, RoomInviteMessageParser);
    if (parser != null) {
      this._lastMessageSenderId = parser.senderId;
      if (this._habboMessengerComponent != null && !this._habboMessengerComponent.isOpen()) {
        this.events.dispatchEvent?.(new NewMessageEvent(true, this._lastMessageSenderId));
        this.makeNotification(String(this._lastMessageSenderId), FriendNotification.TYPE_MESSENGER, null, true, false);
      }
    }
  }, "onRoomInvite");
  onFriendNotification = __name((event) => {
    let parser = ClassUtils.getParserAs(event, FriendNotificationMessageParser);
    if (parser == null) return;
    let viewOnce = parser.typeCode !== FriendNotification.TYPE_PLAYING_GAME;
    let moveToFront = parser.typeCode !== FriendNotification.TYPE_FINISHED_GAME;
    let renotify = parser.typeCode !== FriendNotification.TYPE_PLAYING_GAME;
    this.makeNotification(parser.avatarId, parser.typeCode, parser.message, viewOnce, moveToFront, renotify);
  }, "onFriendNotification");
};
