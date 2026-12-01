var HabboFriendBarView = class HabboFriendBarView extends AbstractView {
  static {
    __name(this, "HabboFriendBarView");
  }
  static WINDOW_CONTEXT_LAYER = 1;
  static TAB_WIDTH = 127;
  static MIN_TABS_VISIBLE = 3;
  static MAIN_WINDOW_RESOURCE = "new_bar_xml";
  static TOGGLE_WINDOW_RESOURCE = "toggle_xml";
  static USE_TOGGLE_WINDOW = false;
  static LIST = "list";
  static TOOLS = "friendtools";
  static HEADER = "header";
  static CANVAS = "canvas";
  static PIECES = "pieces";
  static ICON_ALL_FRIENDS = "icon_all_friends";
  static ICON_FIND_FRIENDS = "icon_find_friends";
  static BUTTON_COLLAPSE_LEFT = "collapse_left";
  static BUTTON_COLLAPSE_RIGHT = "collapse_right";
  static BUTTON_LEFT_PAGE = "button_left_page";
  static BUTTON_RIGHT_PAGE = "button_right_page";
  static BUTTON_SCROLL_LEFT = "button_left";
  static BUTTON_SCROLL_RIGHT = "button_right";
  static BUTTON_LEFT_END = "button_left_end";
  static BUTTON_RIGHT_END = "button_right_end";
  static BUTTON_OPEN = "button_open";
  static BUTTON_CLOSE = "button_close";
  static BORDER = "border";
  static LINK_FRIEND_LIST = "link_friendlist";
  static COLLAPSED_MARGIN = 150;
  static NEW_BAR_BOTTOM_OFFSET = 1;
  static NEW_BAR_RIGHT_MARGIN = 16;
  static COLLAPSE_ANIMATION_DURATION_MS = 140;
  static COLLAPSE_ANIMATION_FPS = 60;
  _friendBarWindow = null;
  _friendRequestCounter = null;
  _toggleWindow = null;
  _visibleTabs = [];
  _selectedTab = null;
  _selectedFriendId = -1;
  _startIndex = 0;
  _textCropper;
  _messengerIcon = null;
  _openMessengerTab = null;
  _showFindFriendsTab = true;
  _removeDimmerTimer = null;
  _collapsed = false;
  _collapseRightButton = null;
  _collapseLeftButton = null;
  _startingInit = false;
  _separatorLine = null;
  _timer = null;
  _collapseAnimationTimer = null;
  _collapseAnimationElapsedMs = 0;
  _collapseAnimationStartX = 0;
  _collapseAnimationTargetX = 0;
  _collapseAnimationStartWidth = 0;
  _collapseAnimationTargetWidth = 0;
  _collapseAnimationStartReservedWidth = 0;
  _collapseAnimationTargetReservedWidth = 0;
  _currentFriendBarWidth = 0;
  _notifyMessengerOnStartup = false;
  onRefreshView = null;
  onFindFriendsNotification = null;
  onFriendRequestUpdate = null;
  onNewInstantMessage = null;
  _friendNotificationListener = null;
  onRefreshMessengerConversations = null;
  _sessionDataPreferencesListener = null;
  constructor(e, t, r) {
    super(e, t, r);
    this._textCropper = new TextCropper();
  }
  get friendBarWidth() {
    return this._friendBarWindow == null ? 0 : this._currentFriendBarWidth;
  }
  get linkPattern() {
    return "friendbar/";
  }
  get visible() {
    return this._friendBarWindow != null && this._friendBarWindow.visible;
  }
  set visible(e) {
    if (this._friendBarWindow != null) {
      this._friendBarWindow.visible = e;
      this._friendBarWindow.activate();
    }
    if (this._toggleWindow != null) {
      this._toggleWindow.visible = !e;
      if (this._friendBarWindow != null) {
        this._toggleWindow.x = this._friendBarWindow.x;
        this._toggleWindow.y = this._friendBarWindow.y;
        this._toggleWindow.activate();
      }
    }
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboFriendList(), (e) => {
        this._friendList = e;
      }),
      new ComponentDependency(new IIDHabboFriendBarData(), (e) => {
        this._friendBarData = e;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (e) => {
        this._toolbar = e;
      }),
      new ComponentDependency(new IIDHabboGameManager(), (e) => {
        this._gameManager = e;
      }),
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker(this);
    this.onRefreshView ??= (e) => {
      this.handleRefreshView(e);
    };
    this.onFindFriendsNotification ??= (e) => {
      this.handleFindFriendsNotification(e);
    };
    this.onFriendRequestUpdate ??= (e) => {
      this.handleFriendRequestUpdate(e);
    };
    this.onNewInstantMessage ??= (e) => {
      this.handleNewInstantMessage(e);
    };
    this._friendNotificationListener ??= (e) => {
      this.onFriendNotification(e);
    };
    this.onRefreshMessengerConversations ??= (e) => {
      this.handleRefreshMessengerConversations(e);
    };
    this._sessionDataPreferencesListener ??= (e) => {
      this.onSessionDataPreferences(e);
    };
    this._friendBarData?.events.addEventListener?.(FriendBarUpdateEvent.FRIEND_LIST_UPDATED, this.onRefreshView);
    this._friendBarData?.events.addEventListener?.(FindFriendsNotificationEvent.TYPE, this.onFindFriendsNotification);
    this._friendBarData?.events.addEventListener?.(
      FriendRequestUpdateEvent.FRIEND_REQUEST_UPDATE,
      this.onFriendRequestUpdate,
    );
    this._friendBarData?.events.addEventListener?.(NewMessageEvent.NEW_INSTANT_MESSAGE, this.onNewInstantMessage);
    this._friendBarData?.events.addEventListener?.(
      NotificationEvent.FRIEND_NOTIFICATION_EVENT,
      this._friendNotificationListener,
    );
    this._friendBarData?.events.addEventListener?.(
      ActiveConversationsCountEvent.ACTIVE_MESSENGER_CONVERSATION_EVENT,
      this.onRefreshMessengerConversations,
    );
    this._sessionDataManager?.events.addEventListener?.(
      SessionDataPreferencesEvent.UPDATED,
      this._sessionDataPreferencesListener,
    );
  }
  dispose() {
    if (!this.disposed) {
      for (
        this._timer?.removeEventListener?.(TimerEvent.TIMER, this.onTimerEvent),
          this._timer?.stop(),
          this._timer = null,
          this._collapseAnimationTimer?.removeEventListener?.(TimerEvent.TIMER, this.onCollapseAnimationTimer),
          this._collapseAnimationTimer?.stop(),
          this._collapseAnimationTimer = null,
          this._removeDimmerTimer?.removeEventListener?.(TimerEvent.TIMER_COMPLETE, this.onRemoveDimmer),
          this._removeDimmerTimer = null,
          this._toggleWindow?.dispose(),
          this._toggleWindow = null,
          this._friendBarWindow?.dispose(),
          this._friendBarWindow = null,
          this._friendRequestCounter?.dispose(),
          this._friendRequestCounter = null;
        this._visibleTabs.length > 0;
      )
        this._visibleTabs.pop()?.dispose();
      if (this.onRefreshView != null) {
        this._friendBarData?.events.removeEventListener?.(FriendBarUpdateEvent.FRIEND_LIST_UPDATED, this.onRefreshView);
      }
      if (this.onFindFriendsNotification != null) {
        this._friendBarData?.events.removeEventListener?.(
          FindFriendsNotificationEvent.TYPE,
          this.onFindFriendsNotification,
        );
      }
      if (this.onFriendRequestUpdate != null) {
        this._friendBarData?.events.removeEventListener?.(
          FriendRequestUpdateEvent.FRIEND_REQUEST_UPDATE,
          this.onFriendRequestUpdate,
        );
      }
      if (this.onNewInstantMessage != null) {
        this._friendBarData?.events.removeEventListener?.(
          NewMessageEvent.NEW_INSTANT_MESSAGE,
          this.onNewInstantMessage,
        );
      }
      if (this._friendNotificationListener != null) {
        this._friendBarData?.events.removeEventListener?.(
          NotificationEvent.FRIEND_NOTIFICATION_EVENT,
          this._friendNotificationListener,
        );
      }
      if (this.onRefreshMessengerConversations != null) {
        this._friendBarData?.events.removeEventListener?.(
          ActiveConversationsCountEvent.ACTIVE_MESSENGER_CONVERSATION_EVENT,
          this.onRefreshMessengerConversations,
        );
      }
      if (this._sessionDataPreferencesListener != null) {
        this._sessionDataManager?.events.removeEventListener?.(
          SessionDataPreferencesEvent.UPDATED,
          this._sessionDataPreferencesListener,
        );
      }
      this._windowManager
        ?.getWindowContext(HabboFriendBarView.WINDOW_CONTEXT_LAYER)
        ?.getDesktopWindow()
        .removeEventListener?.(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
      this.context.removeLinkEventTracker(this);
      this._textCropper?.dispose();
      this._textCropper = null;
      super.dispose();
    }
  }
  setMessengerIconNotify(e) {
    if (this._messengerIcon != null) {
      this.notifyMessenger(e);
    }
  }
  setFindFriendsNotify(e) {}
  selectTab(e, t) {
    if (!e.selected) {
      this._selectedTab?.deselect(true);
      e.select(t);
      this._selectedTab = e;
      if (e instanceof NewFriendEntityTab) {
        this._selectedFriendId = e.friend?.id ?? -1;
      }
    }
    if (t && e instanceof NewFriendEntityTab && e.friend != null) {
      this.context.events.dispatchEvent?.(new FriendBarSelectionEvent(e.friend.id, e.friend.name));
    }
  }
  deSelect(e) {
    if (this._selectedTab != null) {
      this._selectedTab.deselect(e);
      this._selectedTab = null;
      this._selectedFriendId = -1;
    }
  }
  getAvatarFaceBitmap(e) {
    let t = null;
    if (this._avatarManager != null) {
      let r = this._avatarManager.createAvatarImage(e, AvatarScaleType.LARGE, null, this);
      if (r != null) {
        t = HabboFaceFocuser.focusUserFace(r, AvatarSetType.HEAD, 2, 1);
        r.dispose();
      }
    }
    return t;
  }
  getGroupIconBitmap(e) {
    return this._sessionDataManager?.getGroupBadgeImage(e) ?? null;
  }
  avatarImageReady(e) {
    if (this._friendBarWindow == null || this._friendBarData == null) return;
    let t = this._friendBarWindow.findChildByName(HabboFriendBarView.LIST);
    for (let r = 0; r < this._friendBarData.numFriends; r++) {
      let a = this._friendBarData.getFriendAt(r);
      if (a != null && a.figure === e) {
        let s = a.id > 0 ? this.getAvatarFaceBitmap(a.figure) : this.getGroupIconBitmap(a.figure);
        let f = t
          ?.getListItemByID(a.id)
          ?.getChildByName(HabboFriendBarView.PIECES)
          ?.getListItemByName(HabboFriendBarView.HEADER)
          ?.findChildByName(HabboFriendBarView.CANVAS);
        if (s != null && f != null) {
          f.bitmap = s;
          f.width = s.width;
          f.height = s.height;
        }
        return;
      }
    }
    for (let r of this._friendBarData.getFriendRequestList())
      if (r.figure === e) {
        let a = this.getAvatarFaceBitmap(e);
        if (a == null) return;
        for (let s of this._visibleTabs) {
          if (s instanceof FriendRequestTab) {
            s.avatarImageReady(r, a);
            return;
          }
          if (s instanceof NewFriendRequestTab) {
            s.avatarImageReady(r, a);
            return;
          }
          if (s instanceof FriendRequestsTab) {
            s.avatarImageReady(r, a);
            return;
          }
        }
      }
  }
  getIconLocation(e) {
    return this._friendBarWindow?.findChildByName(e);
  }
  removeMessengerNotifications() {
    for (let e of this._visibleTabs)
      if (e instanceof FriendEntityTab) {
        e.removeNotificationToken(FriendNotification.TYPE_MESSENGER, true);
      }
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2 || this._friendBarData == null))
      switch (t[1]) {
        case "findfriends":
          this._friendBarData.findNewFriends();
          break;
        case "user":
          if (t.length > 2) {
            this._friendBarData.showProfileByName(t[2]);
          }
          break;
        default:
      }
  }
  populate() {
    if (this._friendBarWindow == null || this._friendBarData == null) return;
    let e = this._friendBarWindow.findChildByName(HabboFriendBarView.LIST);
    if (e == null) return;
    let t = this._selectedFriendId;
    this.deSelect(false);
    e.autoArrangeItems = false;
    for (let f = e.numListItems; f > 0; f--) e.removeListItemAt(f - 1);
    for (; this._visibleTabs.length > 0;) this._visibleTabs.pop()?.recycle();
    this.updateFriendRequestCounter(this._friendBarData.numFriendRequests);
    let r = this._friendBarData.numFriends;
    let a = 0;
    let s = this.maxNumOfTabsVisible;
    let o = r + (this._showFindFriendsTab ? 1 : 0) + (a > 0 ? 1 : 0);
    let d = Math.min(s, o);
    if (this._startIndex + d > o) {
      this._startIndex = Math.max(0, this._startIndex - (this._startIndex + d - o));
    }
    let c = this._startIndex;
    if (a > 0)
      if (this._startIndex === 0 && this._visibleTabs.length < s) {
        if (a === 1) {
          let f = this._friendBarData.getFriendRequestAt(0);
          if (f != null) {
            let l = NewFriendRequestTab.allocate(f);
            this._visibleTabs.push(l);
            if (l.window != null) {
              e.addListItem(l.window);
            }
          }
        } else {
          let f = FriendRequestsTab.allocate(this._friendBarData.getFriendRequestList());
          this._visibleTabs.push(f);
          if (f.window != null) {
            e.addListItem(f.window);
          }
        }
      } else c--;
    for (let f = c; f < r + c && !(f >= r || this._visibleTabs.length >= s); f++) {
      let l = this._friendBarData.getFriendAt(f);
      if (l != null && l.id > 0) {
        let b = NewFriendEntityTab.allocate(l);
        this._visibleTabs.push(b);
        if (b.window != null) {
          e.addListItem(b.window);
        }
      }
    }
    if (this._showFindFriendsTab) {
      let f = this.getNumberOfFindFriendsTabs(s);
      for (o = r + f + (a > 0 ? 1 : 0); f-- > 0;) {
        let l = AddFriendsTab.allocate();
        this._visibleTabs.push(l);
        if (l.window != null) {
          e.addListItem(l.window);
        }
      }
    }
    e.autoArrangeItems = true;
    if (t > -1) {
      this.selectFriendEntity(t);
    }
    this.setCollapseButtonVisibility();
    this.toggleArrowButtons(
      this._visibleTabs.length < o && o > 0,
      this._startIndex !== 0,
      this._startIndex + this._visibleTabs.length < o,
    );
    if (!this._startingInit) {
      this._startingInit = true;
      this.resizeAndPopulate(false);
      this.resizeAndPopulate(true);
    }
  }
  selectFriendEntity(e) {
    if (this._selectedFriendId === e) return;
    let t = this.getFriendEntityTabByID(e);
    if (t != null) {
      this.selectTab(t, false);
      this._selectedFriendId = e;
    }
  }
  get maxNumOfTabsVisible() {
    if (this._friendBarWindow == null) return 0;
    let e = this._friendBarWindow.findChildByName(HabboFriendBarView.LIST);
    let t = this._friendBarWindow.findChildByName(HabboFriendBarView.TOOLS);
    return e == null || t == null
      ? 0
      : Math.trunc(
          (this._friendBarWindow.width - t.width - HabboFriendBarView.NEW_BAR_RIGHT_MARGIN) /
            (HabboFriendBarView.TAB_WIDTH + e.spacing),
        );
  }
  get numFriendEntityTabsVisible() {
    let e = 0;
    for (let t of this._visibleTabs)
      if (t instanceof FriendEntityTab) {
        e++;
      }
    for (let t of this._visibleTabs)
      if (t instanceof FriendEntityTab) {
        e++;
      }
    return e;
  }
  getFriendEntityTabByID(e) {
    for (let t of this._visibleTabs) if (t instanceof NewFriendEntityTab && t.friend?.id === e) return t;
    return null;
  }
  isUserInterfaceReady() {
    return this._friendBarWindow != null && !this._friendBarWindow.disposed;
  }
  getNumberOfFindFriendsTabs(e) {
    if (this._visibleTabs.length >= e) return 0;
    let t = 1;
    if (this._visibleTabs.length + t < HabboFriendBarView.MIN_TABS_VISIBLE) {
      t = Math.min(e - this._visibleTabs.length, HabboFriendBarView.MIN_TABS_VISIBLE - this._visibleTabs.length);
    }
    return t;
  }
  buildUserInterface() {
    if (
      this._friendBarData == null ||
      this._gameManager == null ||
      this._friendList == null ||
      this._windowManager == null ||
      this._localizationManager == null ||
      this._textCropper == null ||
      this._tracking == null ||
      this._avatarManager == null
    )
      return;
    Tab.DATA = this._friendBarData;
    Tab.GAMES = this._gameManager;
    Tab.FRIENDS = this._friendList;
    Tab.VIEW = this;
    Tab.ASSETS = this.assets;
    Tab.WINDOWING = this._windowManager;
    Tab.LOCALIZATION = this._localizationManager;
    Tab.CROPPER = this._textCropper;
    Tab.TRACKING = this._tracking;
    Tab.AVATAR_RENDER_MANAGER = this._avatarManager;
    Token.WINDOWING = this._windowManager;
    Token.ASSETS = this.assets;
    Token.GAMES = this._gameManager;
    let e = this.assets.getAssetByName(HabboFriendBarView.MAIN_WINDOW_RESOURCE);
    this._friendBarWindow = this._windowManager.buildFromXML(e?.content, HabboFriendBarView.WINDOW_CONTEXT_LAYER);
    if (this._friendBarWindow == null) return;
    if (this._friendBarWindow.parent != null) {
      this._friendBarWindow.y =
        this._friendBarWindow.parent.height - (this._friendBarWindow.height + HabboFriendBarView.NEW_BAR_BOTTOM_OFFSET);
    }
    this._friendBarWindow.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MOVE, true);
    this._friendBarWindow.procedure = this.barWindowEventProc;
    if (HabboFriendBarView.USE_TOGGLE_WINDOW) {
      let s = this.assets.getAssetByName(HabboFriendBarView.TOGGLE_WINDOW_RESOURCE);
      this._toggleWindow = this._windowManager.buildFromXML(s?.content, HabboFriendBarView.WINDOW_CONTEXT_LAYER);
    }
    if (RoomEnterEffect.isRunning()) {
      this.addDimmerToFriendBar();
    }
    let t = this._friendBarWindow.findChildByName(HabboFriendBarView.TOOLS);
    this._separatorLine = t?.getChildByName("line");
    this._messengerIcon = t?.findChildByName("icon_messenger");
    this._messengerIcon?.addEventListener(WindowMouseEvent.CLICK, this.onOpenMessenger);
    if (this._messengerIcon != null) {
      this._messengerIcon.visible = false;
    }
    t?.findChildByName(HabboFriendBarView.ICON_ALL_FRIENDS)?.addEventListener(
      WindowMouseEvent.CLICK,
      this.onOpenFriendsList,
    );
    t?.findChildByName(HabboFriendBarView.ICON_FIND_FRIENDS)?.addEventListener(
      WindowMouseEvent.CLICK,
      this.onOpenSearchFriends,
    );
    this._collapseLeftButton = this._friendBarWindow.findChildByName(HabboFriendBarView.BUTTON_COLLAPSE_LEFT);
    this._collapseLeftButton?.addEventListener(WindowMouseEvent.CLICK, this.onCollapseFriendList);
    this._collapseRightButton = this._friendBarWindow.findChildByName(HabboFriendBarView.BUTTON_COLLAPSE_RIGHT);
    this._collapseRightButton?.addEventListener(WindowMouseEvent.CLICK, this.onCollapseFriendList);
    this._windowManager
      .getWindowContext(HabboFriendBarView.WINDOW_CONTEXT_LAYER)
      ?.getDesktopWindow()
      .addEventListener?.(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
    this.populate();
    if (this._collapseAnimationTimer == null) {
      this._collapseAnimationTimer = new Timer(1e3 / HabboFriendBarView.COLLAPSE_ANIMATION_FPS);
      this._collapseAnimationTimer.addEventListener?.(TimerEvent.TIMER, this.onCollapseAnimationTimer);
    }
    if (this._notifyMessengerOnStartup) {
      this.notifyMessenger(true);
    }
  }
  addDimmerToFriendBar() {
    if (this._windowManager == null || this._friendBarWindow == null) return;
    let e = this._windowManager.createWindow(
      "bar_dimmer",
      "",
      HabboWindowType.BORDER,
      HabboWindowStyle.BLACK,
      HabboWindowParam.RELATIVE_HORIZONTAL_SCALE_STRECH |
        HabboWindowParam.RELATIVE_VERTICAL_SCALE_STRECH |
        HabboWindowParam.INPUT_EVENT_PROCESSOR,
      new FlashRectangle(0, 0, this._friendBarWindow.width, this._friendBarWindow.height),
      null,
      0,
    );
    if (e != null) {
      e.color = 0;
      e.blend = 0.3;
      this._friendBarWindow.addChild(e);
      if (this._removeDimmerTimer == null) {
        this._removeDimmerTimer = new Timer(RoomEnterEffect.totalRunningTime, 1);
        this._removeDimmerTimer.addEventListener?.(TimerEvent.TIMER_COMPLETE, this.onRemoveDimmer);
        this._removeDimmerTimer.start();
      }
    }
  }
  notifyMessenger(e) {
    if (this._messengerIcon == null) return;
    let t = this._messengerIcon.getChildByName("icon");
    let r = this._messengerIcon.getChildByName("icon_1");
    if (e) {
      if (this._timer == null) {
        if (t != null) {
          t.visible = false;
        }
        if (r != null) {
          r.visible = true;
        }
        this._timer = new Timer(500, 0);
        this._timer.addEventListener?.(TimerEvent.TIMER, this.onTimerEvent);
        this._timer.start();
      }
    } else {
      this._timer?.removeEventListener?.(TimerEvent.TIMER, this.onTimerEvent);
      this._timer?.stop();
      this._timer = null;
      if (t != null) {
        t.visible = true;
      }
      if (r != null) {
        r.visible = false;
      }
      let a = this._messengerIcon.getChildByName("icon_2");
      if (a != null) {
        a.visible = false;
      }
    }
  }
  setCollapseButtonVisibility() {
    if (this._collapseLeftButton != null) {
      this._collapseLeftButton.visible = this._collapsed;
    }
    if (this._collapseRightButton != null) {
      this._collapseRightButton.visible = !this._collapsed;
    }
  }
  getReservedFriendBarWidth() {
    return this._friendBarWindow == null
      ? 0
      : this._collapsed
        ? HabboFriendBarView.COLLAPSED_MARGIN
        : this._friendBarWindow.width;
  }
  dispatchFriendBarResize() {
    this.events.dispatchEvent?.(new FriendBarResizeEvent());
  }
  applyCollapseAnimationFrame(e, t, r) {
    if (this._friendBarWindow != null) {
      this._friendBarWindow.x = e;
      this._friendBarWindow.width = t;
      this._currentFriendBarWidth = r;
      this._friendBarWindow.invalidate();
      this.dispatchFriendBarResize();
    }
  }
  startCollapseAnimation(e, t, r, a, s, o) {
    if (this._collapseAnimationTimer == null) {
      this.applyCollapseAnimationFrame(t, a, o);
      return;
    }
    this._collapseAnimationTimer.reset();
    this._collapseAnimationElapsedMs = 0;
    this._collapseAnimationStartX = e;
    this._collapseAnimationTargetX = t;
    this._collapseAnimationStartWidth = r;
    this._collapseAnimationTargetWidth = a;
    this._collapseAnimationStartReservedWidth = s;
    this._collapseAnimationTargetReservedWidth = o;
    this.applyCollapseAnimationFrame(e, r, s);
    this._collapseAnimationTimer.start();
  }
  toggleCollapsedState() {
    this.setCollapsedState(!this._collapsed, true, true);
  }
  setCollapsedState(e, t, r) {
    if (this._collapsed === e) return;
    let a = this._friendBarWindow?.x ?? 0;
    let s = this._friendBarWindow?.width ?? 0;
    let o = this._currentFriendBarWidth;
    this._collapsed = e;
    if (t) {
      this._sessionDataManager?.setFriendBarState(!this._collapsed);
    }
    this._collapseAnimationTimer?.stop();
    this.deSelect(true);
    this.resizeAndPopulate(true);
    this.setCollapseButtonVisibility();
    if (!this._collapsed) {
      this.resizeAndPopulate(true);
    }
    let d = this._friendBarWindow?.x ?? 0;
    let c = this._friendBarWindow?.width ?? 0;
    let f = this.getReservedFriendBarWidth();
    if (r) {
      this.startCollapseAnimation(a, d, s, c, o, f);
    } else {
      this.applyCollapseAnimationFrame(d, c, f);
    }
  }
  toggleArrowButtons(e, t, r) {
    if (this._friendBarWindow == null) return;
    let a = this._friendBarWindow.findChildByName(HabboFriendBarView.BUTTON_LEFT_PAGE);
    let s = this._friendBarWindow.findChildByName(HabboFriendBarView.BUTTON_RIGHT_PAGE);
    if (a != null) {
      a.visible = e;
      if (t) {
        a.enable();
      } else {
        a.disable();
      }
      a.blend = t ? 1 : 0.2;
    }
    if (s != null) {
      s.visible = e;
      if (r) {
        s.enable();
      } else {
        s.disable();
      }
      s.blend = r ? 1 : 0.2;
    }
    this.arrangeWindows();
  }
  resizeAndPopulate(e = false) {
    if (this.disposed || this._friendBarWindow == null || this._toolbar == null) return;
    let t = this._toolbar.getRect();
    this._friendBarWindow.width =
      this._friendBarWindow.parent != null ? this._friendBarWindow.parent.width - t.right : this._friendBarWindow.width;
    if (this._separatorLine != null) {
      this._separatorLine.visible = !this._collapsed;
    }
    if (!e && this._friendBarData != null) {
      let r = this.maxNumOfTabsVisible;
      if (
        r < this._visibleTabs.length ||
        (r > this._visibleTabs.length &&
          (this._visibleTabs.length < HabboFriendBarView.MIN_TABS_VISIBLE ||
            this._visibleTabs.length < this._friendBarData.numFriends + (this._showFindFriendsTab ? 1 : 0) ||
            this.numFriendEntityTabsVisible < this._friendBarData.numFriends))
      ) {
        e = true;
      }
    }
    if (e) {
      this.populate();
      this.arrangeWindows();
    }
    if (this._collapsed) {
      this._friendBarWindow.x = this._friendBarWindow.desktop.width - HabboFriendBarView.COLLAPSED_MARGIN;
    } else {
      this._friendBarWindow.x = this._friendBarWindow.desktop.width - this._friendBarWindow.width;
      if (this._separatorLine != null) {
        this._separatorLine.x = 1;
      }
    }
    this._currentFriendBarWidth = this.getReservedFriendBarWidth();
  }
  arrangeWindows() {
    if (this._friendBarWindow == null) return;
    let e = 0;
    for (let t = 0; t < this._friendBarWindow.numChildren; t++) {
      let r = this._friendBarWindow.getChildAt(t);
      if (!(r == null || !r.visible)) {
        r.x = e;
        e += r.width;
      }
    }
    this._friendBarWindow.width = e;
  }
  updateFriendRequestCounter(e) {
    if (
      !(this._friendBarWindow == null || this._windowManager == null) &&
      (this._friendRequestCounter == null &&
        (this._friendRequestCounter = this._windowManager.createUnseenItemCounter()),
      this._friendRequestCounter != null)
    ) {
      let t = this._friendBarWindow.findChildByName(HabboFriendBarView.ICON_ALL_FRIENDS);
      if (t != null) {
        t.addChild(this._friendRequestCounter);
        this._friendRequestCounter.x = t.width - this._friendRequestCounter.width - 5;
        this._friendRequestCounter.y = 0;
        this._friendRequestCounter.visible = e > 0;
        if (e > 0) {
          this._friendRequestCounter.findChildByName("count").caption = e.toString();
        }
      }
    }
  }
  handleRefreshView = __name((e) => {
    if (this.isUserInterfaceReady()) {
      this.resizeAndPopulate(true);
    } else {
      this.buildUserInterface();
    }
  }, "handleRefreshView");
  handleFindFriendsNotification = __name((e) => {
    let t = e.success ? "${friendbar.find.success.title}" : "${friendbar.find.error.title}";
    let r = e.success ? "${friendbar.find.success.text}" : "${friendbar.find.error.text}";
    this._windowManager?.notify(t, r, (a) => a.dispose(), HabboAlertDialogFlag.BUTTON_OK);
  }, "handleFindFriendsNotification");
  handleFriendRequestUpdate = __name((e) => {
    if (this._friendBarData != null) {
      if (this._friendBarWindow != null) {
        this.updateFriendRequestCounter(this._friendBarData.numFriendRequests);
        this.resizeAndPopulate(true);
      } else {
        this.buildUserInterface();
      }
    }
  }, "handleFriendRequestUpdate");
  onTimerEvent = __name((e) => {
    if (this._messengerIcon == null) return;
    this._messengerIcon.visible = true;
    let t = this._messengerIcon.getChildByName("icon_1");
    let r = this._messengerIcon.getChildByName("icon_2");
    if (t != null && r != null) {
      if (t.visible) {
        t.visible = false;
        r.visible = true;
      } else {
        if (r.visible) {
          r.visible = false;
          t.visible = true;
        }
      }
    }
  }, "onTimerEvent");
  handleNewInstantMessage = __name((e) => {
    if (e.notify) {
      this._notifyMessengerOnStartup = true;
    }
    if (this._messengerIcon != null) {
      if (e.notify) {
        this.notifyMessenger(true);
      } else {
        this._messengerIcon.visible = true;
        this.notifyMessenger(false);
      }
    }
    if (this._openMessengerTab?.window != null && e.notify) {
      this._openMessengerTab.window.visible = true;
    }
  }, "handleNewInstantMessage");
  onFriendNotification = __name((e) => {
    this.getFriendEntityTabByID(e.friendId)?.addNotificationToken(e.notification);
  }, "onFriendNotification");
  handleRefreshMessengerConversations = __name((e) => {
    if (this._messengerIcon != null) {
      this._messengerIcon.visible = e.activeConversationsCount !== 0;
      this.notifyMessenger(e.hasUnread);
    }
  }, "handleRefreshMessengerConversations");
  onSessionDataPreferences = __name((e) => {
    this.setCollapsedState(!(e.uiFlags & UiFlagsEnum.FRIEND_BAR_OPEN), false, false);
  }, "onSessionDataPreferences");
  onCollapseAnimationTimer = __name((e) => {
    if (this._friendBarWindow == null || this._collapseAnimationTimer == null) return;
    this._collapseAnimationElapsedMs += this._collapseAnimationTimer.delay;
    let t = Math.min(1, this._collapseAnimationElapsedMs / HabboFriendBarView.COLLAPSE_ANIMATION_DURATION_MS);
    let r = 1 - Math.pow(1 - t, 3);
    let a = Math.round(
      this._collapseAnimationStartX + (this._collapseAnimationTargetX - this._collapseAnimationStartX) * r,
    );
    let s = Math.round(
      this._collapseAnimationStartWidth + (this._collapseAnimationTargetWidth - this._collapseAnimationStartWidth) * r,
    );
    let o = Math.round(
      this._collapseAnimationStartReservedWidth +
        (this._collapseAnimationTargetReservedWidth - this._collapseAnimationStartReservedWidth) * r,
    );
    this.applyCollapseAnimationFrame(a, s, o);
    if (t >= 1) {
      this._collapseAnimationTimer.stop();
      this.applyCollapseAnimationFrame(
        this._collapseAnimationTargetX,
        this._collapseAnimationTargetWidth,
        this._collapseAnimationTargetReservedWidth,
      );
    }
  }, "onCollapseAnimationTimer");
  barWindowEventProc = __name((e, t) => {
    if (this._friendBarData != null) {
      if (e.type === WindowMouseEvent.DOWN) {
        let r = this._startIndex;
        let a =
          this._friendBarData.numFriends +
          (this._showFindFriendsTab ? 1 : 0) +
          (this._friendBarData.numFriendRequests > 0 ? 1 : 0);
        switch (t.name) {
          case HabboFriendBarView.BUTTON_SCROLL_LEFT:
            r = Math.max(0, this._startIndex - 1);
            break;
          case HabboFriendBarView.BUTTON_LEFT_PAGE:
            r = Math.max(0, this._startIndex - this.maxNumOfTabsVisible);
            break;
          case HabboFriendBarView.BUTTON_LEFT_END:
            r = 0;
            break;
          case HabboFriendBarView.BUTTON_SCROLL_RIGHT:
            r = Math.max(0, Math.min(a - this.maxNumOfTabsVisible, this._startIndex + 1));
            break;
          case HabboFriendBarView.BUTTON_RIGHT_PAGE:
            r = Math.max(0, Math.min(a - this.maxNumOfTabsVisible, this._startIndex + this.maxNumOfTabsVisible));
            break;
          case HabboFriendBarView.BUTTON_RIGHT_END:
            r = Math.max(0, a - this.maxNumOfTabsVisible);
            break;
          case HabboFriendBarView.BUTTON_CLOSE:
            this.visible = false;
            break;
          case HabboFriendBarView.BORDER:
            this.deSelect(true);
            break;
          case HabboFriendBarView.LINK_FRIEND_LIST:
            this._friendBarData.toggleFriendList();
            break;
        }
        if (r !== this._startIndex) {
          this.deSelect(true);
          this._startIndex = r;
          this.resizeAndPopulate(true);
        }
      }
      if (e.type === WindowEvent.WINDOW_EVENT_DEACTIVATED) {
        this.deSelect(true);
      }
    }
  }, "barWindowEventProc");
  onCollapseFriendList = __name((e) => {
    this.toggleCollapsedState();
  }, "onCollapseFriendList");
  onOpenMessenger = __name((e) => {
    this._friendBarData?.toggleMessenger();
    this.notifyMessenger(false);
  }, "onOpenMessenger");
  onOpenFriendsList = __name((e) => {
    this._friendBarData?.toggleFriendList();
  }, "onOpenFriendsList");
  onOpenSearchFriends = __name((e) => {
    this._friendBarData?.openUserTextSearch();
  }, "onOpenSearchFriends");
  onRemoveDimmer = __name((e) => {
    this._removeDimmerTimer?.removeEventListener?.(TimerEvent.TIMER_COMPLETE, this.onRemoveDimmer);
    this._removeDimmerTimer = null;
    let t = this._friendBarWindow?.findChildByName("bar_dimmer");
    if (t != null && this._friendBarWindow != null && this._windowManager != null) {
      this._friendBarWindow.removeChild(t);
      this._windowManager.destroy(t);
    }
  }, "onRemoveDimmer");
  onDesktopResized = __name((e) => {
    this.resizeAndPopulate(true);
  }, "onDesktopResized");
};
