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
  _messengerInitRequested = false;
  _messengerInitialized = false;
  _avatarId = 0;
  _currentTabId = FriendListTabId.VIEW_CLOSED;
  _hasfriendsListInitialized = -FriendsView.ROOM_INVITATION_DELAY;
  _laf;
  _categories;
  _searchResults;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
    this._categories = new FriendCategories(new FriendCategoriesDeps(this));
    this._searchResults = new AvatarSearchResults(new AvatarSearchDeps(this));
    this._laf = new FriendListLookAndFeel();
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communication = e;
      }),
      new ComponentDependency(new IIDHabboTracking(), (e) => {
        this._tracking = e;
      }),
      new ComponentDependency(
        new IIDHabboMessenger(),
        (e) => {
          this._messenger = e;
        },
        false,
      ),
      new ComponentDependency(new IIDAvatarRenderManager(), (e) => {
        this._avatarManager = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localization = e;
      }),
      new ComponentDependency(new IIDHabboNotifications(), (e) => {
        this._notifications = e;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionData = e;
      }),
    ]);
  }
  initComponent() {
    this._communication?.addHabboConnectionMessageEvent(new UserObjectEvent(this.onUserObject));
    this._communication?.addHabboConnectionMessageEvent(new MessengerInitEvent(this.onMessengerInit));
    this._communication?.addHabboConnectionMessageEvent(new FriendListFragmentMessageEvent(this.onFriendsListFragment));
    this.context.events?.addEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.handleAuthenticated);
    this.context.addLinkEventTracker(this);
    this.requestMessengerInit();
  }
  dispose() {
    if (!this.disposed) {
      this.context.removeLinkEventTracker(this);
      this.context.events?.removeEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.handleAuthenticated);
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
  send(e) {
    this._communication?.connection.send(e);
  }
  trackGoogle(e, t, r = -1) {
    this._tracking?.trackGoogle(e, t, r);
  }
  getText(e) {
    return this._localization?.getLocalization(e) ?? e;
  }
  registerParameter(e, t, r) {
    this._localization?.registerParameter(e, t, r);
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
  getFriend(e) {
    return this._view == null ? null : this._categories.findFriend(e);
  }
  getFriendNames() {
    return this._categories.getFriendNames();
  }
  getFriends() {
    return [...this._categories.getAllFriends().values()];
  }
  isMessagesPersisted() {
    return this.getBoolean("friend_list.persistent_message_status.enabled");
  }
  isEmbeddedMinimailEnabled() {
    return this.getProperty("client.minimail.embed.enabled") === "true";
  }
  canBeAskedForAFriend(e) {
    return (
      this._view != null &&
      this._friendRequests != null &&
      this.getFriend(e) == null &&
      !this._searchResults.isFriendRequestSent(e) &&
      this._categories.getFriendCount(false) < this._friendRequests.limit
    );
  }
  askForAFriend(e, t) {
    return this._view == null
      ? false
      : this._searchResults.isFriendRequestSent(e)
        ? true
        : this.canBeAskedForAFriend(e)
          ? (this.send(new RequestFriendMessageComposer(t)),
            this._searchResults.setFriendRequestSent(e),
            this.send(new FriendRequestQuestCompleteMessageComposer()),
            true)
          : false;
  }
  openHabboWebPage(e, t, r, a) {
    HabboWebTools.navigateToURL(this.getProperty(e, t), "habboMain");
    this._openedToWebPopup ??= new OpenedToWebPopup(this);
    this._openedToWebPopup.show(r, a);
  }
  showLimitReachedAlert() {
    if (this._friendRequests != null) {
      this.registerParameter("friendlist.listfull.text", "mylimit", `${this._friendRequests.limit}`);
      this.registerParameter("friendlist.listfull.text", "clublimit", `${this._friendRequests.clubLimit}`);
      this.simpleAlert("${friendlist.listfull.title}", "${friendlist.listfull.text}");
    }
  }
  showFriendRequestSentAlert(e) {
    this.registerParameter("friendlist.friendrequestsent.text", "user_name", e);
    this.simpleAlert("${friendlist.friendrequestsent.title}", "${friendlist.friendrequestsent.text}");
  }
  getXmlWindow(e) {
    let t = this.assets.getAssetByName(`${e}_xml`)?.content ?? null;
    return t == null ? null : (this._windowManager?.buildFromXML(t) ?? null);
  }
  getButtonImage(e) {
    return this.assets.getAssetByName(`${e}_png`)?.content?.clone() ?? null;
  }
  getSmallGroupBadgeBitmap(e) {
    return this._sessionData?.getGroupBadgeSmallImage(e) ?? null;
  }
  getAvatarFaceBitmap(e) {
    let t =
      this._avatarManager?.createAvatarImage(
        e,
        this.getBoolean("zoom.enabled") ? AvatarScaleType.LARGE : AvatarScaleType.SMALL,
        null,
        this,
      ) ?? null;
    if (t == null) return null;
    let r = HabboFaceFocuser.focusUserFace(t, AvatarSetType.HEAD, 2, this.getBoolean("zoom.enabled") ? 0.5 : 1, 20, 20);
    t.dispose();
    return r;
  }
  refreshText(e, t, r, a) {
    let s = e.getChildByName(t);
    if (s != null) {
      s.visible = r;
      if (r) {
        s.caption = a;
      }
    }
  }
  refreshButton(e, t, r, a, s) {
    let o = e.findChildByName(t);
    if (o != null) {
      if (!r) {
        o.visible = false;
        return;
      }
      this.prepareButton(o, t, a, s);
      o.visible = true;
    }
  }
  refreshRelationshipRegion(e, t, r, a, s) {
    let o = e.findChildByName(t);
    let d = o?.findChildByTag("bitmap");
    if (d) {
      d.assetUri =
        r === RelationshipStatusEnum.HEART
          ? "relationship_status_heart"
          : r === RelationshipStatusEnum.SMILE
            ? "relationship_status_smile"
            : r === RelationshipStatusEnum.BOBBA
              ? "relationship_status_bobba"
              : "relationship_status_none";
    }
    if (d != null) {
      d.visible = true;
    }
    if (o != null) {
      o.id = s;
      o.procedure = a;
      o.visible = s > 0 && this.getBoolean("relationship.status.enabled");
    }
  }
  refreshIcon(e, t, r, a, s) {
    let o = e.findChildByName(t);
    if (o != null) {
      o.visible = r;
      if (r) {
        o.id = s;
        o.procedure = a;
      }
    }
  }
  simpleAlert(e, t) {
    if (this._windowManager != null) {
      this._windowManager.simpleAlert(e, "", t);
    } else {
      new SimpleAlertView(this, e, t).show();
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
  setRelationshipStatus(e, t) {
    this.send(new SetRelationshipStatusMessageComposer(e, t));
  }
  getRelationshipStatus(e) {
    return this._categories.findFriend(e)?.relationshipStatus ?? RelationshipStatusEnum.NONE;
  }
  openFriendListWithTab(e) {
    if (this._view == null || this._tabs == null) return;
    this._view.openFriendList();
    let t = this._tabs.findTab(e);
    if (t != null && t !== this._tabs.findSelectedTab()) {
      this._tabs.toggleSelected(t);
      this._view.refresh("openFriendList");
    }
    this._view.mainWindow?.activate();
    this._currentTabId = e;
  }
  prepareButton(e, t, r, a) {
    e.id = a;
    let s = null;
    if ("bitmap" in e) {
      s = e;
    } else {
      s = e.findChildByTag?.("bitmap");
    }
    if (s?.bitmap != null) return;
    let o = this.getButtonImage(t);
    if (s != null && o != null) {
      s.bitmap = o;
      s.width = o.width;
      s.height = o.height;
    }
    e.procedure = r;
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
  onUserObject = __name((e) => {
    let r = ClassUtils.asType(e, UserObjectEvent)?.getParser() ?? null;
    if (r != null) {
      this._avatarId = Number(r.id);
      this.requestMessengerInit();
    }
  }, "onUserObject");
  onFriendsListFragment = __name((e) => {
    let r = ClassUtils.asType(e, FriendListFragmentMessageEvent)?.getParser() ?? null;
    if (r != null) {
      for (let a of r.friendFragment) this._categories.addFriend(new Friend(a));
      if (r.fragmentNo === r.totalFragments - 1) {
        this._categories.sort();
        this._friendListLoaded = true;
        this._categories
          .findCategory(FriendCategory.CATID_OFFLINE)
          ?.setOpen(this._categories.getFriendCount(true, false) === 0);
      }
    }
  }, "onFriendsListFragment");
  onMessengerInit = __name((e) => {
    let t = ClassUtils.getParserAs(e, MessengerInitMessageParser);
    if (t != null) {
      this._messengerInitRequested = true;
      this._messengerInitialized = true;
      this._view = new FriendListView(this);
      this._friendRequests = new FriendRequests(new FriendRequestsDeps(this), t.userFriendLimit, t.extendedFriendLimit);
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
  }, "onMessengerInit");
  sendFriendListUpdate = __name((e) => {
    this.send(new FriendListUpdateMessageComposer());
  }, "sendFriendListUpdate");
  onFriendRequests = __name((e) => {
    if (this._friendRequests == null || this._tabs == null || this._view == null) return;
    let t = ClassUtils.getParserAs(e, FriendRequestsMessageParser);
    if (t != null) {
      this._friendRequests.clearAndUpdateView(false);
      for (let r of t.reqs) this._friendRequests.addRequest(new FriendListFriendRequest(r));
      if (t.reqs.length > 0) {
        this._tabs.findTab(FriendListTabId.TABID_FRIEND_REQUESTS)?.setNewMessageArrived(true);
      }
      this._view.refresh("friendRequests");
    }
  }, "onFriendRequests");
  onNewFriendRequest = __name((e) => {
    if (this._friendRequests == null || this._tabs == null || this._view == null) return;
    let r = ClassUtils.asType(e, NewFriendRequestEvent)?.getParser() ?? null;
    if (r == null) return;
    let a = r.req;
    if (a == null) return;
    let s = new FriendListFriendRequest(a);
    this._friendRequests.addRequestAndUpdateView(s);
    this._tabs.findTab(FriendListTabId.TABID_FRIEND_REQUESTS)?.setNewMessageArrived(true);
    this._view.refresh("newFriendRequest");
  }, "onNewFriendRequest");
  onAcceptFriendResult = __name((e) => {
    let t = ClassUtils.getParserAs(e, AcceptFriendResultMessageParser);
    if (t != null)
      for (let r of t.failures) {
        this._friendRequests?.acceptFailed(r.senderId);
        this.showAlertView(r.errorCode, r.senderId);
      }
  }, "onAcceptFriendResult");
  onHabboSearchResult = __name((e) => {
    let t = ClassUtils.getParserAs(e, HabboSearchResultMessageParser);
    if (t != null) {
      this._searchResults.searchReceived(t.friends, t.others);
      this._view?.refresh("search");
    }
  }, "onHabboSearchResult");
  onMessengerError = __name((e) => {
    let r = ClassUtils.asType(e, MessengerErrorEvent)?.getParser() ?? null;
    if (r != null) {
      this.showAlertView(r.errorCode, r.clientMessageId);
    }
  }, "onMessengerError");
  onRoomInviteError = __name((e) => {
    let r = ClassUtils.asType(e, RoomInviteErrorEvent)?.getParser() ?? null;
    if (r != null) {
      this.simpleAlert(
        "${friendlist.alert.title}",
        `Received room invite error: errorCode: ${r.errorCode}, recipients: ${Util.arrayToString(r.failedRecipients)}`,
      );
    }
  }, "onRoomInviteError");
  onFriendListUpdate = __name((e) => {
    this._categories.onFriendListUpdate(e);
    this._view?.refresh("friendListUpdate");
  }, "onFriendListUpdate");
  onFollowFriendFailed = __name((e) => {
    let r = ClassUtils.asType(e, FollowFriendFailedEvent)?.getParser() ?? null;
    if (r != null) {
      this.simpleAlert("${friendlist.alert.title}", this.getFollowFriendErrorText(r.errorCode));
    }
  }, "onFollowFriendFailed");
  handleAuthenticated = __name((e) => {
    this.requestMessengerInit();
  }, "handleAuthenticated");
  onUserRights = __name((e) => {
    if (this._sessionData == null || this._friendRequests == null) return;
    let t = this._sessionData.hasVip || this._sessionData.hasClub ? this._friendRequests.clubLimit : 0;
    if (t > this._friendRequests.limit) {
      this._friendRequests.limit = t;
    }
  }, "onUserRights");
  requestMessengerInit() {
    if (this._messengerInitRequested || this._messengerInitialized) return;
    let e = this._communication?.connection ?? null;
    if (!(e == null || !e.connected)) {
      if (e.send(new MessengerInitMessageComposer())) {
        this._messengerInitRequested = true;
      }
    }
  }
  showAlertView(e, t = 0) {
    let r =
      e === 1
        ? "${friendlist.error.friendlistownlimit}"
        : e === 2
          ? "${friendlist.error.friendlistlimitofrequester}"
          : e === 3
            ? "${friendlist.error.friend_requests_disabled}"
            : e === 4
              ? "${friendlist.error.requestnotfound}"
              : e === 7
                ? "${friendlist.error.blocked_by_them}"
                : e === 8
                  ? "${friendlist.error.blocked_by_you}"
                  : `Received messenger error: msg: ${t}, errorCode: ${e}`;
    this.simpleAlert("${friendlist.alert.title}", r);
  }
  getFollowFriendErrorText(e) {
    return e === 0
      ? "${friendlist.followerror.notfriend}"
      : e === 1
        ? "${friendlist.followerror.offline}"
        : e === 2
          ? "${friendlist.followerror.hotelview}"
          : e === 3
            ? "${friendlist.followerror.prevented}"
            : `Unknown follow friend error ${e}`;
  }
  trackFriendListEvent(e) {
    this.events.dispatchEvent?.(new FlashEvent(e));
  }
  avatarImageReady(e) {
    if (!this.disposed)
      for (let t of this._categories.getAllFriends().values()) {
        if (t.disposed || t.figure !== e) continue;
        t.face = t.isGroupFriend() ? this.getSmallGroupBadgeBitmap(t.figure) : this.getAvatarFaceBitmap(t.figure);
        let r = t.view?.getChildByName(HabboFriendList.AVATAR_FACE_NAME);
        if (t.face != null && r?.bitmap != null) {
          r.bitmap.fillRect(r.bitmap.rect, 0);
          r.bitmap.copyPixels(t.face, t.face.rect, new FlashPoint(0, 0), null, null, true);
          r.invalidate();
        }
      }
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2)) {
      if (t[1] === "open") {
        this.openFriendList();
        return;
      }
      if (t[1] === "openchat" && t.length >= 3 && this._messenger != null) {
        let r = t[2].split(":");
        if (r.length < 2) return;
        let a = Number(r[0]) === this._avatarId ? Number(r[1]) : Number(r[0]);
        if (a > 0) {
          this.openFriendList();
          this._messenger.startConversation(a);
        }
      }
    }
  }
};
