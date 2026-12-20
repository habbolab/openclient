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
  constructor(context, flags, assetLibraryCollection) {
    super(context, flags, assetLibraryCollection);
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
  set visible(visible) {
    if (this._friendBarWindow != null) {
      this._friendBarWindow.visible = visible;
      this._friendBarWindow.activate();
    }
    if (this._toggleWindow != null) {
      this._toggleWindow.visible = !visible;
      if (this._friendBarWindow != null) {
        this._toggleWindow.x = this._friendBarWindow.x;
        this._toggleWindow.y = this._friendBarWindow.y;
        this._toggleWindow.activate();
      }
    }
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboFriendList(), (friendList) => {
        this._friendList = friendList;
      }),
      new ComponentDependency(new IIDHabboFriendBarData(), (friendBarData) => {
        this._friendBarData = friendBarData;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (toolbar) => {
        this._toolbar = toolbar;
      }),
      new ComponentDependency(new IIDHabboGameManager(), (gameManager) => {
        this._gameManager = gameManager;
      }),
    ]);
  }
  initComponent() {
    this.context.addLinkEventTracker(this);
    this.onRefreshView ??= (event) => {
      this.handleRefreshView(event);
    };
    this.onFindFriendsNotification ??= (event) => {
      this.handleFindFriendsNotification(event);
    };
    this.onFriendRequestUpdate ??= (event) => {
      this.handleFriendRequestUpdate(event);
    };
    this.onNewInstantMessage ??= (event) => {
      this.handleNewInstantMessage(event);
    };
    this._friendNotificationListener ??= (event) => {
      this.onFriendNotification(event);
    };
    this.onRefreshMessengerConversations ??= (event) => {
      this.handleRefreshMessengerConversations(event);
    };
    this._sessionDataPreferencesListener ??= (event) => {
      this.onSessionDataPreferences(event);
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
  setMessengerIconNotify(notify) {
    if (this._messengerIcon != null) {
      this.notifyMessenger(notify);
    }
  }
  setFindFriendsNotify(notify) {}
  selectTab(selectedTab, animate) {
    if (!selectedTab.selected) {
      this._selectedTab?.deselect(true);
      selectedTab.select(animate);
      this._selectedTab = selectedTab;
      if (selectedTab instanceof NewFriendEntityTab) {
        this._selectedFriendId = selectedTab.friend?.id ?? -1;
      }
    }
    if (animate && selectedTab instanceof NewFriendEntityTab && selectedTab.friend != null) {
      this.context.events.dispatchEvent?.(new FriendBarSelectionEvent(selectedTab.friend.id, selectedTab.friend.name));
    }
  }
  deSelect(animate) {
    if (this._selectedTab != null) {
      this._selectedTab.deselect(animate);
      this._selectedTab = null;
      this._selectedFriendId = -1;
    }
  }
  getAvatarFaceBitmap(figure) {
    let faceBitmap = null;
    if (this._avatarManager != null) {
      let avatarImage = this._avatarManager.createAvatarImage(figure, AvatarScaleType.LARGE, null, this);
      if (avatarImage != null) {
        faceBitmap = HabboFaceFocuser.focusUserFace(avatarImage, AvatarSetType.HEAD, 2, 1);
        avatarImage.dispose();
      }
    }
    return faceBitmap;
  }
  getGroupIconBitmap(badgeCode) {
    return this._sessionDataManager?.getGroupBadgeImage(badgeCode) ?? null;
  }
  avatarImageReady(figure) {
    if (this._friendBarWindow == null || this._friendBarData == null) return;
    let friendList = this._friendBarWindow.findChildByName(HabboFriendBarView.LIST);
    for (let i = 0; i < this._friendBarData.numFriends; i++) {
      let friend = this._friendBarData.getFriendAt(i);
      if (friend != null && friend.figure === figure) {
        let avatarBitmap =
          friend.id > 0 ? this.getAvatarFaceBitmap(friend.figure) : this.getGroupIconBitmap(friend.figure);
        let faceCanvas = friendList
          ?.getListItemByID(friend.id)
          ?.getChildByName(HabboFriendBarView.PIECES)
          ?.getListItemByName(HabboFriendBarView.HEADER)
          ?.findChildByName(HabboFriendBarView.CANVAS);
        if (avatarBitmap != null && faceCanvas != null) {
          faceCanvas.bitmap = avatarBitmap;
          faceCanvas.width = avatarBitmap.width;
          faceCanvas.height = avatarBitmap.height;
        }
        return;
      }
    }
    for (let friendRequest of this._friendBarData.getFriendRequestList())
      if (friendRequest.figure === figure) {
        let avatarFaceBitmap = this.getAvatarFaceBitmap(figure);
        if (avatarFaceBitmap == null) return;
        for (let tab of this._visibleTabs) {
          if (tab instanceof FriendRequestTab) {
            tab.avatarImageReady(friendRequest, avatarFaceBitmap);
            return;
          }
          if (tab instanceof NewFriendRequestTab) {
            tab.avatarImageReady(friendRequest, avatarFaceBitmap);
            return;
          }
          if (tab instanceof FriendRequestsTab) {
            tab.avatarImageReady(friendRequest, avatarFaceBitmap);
            return;
          }
        }
      }
  }
  getIconLocation(name) {
    return this._friendBarWindow?.findChildByName(name);
  }
  removeMessengerNotifications() {
    for (let tab of this._visibleTabs)
      if (tab instanceof FriendEntityTab) {
        tab.removeNotificationToken(FriendNotification.TYPE_MESSENGER, true);
      }
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2 || this._friendBarData == null))
      switch (parts[1]) {
        case "findfriends":
          this._friendBarData.findNewFriends();
          break;
        case "user":
          if (parts.length > 2) {
            this._friendBarData.showProfileByName(parts[2]);
          }
          break;
        default:
      }
  }
  populate() {
    if (this._friendBarWindow == null || this._friendBarData == null) return;
    let friendList = this._friendBarWindow.findChildByName(HabboFriendBarView.LIST);
    if (friendList == null) return;
    let selectedFriendId = this._selectedFriendId;
    this.deSelect(false);
    friendList.autoArrangeItems = false;
    for (let i = friendList.numListItems; i > 0; i--) friendList.removeListItemAt(i - 1);
    for (; this._visibleTabs.length > 0;) this._visibleTabs.pop()?.recycle();
    this.updateFriendRequestCounter(this._friendBarData.numFriendRequests);
    let numFriends = this._friendBarData.numFriends;
    let numFriendRequests = 0;
    let maxNumOfTabsVisible = this.maxNumOfTabsVisible;
    let numTabs = numFriends + (this._showFindFriendsTab ? 1 : 0) + (numFriendRequests > 0 ? 1 : 0);
    let numTabsVisible = Math.min(maxNumOfTabsVisible, numTabs);
    if (this._startIndex + numTabsVisible > numTabs) {
      this._startIndex = Math.max(0, this._startIndex - (this._startIndex + numTabsVisible - numTabs));
    }
    let firstFriendIndex = this._startIndex;
    if (numFriendRequests > 0)
      if (this._startIndex === 0 && this._visibleTabs.length < maxNumOfTabsVisible) {
        if (numFriendRequests === 1) {
          let friendRequest = this._friendBarData.getFriendRequestAt(0);
          if (friendRequest != null) {
            let requestTab = NewFriendRequestTab.allocate(friendRequest);
            this._visibleTabs.push(requestTab);
            if (requestTab.window != null) {
              friendList.addListItem(requestTab.window);
            }
          }
        } else {
          let requestsTab = FriendRequestsTab.allocate(this._friendBarData.getFriendRequestList());
          this._visibleTabs.push(requestsTab);
          if (requestsTab.window != null) {
            friendList.addListItem(requestsTab.window);
          }
        }
      } else firstFriendIndex--;
    for (
      let friendIndex = firstFriendIndex;
      friendIndex < numFriends + firstFriendIndex &&
      !(friendIndex >= numFriends || this._visibleTabs.length >= maxNumOfTabsVisible);
      friendIndex++
    ) {
      let friend = this._friendBarData.getFriendAt(friendIndex);
      if (friend != null && friend.id > 0) {
        let friendTab = NewFriendEntityTab.allocate(friend);
        this._visibleTabs.push(friendTab);
        if (friendTab.window != null) {
          friendList.addListItem(friendTab.window);
        }
      }
    }
    if (this._showFindFriendsTab) {
      let numFindFriendsTabs = this.getNumberOfFindFriendsTabs(maxNumOfTabsVisible);
      for (numTabs = numFriends + numFindFriendsTabs + (numFriendRequests > 0 ? 1 : 0); numFindFriendsTabs-- > 0;) {
        let addFriendsTab = AddFriendsTab.allocate();
        this._visibleTabs.push(addFriendsTab);
        if (addFriendsTab.window != null) {
          friendList.addListItem(addFriendsTab.window);
        }
      }
    }
    friendList.autoArrangeItems = true;
    if (selectedFriendId > -1) {
      this.selectFriendEntity(selectedFriendId);
    }
    this.setCollapseButtonVisibility();
    this.toggleArrowButtons(
      this._visibleTabs.length < numTabs && numTabs > 0,
      this._startIndex !== 0,
      this._startIndex + this._visibleTabs.length < numTabs,
    );
    if (!this._startingInit) {
      this._startingInit = true;
      this.resizeAndPopulate(false);
      this.resizeAndPopulate(true);
    }
  }
  selectFriendEntity(selectedFriendId) {
    if (this._selectedFriendId === selectedFriendId) return;
    let friendEntityTabByID = this.getFriendEntityTabByID(selectedFriendId);
    if (friendEntityTabByID != null) {
      this.selectTab(friendEntityTabByID, false);
      this._selectedFriendId = selectedFriendId;
    }
  }
  get maxNumOfTabsVisible() {
    if (this._friendBarWindow == null) return 0;
    let friendList = this._friendBarWindow.findChildByName(HabboFriendBarView.LIST);
    let tools = this._friendBarWindow.findChildByName(HabboFriendBarView.TOOLS);
    return friendList == null || tools == null
      ? 0
      : Math.trunc(
          (this._friendBarWindow.width - tools.width - HabboFriendBarView.NEW_BAR_RIGHT_MARGIN) /
            (HabboFriendBarView.TAB_WIDTH + friendList.spacing),
        );
  }
  get numFriendEntityTabsVisible() {
    let count = 0;
    for (let tab of this._visibleTabs)
      if (tab instanceof FriendEntityTab) {
        count++;
      }
    for (let tab of this._visibleTabs)
      if (tab instanceof FriendEntityTab) {
        count++;
      }
    return count;
  }
  getFriendEntityTabByID(friendId) {
    for (let tab of this._visibleTabs) if (tab instanceof NewFriendEntityTab && tab.friend?.id === friendId) return tab;
    return null;
  }
  isUserInterfaceReady() {
    return this._friendBarWindow != null && !this._friendBarWindow.disposed;
  }
  getNumberOfFindFriendsTabs(maxTabs) {
    if (this._visibleTabs.length >= maxTabs) return 0;
    let numTabs = 1;
    if (this._visibleTabs.length + numTabs < HabboFriendBarView.MIN_TABS_VISIBLE) {
      numTabs = Math.min(
        maxTabs - this._visibleTabs.length,
        HabboFriendBarView.MIN_TABS_VISIBLE - this._visibleTabs.length,
      );
    }
    return numTabs;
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
    let mainWindowAsset = this.assets.getAssetByName(HabboFriendBarView.MAIN_WINDOW_RESOURCE);
    this._friendBarWindow = this._windowManager.buildFromXML(
      mainWindowAsset?.content,
      HabboFriendBarView.WINDOW_CONTEXT_LAYER,
    );
    if (this._friendBarWindow == null) return;
    if (this._friendBarWindow.parent != null) {
      this._friendBarWindow.y =
        this._friendBarWindow.parent.height - (this._friendBarWindow.height + HabboFriendBarView.NEW_BAR_BOTTOM_OFFSET);
    }
    this._friendBarWindow.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MOVE, true);
    this._friendBarWindow.procedure = this.barWindowEventProc;
    if (HabboFriendBarView.USE_TOGGLE_WINDOW) {
      let toggleWindowAsset = this.assets.getAssetByName(HabboFriendBarView.TOGGLE_WINDOW_RESOURCE);
      this._toggleWindow = this._windowManager.buildFromXML(
        toggleWindowAsset?.content,
        HabboFriendBarView.WINDOW_CONTEXT_LAYER,
      );
    }
    if (RoomEnterEffect.isRunning()) {
      this.addDimmerToFriendBar();
    }
    let tools = this._friendBarWindow.findChildByName(HabboFriendBarView.TOOLS);
    this._separatorLine = tools?.getChildByName("line");
    this._messengerIcon = tools?.findChildByName("icon_messenger");
    this._messengerIcon?.addEventListener(WindowMouseEvent.CLICK, this.onOpenMessenger);
    if (this._messengerIcon != null) {
      this._messengerIcon.visible = false;
    }
    tools
      ?.findChildByName(HabboFriendBarView.ICON_ALL_FRIENDS)
      ?.addEventListener(WindowMouseEvent.CLICK, this.onOpenFriendsList);
    tools
      ?.findChildByName(HabboFriendBarView.ICON_FIND_FRIENDS)
      ?.addEventListener(WindowMouseEvent.CLICK, this.onOpenSearchFriends);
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
    let window = this._windowManager.createWindow(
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
    if (window != null) {
      window.color = 0;
      window.blend = 0.3;
      this._friendBarWindow.addChild(window);
      if (this._removeDimmerTimer == null) {
        this._removeDimmerTimer = new Timer(RoomEnterEffect.totalRunningTime, 1);
        this._removeDimmerTimer.addEventListener?.(TimerEvent.TIMER_COMPLETE, this.onRemoveDimmer);
        this._removeDimmerTimer.start();
      }
    }
  }
  notifyMessenger(notify) {
    if (this._messengerIcon == null) return;
    let icon = this._messengerIcon.getChildByName("icon");
    let icon1 = this._messengerIcon.getChildByName("icon_1");
    if (notify) {
      if (this._timer == null) {
        if (icon != null) {
          icon.visible = false;
        }
        if (icon1 != null) {
          icon1.visible = true;
        }
        this._timer = new Timer(500, 0);
        this._timer.addEventListener?.(TimerEvent.TIMER, this.onTimerEvent);
        this._timer.start();
      }
    } else {
      this._timer?.removeEventListener?.(TimerEvent.TIMER, this.onTimerEvent);
      this._timer?.stop();
      this._timer = null;
      if (icon != null) {
        icon.visible = true;
      }
      if (icon1 != null) {
        icon1.visible = false;
      }
      let icon2 = this._messengerIcon.getChildByName("icon_2");
      if (icon2 != null) {
        icon2.visible = false;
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
  applyCollapseAnimationFrame(x, width, currentFriendBarWidth) {
    if (this._friendBarWindow != null) {
      this._friendBarWindow.x = x;
      this._friendBarWindow.width = width;
      this._currentFriendBarWidth = currentFriendBarWidth;
      this._friendBarWindow.invalidate();
      this.dispatchFriendBarResize();
    }
  }
  startCollapseAnimation(
    collapseAnimationStartX,
    collapseAnimationTargetX,
    collapseAnimationStartWidth,
    collapseAnimationTargetWidth,
    collapseAnimationStartReservedWidth,
    collapseAnimationTargetReservedWidth,
  ) {
    if (this._collapseAnimationTimer == null) {
      this.applyCollapseAnimationFrame(
        collapseAnimationTargetX,
        collapseAnimationTargetWidth,
        collapseAnimationTargetReservedWidth,
      );
      return;
    }
    this._collapseAnimationTimer.reset();
    this._collapseAnimationElapsedMs = 0;
    this._collapseAnimationStartX = collapseAnimationStartX;
    this._collapseAnimationTargetX = collapseAnimationTargetX;
    this._collapseAnimationStartWidth = collapseAnimationStartWidth;
    this._collapseAnimationTargetWidth = collapseAnimationTargetWidth;
    this._collapseAnimationStartReservedWidth = collapseAnimationStartReservedWidth;
    this._collapseAnimationTargetReservedWidth = collapseAnimationTargetReservedWidth;
    this.applyCollapseAnimationFrame(
      collapseAnimationStartX,
      collapseAnimationStartWidth,
      collapseAnimationStartReservedWidth,
    );
    this._collapseAnimationTimer.start();
  }
  toggleCollapsedState() {
    this.setCollapsedState(!this._collapsed, true, true);
  }
  setCollapsedState(collapsed, saveState, animate) {
    if (this._collapsed === collapsed) return;
    let startX = this._friendBarWindow?.x ?? 0;
    let width = this._friendBarWindow?.width ?? 0;
    let currentFriendBarWidth = this._currentFriendBarWidth;
    this._collapsed = collapsed;
    if (saveState) {
      this._sessionDataManager?.setFriendBarState(!this._collapsed);
    }
    this._collapseAnimationTimer?.stop();
    this.deSelect(true);
    this.resizeAndPopulate(true);
    this.setCollapseButtonVisibility();
    if (!this._collapsed) {
      this.resizeAndPopulate(true);
    }
    let targetX = this._friendBarWindow?.x ?? 0;
    let targetWidth = this._friendBarWindow?.width ?? 0;
    let reservedFriendBarWidth = this.getReservedFriendBarWidth();
    if (animate) {
      this.startCollapseAnimation(startX, targetX, width, targetWidth, currentFriendBarWidth, reservedFriendBarWidth);
    } else {
      this.applyCollapseAnimationFrame(targetX, targetWidth, reservedFriendBarWidth);
    }
  }
  toggleArrowButtons(visible, leftEnabled, rightEnabled) {
    if (this._friendBarWindow == null) return;
    let leftButton = this._friendBarWindow.findChildByName(HabboFriendBarView.BUTTON_LEFT_PAGE);
    let rightButton = this._friendBarWindow.findChildByName(HabboFriendBarView.BUTTON_RIGHT_PAGE);
    if (leftButton != null) {
      leftButton.visible = visible;
      if (leftEnabled) {
        leftButton.enable();
      } else {
        leftButton.disable();
      }
      leftButton.blend = leftEnabled ? 1 : 0.2;
    }
    if (rightButton != null) {
      rightButton.visible = visible;
      if (rightEnabled) {
        rightButton.enable();
      } else {
        rightButton.disable();
      }
      rightButton.blend = rightEnabled ? 1 : 0.2;
    }
    this.arrangeWindows();
  }
  resizeAndPopulate(forcePopulate = false) {
    if (this.disposed || this._friendBarWindow == null || this._toolbar == null) return;
    let rect = this._toolbar.getRect();
    this._friendBarWindow.width =
      this._friendBarWindow.parent != null
        ? this._friendBarWindow.parent.width - rect.right
        : this._friendBarWindow.width;
    if (this._separatorLine != null) {
      this._separatorLine.visible = !this._collapsed;
    }
    if (!forcePopulate && this._friendBarData != null) {
      let maxNumOfTabsVisible = this.maxNumOfTabsVisible;
      if (
        maxNumOfTabsVisible < this._visibleTabs.length ||
        (maxNumOfTabsVisible > this._visibleTabs.length &&
          (this._visibleTabs.length < HabboFriendBarView.MIN_TABS_VISIBLE ||
            this._visibleTabs.length < this._friendBarData.numFriends + (this._showFindFriendsTab ? 1 : 0) ||
            this.numFriendEntityTabsVisible < this._friendBarData.numFriends))
      ) {
        forcePopulate = true;
      }
    }
    if (forcePopulate) {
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
    let x = 0;
    for (let i = 0; i < this._friendBarWindow.numChildren; i++) {
      let child = this._friendBarWindow.getChildAt(i);
      if (!(child == null || !child.visible)) {
        child.x = x;
        x += child.width;
      }
    }
    this._friendBarWindow.width = x;
  }
  updateFriendRequestCounter(count) {
    if (
      !(this._friendBarWindow == null || this._windowManager == null) &&
      (this._friendRequestCounter == null &&
        (this._friendRequestCounter = this._windowManager.createUnseenItemCounter()),
      this._friendRequestCounter != null)
    ) {
      let allFriendsIcon = this._friendBarWindow.findChildByName(HabboFriendBarView.ICON_ALL_FRIENDS);
      if (allFriendsIcon != null) {
        allFriendsIcon.addChild(this._friendRequestCounter);
        this._friendRequestCounter.x = allFriendsIcon.width - this._friendRequestCounter.width - 5;
        this._friendRequestCounter.y = 0;
        this._friendRequestCounter.visible = count > 0;
        if (count > 0) {
          this._friendRequestCounter.findChildByName("count").caption = count.toString();
        }
      }
    }
  }
  handleRefreshView = __name((event) => {
    if (this.isUserInterfaceReady()) {
      this.resizeAndPopulate(true);
    } else {
      this.buildUserInterface();
    }
  }, "handleRefreshView");
  handleFindFriendsNotification = __name((event) => {
    let title = event.success ? "${friendbar.find.success.title}" : "${friendbar.find.error.title}";
    let text = event.success ? "${friendbar.find.success.text}" : "${friendbar.find.error.text}";
    this._windowManager?.notify(title, text, (alert) => alert.dispose(), HabboAlertDialogFlag.BUTTON_OK);
  }, "handleFindFriendsNotification");
  handleFriendRequestUpdate = __name((event) => {
    if (this._friendBarData != null) {
      if (this._friendBarWindow != null) {
        this.updateFriendRequestCounter(this._friendBarData.numFriendRequests);
        this.resizeAndPopulate(true);
      } else {
        this.buildUserInterface();
      }
    }
  }, "handleFriendRequestUpdate");
  onTimerEvent = __name((event) => {
    if (this._messengerIcon == null) return;
    this._messengerIcon.visible = true;
    let icon1 = this._messengerIcon.getChildByName("icon_1");
    let icon2 = this._messengerIcon.getChildByName("icon_2");
    if (icon1 != null && icon2 != null) {
      if (icon1.visible) {
        icon1.visible = false;
        icon2.visible = true;
      } else {
        if (icon2.visible) {
          icon2.visible = false;
          icon1.visible = true;
        }
      }
    }
  }, "onTimerEvent");
  handleNewInstantMessage = __name((event) => {
    if (event.notify) {
      this._notifyMessengerOnStartup = true;
    }
    if (this._messengerIcon != null) {
      if (event.notify) {
        this.notifyMessenger(true);
      } else {
        this._messengerIcon.visible = true;
        this.notifyMessenger(false);
      }
    }
    if (this._openMessengerTab?.window != null && event.notify) {
      this._openMessengerTab.window.visible = true;
    }
  }, "handleNewInstantMessage");
  onFriendNotification = __name((event) => {
    this.getFriendEntityTabByID(event.friendId)?.addNotificationToken(event.notification);
  }, "onFriendNotification");
  handleRefreshMessengerConversations = __name((event) => {
    if (this._messengerIcon != null) {
      this._messengerIcon.visible = event.activeConversationsCount !== 0;
      this.notifyMessenger(event.hasUnread);
    }
  }, "handleRefreshMessengerConversations");
  onSessionDataPreferences = __name((event) => {
    this.setCollapsedState(!(event.uiFlags & UiFlagsEnum.FRIEND_BAR_OPEN), false, false);
  }, "onSessionDataPreferences");
  onCollapseAnimationTimer = __name((event) => {
    if (this._friendBarWindow == null || this._collapseAnimationTimer == null) return;
    this._collapseAnimationElapsedMs += this._collapseAnimationTimer.delay;
    let progress = Math.min(1, this._collapseAnimationElapsedMs / HabboFriendBarView.COLLAPSE_ANIMATION_DURATION_MS);
    let eased = 1 - Math.pow(1 - progress, 3);
    let x = Math.round(
      this._collapseAnimationStartX + (this._collapseAnimationTargetX - this._collapseAnimationStartX) * eased,
    );
    let width = Math.round(
      this._collapseAnimationStartWidth +
        (this._collapseAnimationTargetWidth - this._collapseAnimationStartWidth) * eased,
    );
    let reservedWidth = Math.round(
      this._collapseAnimationStartReservedWidth +
        (this._collapseAnimationTargetReservedWidth - this._collapseAnimationStartReservedWidth) * eased,
    );
    this.applyCollapseAnimationFrame(x, width, reservedWidth);
    if (progress >= 1) {
      this._collapseAnimationTimer.stop();
      this.applyCollapseAnimationFrame(
        this._collapseAnimationTargetX,
        this._collapseAnimationTargetWidth,
        this._collapseAnimationTargetReservedWidth,
      );
    }
  }, "onCollapseAnimationTimer");
  barWindowEventProc = __name((windowEvent, windowModel) => {
    if (this._friendBarData != null) {
      if (windowEvent.type === WindowMouseEvent.DOWN) {
        let newStartIndex = this._startIndex;
        let numTabs =
          this._friendBarData.numFriends +
          (this._showFindFriendsTab ? 1 : 0) +
          (this._friendBarData.numFriendRequests > 0 ? 1 : 0);
        switch (windowModel.name) {
          case HabboFriendBarView.BUTTON_SCROLL_LEFT:
            newStartIndex = Math.max(0, this._startIndex - 1);
            break;
          case HabboFriendBarView.BUTTON_LEFT_PAGE:
            newStartIndex = Math.max(0, this._startIndex - this.maxNumOfTabsVisible);
            break;
          case HabboFriendBarView.BUTTON_LEFT_END:
            newStartIndex = 0;
            break;
          case HabboFriendBarView.BUTTON_SCROLL_RIGHT:
            newStartIndex = Math.max(0, Math.min(numTabs - this.maxNumOfTabsVisible, this._startIndex + 1));
            break;
          case HabboFriendBarView.BUTTON_RIGHT_PAGE:
            newStartIndex = Math.max(
              0,
              Math.min(numTabs - this.maxNumOfTabsVisible, this._startIndex + this.maxNumOfTabsVisible),
            );
            break;
          case HabboFriendBarView.BUTTON_RIGHT_END:
            newStartIndex = Math.max(0, numTabs - this.maxNumOfTabsVisible);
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
        if (newStartIndex !== this._startIndex) {
          this.deSelect(true);
          this._startIndex = newStartIndex;
          this.resizeAndPopulate(true);
        }
      }
      if (windowEvent.type === WindowEvent.WINDOW_EVENT_DEACTIVATED) {
        this.deSelect(true);
      }
    }
  }, "barWindowEventProc");
  onCollapseFriendList = __name((event) => {
    this.toggleCollapsedState();
  }, "onCollapseFriendList");
  onOpenMessenger = __name((event) => {
    this._friendBarData?.toggleMessenger();
    this.notifyMessenger(false);
  }, "onOpenMessenger");
  onOpenFriendsList = __name((event) => {
    this._friendBarData?.toggleFriendList();
  }, "onOpenFriendsList");
  onOpenSearchFriends = __name((event) => {
    this._friendBarData?.openUserTextSearch();
  }, "onOpenSearchFriends");
  onRemoveDimmer = __name((event) => {
    this._removeDimmerTimer?.removeEventListener?.(TimerEvent.TIMER_COMPLETE, this.onRemoveDimmer);
    this._removeDimmerTimer = null;
    let barDimmer = this._friendBarWindow?.findChildByName("bar_dimmer");
    if (barDimmer != null && this._friendBarWindow != null && this._windowManager != null) {
      this._friendBarWindow.removeChild(barDimmer);
      this._windowManager.destroy(barDimmer);
    }
  }, "onRemoveDimmer");
  onDesktopResized = __name((event) => {
    this.resizeAndPopulate(true);
  }, "onDesktopResized");
};
