var HabboFriendList = class HabboFriendList extends Component {
  static {
    __name(this, "HabboFriendList");
  }
  static AVATAR_FACE_NAME = "face";
  _view = null;
  _tabs = null;
  _openedToWebPopup = null;
  _friendRequests = null;
  _friendListUpdateTimer = null;
  _friendListLoaded = false;
  _messengerInitialized = false;
  _avatarId = 0;
  _currentTabId = FriendListTabId.VIEW_CLOSED;
  _hasfriendsListInitialized = -FriendsView.ROOM_INVITATION_DELAY;
  _laf;
  _categories;
  _searchResults;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._messengerInitRequested ??= false;
    this._categories = new FriendCategories(new FriendCategoriesDeps(this));
    this._searchResults = new AvatarSearchResults(new AvatarSearchDeps(this));
    this._laf = new FriendListLookAndFeel();
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
      }),
      new ComponentDependency(new IIDHabboTracking(), (tracking) => {
        this._tracking = tracking;
      }),
      new ComponentDependency(
        new IIDHabboMessenger(),
        (messenger) => {
          this._messenger = messenger;
        },
        false,
      ),
      new ComponentDependency(new IIDAvatarRenderManager(), (avatarManager) => {
        this._avatarManager = avatarManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(new IIDHabboNotifications(), (notifications) => {
        this._notifications = notifications;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDSessionDataManager(), (sessionData) => {
        this._sessionData = sessionData;
      }),
    ]);
  }
  initComponent() {
    this._communication?.addHabboConnectionMessageEvent(new UserObjectEvent(this.onUserObject.bind(this)));
    this._communication?.addHabboConnectionMessageEvent(new MessengerInitEvent(this.onMessengerInit.bind(this)));
    this._communication?.addHabboConnectionMessageEvent(
      new FriendListFragmentMessageEvent(this.onFriendsListFragment.bind(this)),
    );
    this.onAuthenticated = this.requestMessengerInit.bind(this);
    this.context.events?.addEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.onAuthenticated);
    this.context.addLinkEventTracker(this);
    this.requestMessengerInit();
  }
  dispose() {
    if (!this.disposed) {
      this.context.removeLinkEventTracker(this);
      if (this.onAuthenticated) {
        this.context.events?.removeEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.onAuthenticated);
      }
      this._friendListUpdateTimer?.stop();
      this._friendListUpdateTimer?.removeEventListener(TimerEvent.TIMER, this.sendFriendListUpdate);
      this._friendListUpdateTimer = null;
      this._view = null;
      this._tabs = null;
      this._friendRequests = null;
      this._openedToWebPopup = null;
      super.dispose();
    }
  }
  send(messageComposer) {
    this._communication?.connection.send(messageComposer);
  }
  trackGoogle(category, action, value = -1) {
    this._tracking?.trackGoogle(category, action, value);
  }
  getText(key) {
    return this._localization?.getLocalization(key) ?? key;
  }
  registerParameter(key, name, value) {
    this._localization?.registerParameter(key, name, value);
  }
  close() {
    this._view?.close();
  }
  alignBottomLeftTo(e) {
    this._view?.alignBottomLeftTo(e);
  }
  isOpen() {
    return this._view?.isOpen() ?? false;
  }
  get linkPattern() {
    return "friendlist/";
  }
  get categories() {
    return this._categories;
  }
  get friendRequests() {
    return this._friendRequests;
  }
  get searchResults() {
    return this._searchResults;
  }
  get view() {
    return this._view;
  }
  get tabs() {
    return this._tabs;
  }
  get laf() {
    return this._laf;
  }
  get messenger() {
    return this._messenger;
  }
  get localization() {
    return this._localization;
  }
  get avatarManager() {
    return this._avatarManager;
  }
  get notifications() {
    return this._notifications;
  }
  get tracking() {
    return this._tracking;
  }
  get windowManager() {
    return this._windowManager;
  }
  get avatarId() {
    return this._avatarId;
  }
  get mainWindow() {
    return this._view?.mainWindow ?? null;
  }
  get hasfriendsListInitialized() {
    return this._friendListLoaded;
  }
  get lastRoomInvitationTime() {
    return this._hasfriendsListInitialized;
  }
  resetLastRoomInvitationTime() {
    this._hasfriendsListInitialized = getTimer();
  }
  openFriendList() {
    this.openFriendListWithTab(FriendListTabId.TABID_FRIENDS);
  }
  openFriendRequests() {
    this.openFriendListWithTab(FriendListTabId.TABID_FRIEND_REQUESTS);
  }
  openFriendSearch() {
    this.openFriendListWithTab(FriendListTabId.TABID_SEARCH);
    this._tabs?.findTab(FriendListTabId.TABID_SEARCH)?.tabView?.focus();
  }
  currentTabId() {
    return this._view == null || !this._view.isOpen() ? FriendListTabId.VIEW_CLOSED : this._currentTabId;
  }
  getFriendCount(e, t) {
    return this._view == null ? 0 : this._categories.getFriendCount(e, t);
  }
  getFriend(friendId) {
    return this._view == null ? null : this._categories.findFriend(friendId);
  }
  getFriends() {
    return this._categories?.getFriends() ?? [];
  }
  getFriendNames() {
    return this._categories.getFriendNames();
  }
  isMessagesPersisted() {
    return this.getBoolean("friend_list.persistent_message_status.enabled");
  }
  isEmbeddedMinimailEnabled() {
    return this.getProperty("client.minimail.embed.enabled") === "true";
  }
  canBeAskedForAFriend(avatarId) {
    return (
      this._view != null &&
      this._friendRequests != null &&
      this.getFriend(avatarId) == null &&
      !this._searchResults.isFriendRequestSent(avatarId) &&
      this._categories.getFriendCount(false) < this._friendRequests.limit
    );
  }
  askForAFriend(avatarId, avatarName) {
    return this._view == null
      ? false
      : this._searchResults.isFriendRequestSent(avatarId)
        ? true
        : this.canBeAskedForAFriend(avatarId)
          ? (this.send(new RequestFriendMessageComposer(avatarName)),
            this._searchResults.setFriendRequestSent(avatarId),
            this.send(new FriendRequestQuestCompleteMessageComposer()),
            true)
          : false;
  }
  openHabboWebPage(propertyKey, t, x, y) {
    HabboWebTools.navigateToURL(this.getProperty(propertyKey, t), "habboMain");
    this._openedToWebPopup ??= new OpenedToWebPopup(this);
    this._openedToWebPopup.show(x, y);
  }
  showLimitReachedAlert() {
    if (this._friendRequests != null) {
      this.registerParameter("friendlist.listfull.text", "mylimit", `${this._friendRequests.limit}`);
      this.registerParameter("friendlist.listfull.text", "clublimit", `${this._friendRequests.clubLimit}`);
      this.simpleAlert("${friendlist.listfull.title}", "${friendlist.listfull.text}");
    }
  }
  showFriendRequestSentAlert(userName) {
    this.registerParameter("friendlist.friendrequestsent.text", "user_name", userName);
    this.simpleAlert("${friendlist.friendrequestsent.title}", "${friendlist.friendrequestsent.text}");
  }
  getXmlWindow(name) {
    let content = this.assets.getAssetByName(`${name}_xml`)?.content ?? null;
    return content == null ? null : (this._windowManager?.buildFromXML(content) ?? null);
  }
  getButtonImage(name) {
    return this.assets.getAssetByName(`${name}_png`)?.content?.clone() ?? null;
  }
  getSmallGroupBadgeBitmap(badgeCode) {
    return this._sessionData?.getGroupBadgeSmallImage(badgeCode) ?? null;
  }
  getAvatarFaceBitmap(figure) {
    let avatarImage =
      this._avatarManager?.createAvatarImage(
        figure,
        this.getBoolean("zoom.enabled") ? AvatarScaleType.LARGE : AvatarScaleType.SMALL,
        null,
        this,
      ) ?? null;
    if (avatarImage == null) return null;
    let faceImage = HabboFaceFocuser.focusUserFace(
      avatarImage,
      AvatarSetType.HEAD,
      2,
      this.getBoolean("zoom.enabled") ? 0.5 : 1,
      20,
      20,
    );
    avatarImage.dispose();
    return faceImage;
  }
  refreshText(container, name, visible, caption) {
    let childByName = container.getChildByName(name);
    if (childByName != null) {
      childByName.visible = visible;
      if (visible) {
        childByName.caption = caption;
      }
    }
  }
  refreshButton(container, name, visible, callback, id) {
    let childByName = container.findChildByName(name);
    if (childByName != null) {
      if (!visible) {
        childByName.visible = false;
        return;
      }
      this.prepareButton(childByName, name, callback, id);
      childByName.visible = true;
    }
  }
  refreshRelationshipRegion(container, name, status, callback, id) {
    let childByName = container.findChildByName(name);
    let childByTag = childByName?.findChildByTag("bitmap");
    if (childByTag) {
      childByTag.assetUri =
        status === RelationshipStatusEnum.HEART
          ? "relationship_status_heart"
          : status === RelationshipStatusEnum.SMILE
            ? "relationship_status_smile"
            : status === RelationshipStatusEnum.BOBBA
              ? "relationship_status_bobba"
              : "relationship_status_none";
    }
    if (childByTag != null) {
      childByTag.visible = true;
    }
    if (childByName != null) {
      childByName.id = id;
      childByName.procedure = callback;
      childByName.visible = id > 0 && this.getBoolean("relationship.status.enabled");
    }
  }
  refreshIcon(container, name, visible, callback, id) {
    let childByName = container.findChildByName(name);
    if (childByName != null) {
      childByName.visible = visible;
      if (visible) {
        childByName.id = id;
        childByName.procedure = callback;
      }
    }
  }
  simpleAlert(title, text) {
    if (this._windowManager != null) {
      this._windowManager.simpleAlert(title, "", text);
    } else {
      new SimpleAlertView(this, title, text).show();
    }
  }
  acceptFriendRequest(e) {
    this._tabs?.findTab(FriendListTabId.TABID_FRIEND_REQUESTS)?.tabView?.acceptRequest(e);
  }
  acceptAllFriendRequests() {
    this._tabs?.findTab(FriendListTabId.TABID_FRIEND_REQUESTS)?.tabView?.acceptAllRequests();
  }
  declineFriendRequest(e) {
    this._tabs?.findTab(FriendListTabId.TABID_FRIEND_REQUESTS)?.tabView?.declineRequest(e);
  }
  declineAllFriendRequests() {
    this._tabs?.findTab(FriendListTabId.TABID_FRIEND_REQUESTS)?.tabView?.declineAllRequests();
  }
  setRelationshipStatus(friendId, status) {
    this.send(new SetRelationshipStatusMessageComposer(friendId, status));
  }
  getRelationshipStatus(friendId) {
    return this._categories.findFriend(friendId)?.relationshipStatus ?? RelationshipStatusEnum.NONE;
  }
  openFriendListWithTab(currentTabId) {
    if (this._view == null || this._tabs == null) return;
    this._view.openFriendList();
    let tab = this._tabs.findTab(currentTabId);
    if (tab != null && tab !== this._tabs.findSelectedTab()) {
      this._tabs.toggleSelected(tab);
      this._view.refresh("openFriendList");
    }
    this._view.mainWindow?.activate();
    this._currentTabId = currentTabId;
  }
  prepareButton(windowModel, name, callback, id) {
    windowModel.id = id;
    let bitmapWindow = null;
    if ("bitmap" in windowModel) {
      bitmapWindow = windowModel;
    } else {
      bitmapWindow = windowModel.findChildByTag?.("bitmap");
    }
    if (bitmapWindow?.bitmap != null) return;
    let buttonImage = this.getButtonImage(name);
    if (bitmapWindow != null && buttonImage != null) {
      bitmapWindow.bitmap = buttonImage;
      bitmapWindow.width = buttonImage.width;
      bitmapWindow.height = buttonImage.height;
    }
    windowModel.procedure = callback;
  }
  registerListeners() {
    this._communication?.addHabboConnectionMessageEvent(new FollowFriendFailedEvent(this.onFollowFriendFailed));
    this._communication?.addHabboConnectionMessageEvent(new FriendListUpdateEvent(this.onFriendListUpdate));
    this._communication?.addHabboConnectionMessageEvent(new FriendRequestsEvent(this.onFriendRequests));
    this._communication?.addHabboConnectionMessageEvent(new NewFriendRequestEvent(this.onNewFriendRequest));
    this._communication?.addHabboConnectionMessageEvent(new AcceptFriendResultEvent(this.onAcceptFriendResult));
    this._communication?.addHabboConnectionMessageEvent(new MessengerErrorEvent(this.onMessengerError));
    this._communication?.addHabboConnectionMessageEvent(new HabboSearchResultEvent(this.onHabboSearchResult));
    this._communication?.addHabboConnectionMessageEvent(new RoomInviteErrorEvent(this.onRoomInviteError));
    this._communication?.addHabboConnectionMessageEvent(new UserRightsMessageEvent(this.onUserRights));
  }
  onUserObject(messageEvent) {
    let parser = ClassUtils.asType(messageEvent, UserObjectEvent)?.getParser() ?? null;
    if (parser != null) {
      this._avatarId = Number(parser.id);
      this.requestMessengerInit();
    }
  }
  onFriendsListFragment(messageEvent) {
    let parser = ClassUtils.asType(messageEvent, FriendListFragmentMessageEvent)?.getParser() ?? null;
    if (parser != null) {
      for (let friendData of parser.friendFragment) this._categories.addFriend(new Friend(friendData));
      if (parser.fragmentNo === parser.totalFragments - 1) {
        this._categories.sort();
        this._friendListLoaded = true;
        this._categories
          .findCategory(FriendCategory.CATID_OFFLINE)
          ?.setOpen(this._categories.getFriendCount(true, false) === 0);
      }
    }
  }
  onMessengerInit(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, MessengerInitMessageParser);
    if (parser != null) {
      this._messengerInitRequested = true;
      this._messengerInitialized = true;
      this._view = new FriendListView(this);
      this._friendRequests = new FriendRequests(
        new FriendRequestsDeps(this),
        parser.userFriendLimit,
        parser.extendedFriendLimit,
      );
      this._categories.addCategory(new FriendCategory(FriendCategory.CATID_ONLINE, this.getText("friendlist.friends")));
      this._categories.addCategory(
        new FriendCategory(FriendCategory.CATID_OFFLINE, this.getText("friendlist.friends.offlinecaption")),
      );
      this._tabs = new FriendListTabs(new FriendListTabsDeps(this, this));
      if (this._friendListUpdateTimer == null) {
        this._friendListUpdateTimer = new Timer(1e6);
        this._friendListUpdateTimer.addEventListener(TimerEvent.TIMER, this.sendFriendListUpdate);
        this._friendListUpdateTimer.start();
      }
      this.send(new GetFriendRequestsMessageComposer());
      this.registerListeners();
    }
  }
  sendFriendListUpdate = __name((event) => {
    this.send(new FriendListUpdateMessageComposer());
  }, "sendFriendListUpdate");
  onFriendRequests = __name((messageEvent) => {
    if (this._friendRequests == null || this._tabs == null || this._view == null) return;
    let parser = ClassUtils.getParserAs(messageEvent, FriendRequestsMessageParser);
    if (parser != null) {
      this._friendRequests.clearAndUpdateView(false);
      for (let request of parser.reqs) this._friendRequests.addRequest(new FriendListFriendRequest(request));
      if (parser.reqs.length > 0) {
        this._tabs.findTab(FriendListTabId.TABID_FRIEND_REQUESTS)?.setNewMessageArrived(true);
      }
      this._view.refresh("friendRequests");
    }
  }, "onFriendRequests");
  onNewFriendRequest = __name((messageEvent) => {
    if (this._friendRequests == null || this._tabs == null || this._view == null) return;
    let parser = ClassUtils.asType(messageEvent, NewFriendRequestEvent)?.getParser() ?? null;
    if (parser == null) return;
    let req = parser.req;
    if (req == null) return;
    let friendListFriendRequest = new FriendListFriendRequest(req);
    this._friendRequests.addRequestAndUpdateView(friendListFriendRequest);
    this._tabs.findTab(FriendListTabId.TABID_FRIEND_REQUESTS)?.setNewMessageArrived(true);
    this._view.refresh("newFriendRequest");
  }, "onNewFriendRequest");
  onAcceptFriendResult = __name((messageEvent) => {
    let parser = ClassUtils.getParserAs(messageEvent, AcceptFriendResultMessageParser);
    if (parser != null)
      for (let failure of parser.failures) {
        this._friendRequests?.acceptFailed(failure.senderId);
        this.showAlertView(failure.errorCode, failure.senderId);
      }
  }, "onAcceptFriendResult");
  onHabboSearchResult = __name((messageEvent) => {
    let parser = ClassUtils.getParserAs(messageEvent, HabboSearchResultMessageParser);
    if (parser != null) {
      this._searchResults.searchReceived(parser.friends, parser.others);
      this._view?.refresh("search");
    }
  }, "onHabboSearchResult");
  onMessengerError = __name((messageEvent) => {
    let parser = ClassUtils.asType(messageEvent, MessengerErrorEvent)?.getParser() ?? null;
    if (parser != null) {
      this.showAlertView(parser.errorCode, parser.clientMessageId);
    }
  }, "onMessengerError");
  onRoomInviteError = __name((messageEvent) => {
    let parser = ClassUtils.asType(messageEvent, RoomInviteErrorEvent)?.getParser() ?? null;
    if (parser != null) {
      this.simpleAlert(
        "${friendlist.alert.title}",
        `Received room invite error: errorCode: ${parser.errorCode}, recipients: ${Util.arrayToString(parser.failedRecipients)}`,
      );
    }
  }, "onRoomInviteError");
  onFriendListUpdate = __name((messageEvent) => {
    this._categories.onFriendListUpdate(messageEvent);
    this._view?.refresh("friendListUpdate");
  }, "onFriendListUpdate");
  onFollowFriendFailed = __name((messageEvent) => {
    let parser = ClassUtils.asType(messageEvent, FollowFriendFailedEvent)?.getParser() ?? null;
    if (parser != null) {
      this.simpleAlert("${friendlist.alert.title}", this.getFollowFriendErrorText(parser.errorCode));
    }
  }, "onFollowFriendFailed");
  onUserRights = __name((messageEvent) => {
    if (this._sessionData == null || this._friendRequests == null) return;
    let clubLimit = this._sessionData.hasVip || this._sessionData.hasClub ? this._friendRequests.clubLimit : 0;
    if (clubLimit > this._friendRequests.limit) {
      this._friendRequests.limit = clubLimit;
    }
  }, "onUserRights");
  requestMessengerInit() {
    if (this._messengerInitRequested || this._messengerInitialized) return;
    let connection = this._communication?.connection ?? null;
    if (!(connection == null || !connection.connected)) {
      if (connection.send(new MessengerInitMessageComposer())) {
        this._messengerInitRequested = true;
      }
    }
  }
  showAlertView(errorCode, clientMessageId = 0) {
    let message =
      errorCode === 1
        ? "${friendlist.error.friendlistownlimit}"
        : errorCode === 2
          ? "${friendlist.error.friendlistlimitofrequester}"
          : errorCode === 3
            ? "${friendlist.error.friend_requests_disabled}"
            : errorCode === 4
              ? "${friendlist.error.requestnotfound}"
              : errorCode === 7
                ? "${friendlist.error.blocked_by_them}"
                : errorCode === 8
                  ? "${friendlist.error.blocked_by_you}"
                  : `Received messenger error: msg: ${clientMessageId}, errorCode: ${errorCode}`;
    this.simpleAlert("${friendlist.alert.title}", message);
  }
  getFollowFriendErrorText(errorCode) {
    return errorCode === 0
      ? "${friendlist.followerror.notfriend}"
      : errorCode === 1
        ? "${friendlist.followerror.offline}"
        : errorCode === 2
          ? "${friendlist.followerror.hotelview}"
          : errorCode === 3
            ? "${friendlist.followerror.prevented}"
            : `Unknown follow friend error ${errorCode}`;
  }
  trackFriendListEvent(type) {
    this.events.dispatchEvent?.(new FlashEvent(type));
  }
  avatarImageReady(figure) {
    if (!this.disposed)
      for (let friend of this._categories.getAllFriends().values()) {
        if (friend.disposed || friend.figure !== figure) continue;
        friend.face = friend.isGroupFriend()
          ? this.getSmallGroupBadgeBitmap(friend.figure)
          : this.getAvatarFaceBitmap(friend.figure);
        let childByName = friend.view?.getChildByName(HabboFriendList.AVATAR_FACE_NAME);
        if (friend.face != null && childByName?.bitmap != null) {
          childByName.bitmap.fillRect(childByName.bitmap.rect, 0);
          childByName.bitmap.copyPixels(friend.face, friend.face.rect, new FlashPoint(0, 0), null, null, true);
          childByName.invalidate();
        }
      }
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2)) {
      if (parts[1] === "open") {
        this.openFriendList();
        return;
      }
      if (parts[1] === "openchat" && parts.length >= 3 && this._messenger != null) {
        let avatarIds = parts[2].split(":");
        if (avatarIds.length < 2) return;
        let friendId = Number(avatarIds[0]) === this._avatarId ? Number(avatarIds[1]) : Number(avatarIds[0]);
        if (friendId > 0) {
          this.openFriendList();
          this._messenger.startConversation(friendId);
        }
      }
    }
  }
};
