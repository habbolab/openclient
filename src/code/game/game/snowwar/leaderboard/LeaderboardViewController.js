var LeaderboardViewController = class LeaderboardViewController {
  constructor(gameEngine) {
    this._gameEngine = gameEngine;
    this._scrollingEnabled = this._gameEngine.config?.getBoolean("games.highscores.scrolling.enabled") ?? false;
    this._friendsLeaderboardTable = new LeaderboardTable(this._gameEngine);
    this._totalLeaderboardTable = new TotalLeaderboardTable(this._gameEngine);
    this._totalGroupLeaderboardTable = new TotalGroupLeaderboardTable(this._gameEngine);
    this._weeklyTotalLeaderboardTable = new WeeklyTotalLeaderboardTable(this._gameEngine);
    this._weeklyGroupLeaderboardTable = new WeeklyGroupLeaderboardTable(this._gameEngine);
    this._weeklyFriendLeaderboardTable = new WeeklyFriendLeaderboardTable(this._gameEngine);
    this.sendGetFriendsAllTimeData();
  }
  static {
    __name(this, "LeaderboardViewController");
  }
  static STATE_FRIENDS_ALLTIME = 0;
  static STATE_ALLTIME = 1;
  static STATE_WEEKLY = 2;
  static STATE_FRIENDS_WEEKLY = 3;
  static STATE_GROUP_WEEKLY = 4;
  static STATE_GROUP_ALLTIME = 5;
  _window = null;
  _disposed = false;
  _state = LeaderboardViewController.STATE_FRIENDS_ALLTIME;
  _list = null;
  _listBorder = null;
  _changeView = null;
  _changeGroupView = null;
  _changeFriendsView = null;
  _thisWeekImage = null;
  _thisWeekText = null;
  _allTimeImage = null;
  _allTimeText = null;
  _scrollUp = null;
  _scrollDown = null;
  _nextWeek = null;
  _previousWeek = null;
  _selectedWeekText = null;
  _secondsUntilWeeklyReset = 0;
  _weeklyResetTimer = null;
  _avatarPlaceholders = new Map();
  _friendsLeaderboardTable;
  _totalLeaderboardTable;
  _totalGroupLeaderboardTable;
  _weeklyTotalLeaderboardTable;
  _weeklyGroupLeaderboardTable;
  _weeklyFriendLeaderboardTable;
  _scrollingEnabled = false;
  _selectedGame = GameTypeEnum.SNOWWAR;
  get disposed() {
    return this._disposed;
  }
  set selectedGame(selectedGame) {
    this._selectedGame = selectedGame;
  }
  dispose() {
    if (!this._disposed) {
      this._avatarPlaceholders.clear();
      this._window?.dispose();
      this._window = null;
      this._friendsLeaderboardTable?.dispose();
      this._friendsLeaderboardTable = null;
      this._totalLeaderboardTable?.dispose();
      this._totalLeaderboardTable = null;
      this._totalGroupLeaderboardTable?.dispose();
      this._totalGroupLeaderboardTable = null;
      this._weeklyTotalLeaderboardTable?.dispose();
      this._weeklyTotalLeaderboardTable = null;
      this._weeklyGroupLeaderboardTable?.dispose();
      this._weeklyGroupLeaderboardTable = null;
      this._weeklyFriendLeaderboardTable?.dispose();
      this._weeklyFriendLeaderboardTable = null;
      this.disposeWeeklyResetTimer();
      this._disposed = true;
    }
  }
  showFriendsAllTime() {
    this._state = LeaderboardViewController.STATE_FRIENDS_ALLTIME;
    this.sendGetFriendsAllTimeData();
    this.visible = true;
    if (this._window != null) {
      this._window.caption = "${snowwar.leaderboard.friends}";
    }
    this.enableAllTimeButton();
    this.updateWeekSelection();
    this.populateList();
  }
  showAllTime() {
    this._state = LeaderboardViewController.STATE_ALLTIME;
    this.sendGetAllTimeData();
    this.visible = true;
    if (this._window != null) {
      this._window.caption = "${snowwar.leaderboard.all}";
    }
    this.enableAllTimeButton();
    this.updateWeekSelection();
    this.populateList();
  }
  showGroupAllTime() {
    this._state = LeaderboardViewController.STATE_GROUP_ALLTIME;
    this.sendGetAllTimeGroupData();
    this.visible = true;
    if (this._window != null) {
      this._window.caption = "${snowwar.leaderboard.all}";
    }
    this.enableAllTimeButton();
    this.updateWeekSelection();
    this.populateList();
  }
  showWeekly() {
    this._state = LeaderboardViewController.STATE_WEEKLY;
    if (this._weeklyTotalLeaderboardTable) {
      this._weeklyTotalLeaderboardTable.offset = 0;
    }
    this.sendGetWeeklyData(0);
    this.visible = true;
    if (this._window != null) {
      this._window.caption = "${snowwar.leaderboard.all}";
    }
    this.enableThisWeekButton();
    this.updateWeekSelection();
    this.populateList();
  }
  showGroupWeekly() {
    this._state = LeaderboardViewController.STATE_GROUP_WEEKLY;
    if (this._weeklyGroupLeaderboardTable) {
      this._weeklyGroupLeaderboardTable.offset = 0;
    }
    this.sendGetGroupWeeklyData(0);
    this.visible = true;
    if (this._window != null) {
      this._window.caption = "${snowwar.leaderboard.all}";
    }
    this.enableThisWeekButton();
    this.updateWeekSelection();
    this.populateList();
  }
  showFriendsWeekly() {
    this._state = LeaderboardViewController.STATE_FRIENDS_WEEKLY;
    if (this._weeklyFriendLeaderboardTable) {
      this._weeklyFriendLeaderboardTable.offset = 0;
    }
    this.sendGetFriendsWeeklyData(0);
    this.visible = true;
    if (this._window != null) {
      this._window.caption = "${snowwar.leaderboard.friends}";
    }
    this.enableThisWeekButton();
    this.updateWeekSelection();
    this.populateList();
  }
  addAllTimeData(entries, totalListSize) {
    this._totalLeaderboardTable?.addEntries(entries, totalListSize);
    if (this._state === LeaderboardViewController.STATE_ALLTIME && this.visible) {
      this.populateList();
    }
    this.updateWeekSelection();
  }
  addAllTimeGroupData(entries, totalListSize, favouriteGroupId) {
    this._totalGroupLeaderboardTable?.addGroupEntries(entries, totalListSize, favouriteGroupId);
    if (this._state === LeaderboardViewController.STATE_GROUP_ALLTIME && this.visible) {
      this.populateList();
    }
    this.updateWeekSelection();
  }
  addWeeklyData(year, week, entries, totalListSize, maxOffset, secondsUntilWeeklyReset) {
    this.disposeWeeklyResetTimer();
    this._secondsUntilWeeklyReset = secondsUntilWeeklyReset;
    this._selectedWeekText = `${year}/${week}`;
    if (this._weeklyTotalLeaderboardTable != null) {
      this._weeklyTotalLeaderboardTable.maxOffset = maxOffset;
      this._weeklyTotalLeaderboardTable.addEntries(entries, totalListSize);
    }
    if (this._state === LeaderboardViewController.STATE_WEEKLY && this.visible) {
      this.populateList();
    }
    this.updateWeekSelection();
  }
  addWeeklyGroupData(year, week, entries, totalListSize, maxOffset, secondsUntilWeeklyReset, favouriteGroupId) {
    this.disposeWeeklyResetTimer();
    this._secondsUntilWeeklyReset = secondsUntilWeeklyReset;
    this._selectedWeekText = `${year}/${week}`;
    if (this._weeklyGroupLeaderboardTable != null) {
      this._weeklyGroupLeaderboardTable.maxOffset = maxOffset;
      this._weeklyGroupLeaderboardTable.addGroupEntries(entries, totalListSize, favouriteGroupId);
    }
    if (this._state === LeaderboardViewController.STATE_GROUP_WEEKLY && this.visible) {
      this.populateList();
    }
    this.updateWeekSelection();
  }
  addFriendAllTimeData(entries, totalListSize) {
    this._friendsLeaderboardTable?.addEntries(entries, totalListSize);
    if (this._state === LeaderboardViewController.STATE_FRIENDS_ALLTIME && this.visible) {
      this.populateList();
    }
    this.updateWeekSelection();
  }
  addFriendWeeklyData(year, week, entries, totalListSize, maxOffset, secondsUntilWeeklyReset) {
    this.disposeWeeklyResetTimer();
    this._secondsUntilWeeklyReset = secondsUntilWeeklyReset;
    this._selectedWeekText = `${year}/${week}`;
    if (this._weeklyFriendLeaderboardTable != null) {
      this._weeklyFriendLeaderboardTable.maxOffset = maxOffset;
      this._weeklyFriendLeaderboardTable.addEntries(entries, totalListSize);
    }
    if (this._state === LeaderboardViewController.STATE_FRIENDS_WEEKLY && this.visible) {
      this.populateList();
    }
    this.updateWeekSelection();
  }
  hide() {
    this.visible = false;
  }
  avatarImageReady(figure) {
    if (this._disposed) return;
    let placeholder = this._avatarPlaceholders.get(figure) ?? null;
    if (placeholder != null && !placeholder.disposed) {
      this._avatarPlaceholders.delete(figure);
      this.setAvatarImage(placeholder, figure);
    }
  }
  get visible() {
    return this._window?.visible === true;
  }
  set visible(isVisible) {
    if (isVisible && this._window == null) {
      this.createMainWindow();
    }
    if (isVisible) {
      this._window.visible = true;
      this._window.activate();
    } else {
      if (this._window != null) {
        this._window.visible = false;
      }
    }
  }
  disposeWeeklyResetTimer() {
    if (this._weeklyResetTimer != null) {
      this._weeklyResetTimer.removeEventListener(TimerEvent.TIMER, this.onTick);
      this._weeklyResetTimer.stop();
      this._weeklyResetTimer = null;
    }
  }
  startWeeklyResetTimer(repeatCount) {
    this._weeklyResetTimer = new Timer(6e4, repeatCount);
    this._weeklyResetTimer.addEventListener(TimerEvent.TIMER, this.onTick);
    this._weeklyResetTimer.start();
  }
  enableAllTimeButton() {
    if (this._thisWeekText != null) {
      this._thisWeekText.textColor = 0;
    }
    if (this._allTimeText != null) {
      this._allTimeText.textColor = 16777215;
    }
    SnowWarWindowUtils.setElementImage(this._thisWeekImage, this.getBitmap("left_blue"));
    SnowWarWindowUtils.setElementImage(this._allTimeImage, this.getBitmap("right_black"));
  }
  enableThisWeekButton() {
    if (this._thisWeekText != null) {
      this._thisWeekText.textColor = 16777215;
    }
    if (this._allTimeText != null) {
      this._allTimeText.textColor = 0;
    }
    SnowWarWindowUtils.setElementImage(this._thisWeekImage, this.getBitmap("left_black"));
    SnowWarWindowUtils.setElementImage(this._allTimeImage, this.getBitmap("right_blue"));
  }
  sendGetFriendsAllTimeData() {
    this._friendsLeaderboardTable?.revertToDefaultView(this._selectedGame);
  }
  sendGetAllTimeData() {
    this._totalLeaderboardTable?.revertToDefaultView(this._selectedGame);
  }
  sendGetAllTimeGroupData() {
    this._totalGroupLeaderboardTable?.revertToDefaultView(this._selectedGame);
  }
  sendGetWeeklyData(offset) {
    if (this._weeklyTotalLeaderboardTable != null) {
      this._weeklyTotalLeaderboardTable.offset = offset;
    }
    this._weeklyTotalLeaderboardTable?.revertToDefaultView(this._selectedGame);
  }
  sendGetGroupWeeklyData(offset) {
    if (this._weeklyGroupLeaderboardTable != null) {
      this._weeklyGroupLeaderboardTable.offset = offset;
    }
    this._weeklyGroupLeaderboardTable?.revertToDefaultView(this._selectedGame);
  }
  sendGetFriendsWeeklyData(offset) {
    if (this._weeklyFriendLeaderboardTable != null) {
      this._weeklyFriendLeaderboardTable.offset = offset;
    }
    this._weeklyFriendLeaderboardTable?.revertToDefaultView(this._selectedGame);
  }
  createMainWindow() {
    if (this._window == null) {
      this._window = SnowWarWindowUtils.createWindow("snowwar_leaderboard", 1);
      if (this._window != null) {
        this._window.center();
        this._window.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
        this._list = this._window.findChildByName("list");
        this._listBorder = this._window.findChildByName("listBorder");
        this._changeView = this._window.findChildByName("changeView");
        this._changeView?.addEventListener(WindowMouseEvent.CLICK, this.onChangeView);
        this._changeGroupView = this._window.findChildByName("changeGroupView");
        this._changeGroupView?.addEventListener(WindowMouseEvent.CLICK, this.onChangeGroupView);
        this._changeFriendsView = this._window.findChildByName("changeFriendsView");
        this._changeFriendsView?.addEventListener(WindowMouseEvent.CLICK, this.onChangeFriendsView);
        this._window
          .findChildByName("all_time_region")
          ?.addEventListener(WindowMouseEvent.DOWN, this.onAllTimeButtonDown);
        this._window
          .findChildByName("this_week_region")
          ?.addEventListener(WindowMouseEvent.DOWN, this.onThisWeekButtonDown);
        this._allTimeImage = this._window.findChildByName("all_time_image");
        this._thisWeekImage = this._window.findChildByName("this_week_image");
        this._allTimeText = this._window.findChildByName("all_time_text");
        this._thisWeekText = this._window.findChildByName("this_week_text");
        this._scrollUp = this._window.findChildByName("scrollUp");
        this.addScrollButtonEventListeners(this._scrollUp);
        SnowWarWindowUtils.setElementImage(this._scrollUp?.getChildAt(0) ?? null, this.getBitmap("scroll_up_normal"));
        this._scrollDown = this._window.findChildByName("scrollDown");
        this.addScrollButtonEventListeners(this._scrollDown);
        SnowWarWindowUtils.setElementImage(
          this._scrollDown?.getChildAt(0) ?? null,
          this.getBitmap("scroll_down_normal"),
        );
        this._nextWeek = this._window.findChildByName("nextWeek");
        this._nextWeek?.addEventListener(WindowMouseEvent.CLICK, this.onNextWeekButton);
        if (this._nextWeek != null) {
          this._nextWeek.visible = false;
        }
        this._previousWeek = this._window.findChildByName("previousWeek");
        this._previousWeek?.addEventListener(WindowMouseEvent.CLICK, this.onPreviousWeekButton);
        if (this._previousWeek != null) {
          this._previousWeek.visible = false;
        }
        this.updateScrollButtons();
        this.updateWeekSelection();
      }
    }
  }
  addScrollButtonEventListeners(windowModel) {
    windowModel?.addEventListener(WindowMouseEvent.CLICK, this.onScrollButton);
    windowModel?.addEventListener(WindowMouseEvent.OVER, this.onScrollButton);
    windowModel?.addEventListener(WindowMouseEvent.OUT, this.onScrollButton);
    windowModel?.addEventListener(WindowMouseEvent.DOWN, this.onScrollButton);
    windowModel?.addEventListener(WindowMouseEvent.UP, this.onScrollButton);
  }
  getCurrentLeaderboard() {
    switch (this._state) {
      case LeaderboardViewController.STATE_FRIENDS_ALLTIME:
        return this._friendsLeaderboardTable;
      case LeaderboardViewController.STATE_ALLTIME:
        return this._totalLeaderboardTable;
      case LeaderboardViewController.STATE_WEEKLY:
        return this._weeklyTotalLeaderboardTable;
      case LeaderboardViewController.STATE_FRIENDS_WEEKLY:
        return this._weeklyFriendLeaderboardTable;
      case LeaderboardViewController.STATE_GROUP_ALLTIME:
        return this._totalGroupLeaderboardTable;
      case LeaderboardViewController.STATE_GROUP_WEEKLY:
        return this._weeklyGroupLeaderboardTable;
      default:
        return null;
    }
  }
  updateWeekSelection() {
    switch (this._state) {
      case LeaderboardViewController.STATE_WEEKLY:
        if (this._nextWeek != null) {
          this._nextWeek.visible = (this._weeklyTotalLeaderboardTable?.offset ?? 0) > 0;
        }
        if (this._previousWeek != null) {
          this._previousWeek.visible =
            (this._weeklyTotalLeaderboardTable?.offset ?? 0) < (this._weeklyTotalLeaderboardTable?.maxOffset ?? 0);
        }
        break;
      case LeaderboardViewController.STATE_GROUP_WEEKLY:
        if (this._nextWeek != null) {
          this._nextWeek.visible = (this._weeklyGroupLeaderboardTable?.offset ?? 0) > 0;
        }
        if (this._previousWeek != null) {
          this._previousWeek.visible =
            (this._weeklyGroupLeaderboardTable?.offset ?? 0) < (this._weeklyGroupLeaderboardTable?.maxOffset ?? 0);
        }
        break;
      case LeaderboardViewController.STATE_FRIENDS_WEEKLY:
        if (this._nextWeek != null) {
          this._nextWeek.visible = (this._weeklyFriendLeaderboardTable?.offset ?? 0) > 0;
        }
        if (this._previousWeek != null) {
          this._previousWeek.visible =
            (this._weeklyFriendLeaderboardTable?.offset ?? 0) < (this._weeklyFriendLeaderboardTable?.maxOffset ?? 0);
        }
        break;
      default:
        if (this._nextWeek != null) {
          this._nextWeek.visible = false;
        }
        if (this._previousWeek != null) {
          this._previousWeek.visible = false;
        }
        break;
    }
    switch (
      (this._thisWeekText != null &&
        (this._thisWeekText.caption = this._nextWeek?.visible
          ? (this._selectedWeekText ?? "")
          : "${snowwar.leaderboard.this_week}"),
      this._state)
    ) {
      case LeaderboardViewController.STATE_WEEKLY:
      case LeaderboardViewController.STATE_GROUP_WEEKLY:
      case LeaderboardViewController.STATE_FRIENDS_WEEKLY:
        if (!this._nextWeek?.visible) {
          this.showTimeUntilWeeklyReset();
          if (this._weeklyResetTimer == null) {
            this.startWeeklyResetTimer(this._secondsUntilWeeklyReset);
          }
          break;
        }
      default:
        if (this._window != null) {
          SnowWarWindowUtils.hideElement(this._window, "reset_text");
        }
        this.disposeWeeklyResetTimer();
        break;
    }
  }
  showTimeUntilWeeklyReset() {
    if (this._window == null) return;
    SnowWarWindowUtils.showElement(this._window, "reset_text");
    let localizationKey = "snowwar.leaderboard.weekly_reset";
    this._gameEngine.localization?.registerParameter(
      localizationKey,
      "days",
      `${this.convertToDays(this._secondsUntilWeeklyReset)}`,
    );
    this._gameEngine.localization?.registerParameter(
      localizationKey,
      "hours",
      `${this.convertToHours(this._secondsUntilWeeklyReset)}`,
    );
    this._gameEngine.localization?.registerParameter(
      localizationKey,
      "minutes",
      `${this.convertToMinutes(this._secondsUntilWeeklyReset)}`,
    );
    SnowWarWindowUtils.setCaption(this._window?.findChildByName("reset_text") ?? null, `\${${localizationKey}}`);
  }
  convertToDays(totalMinutes) {
    return Math.floor(totalMinutes / 60 / 24);
  }
  convertToHours(totalMinutes) {
    let days = this.convertToDays(totalMinutes);
    return Math.floor((totalMinutes - days * 24 * 60) / 60);
  }
  convertToMinutes(totalMinutes) {
    let days = this.convertToDays(totalMinutes);
    let hours = this.convertToHours(totalMinutes);
    return totalMinutes - days * 24 * 60 - hours * 60;
  }
  getData() {
    return this.getCurrentLeaderboard()?.getVisibleEntries() ?? null;
  }
  getFavouriteGroupId() {
    switch (this._state) {
      case LeaderboardViewController.STATE_GROUP_ALLTIME:
        return this._totalGroupLeaderboardTable?.favouriteGroupId ?? -1;
      case LeaderboardViewController.STATE_GROUP_WEEKLY:
        return this._weeklyGroupLeaderboardTable?.favouriteGroupId ?? -1;
      default:
        return -1;
    }
  }
  populateList() {
    let data = this.getData();
    let favouriteGroupId = this.getFavouriteGroupId();
    let userId = this._gameEngine.sessionDataManager?.userId ?? -1;
    if (data == null || data.length === 0 || this._list == null || this._listBorder == null) {
      if (this._list != null) {
        this._list.visible = false;
      }
      if (this._listBorder != null) {
        this._listBorder.visible = false;
      }
      return;
    }
    this._list.destroyListItems();
    let window = SnowWarWindowUtils.createWindow("snowwar_leaderboard_entry");
    if (window == null) return;
    for (let i = 0; i < data.length; i++) {
      let entry = data[i];
      let item = window.clone();
      if (item == null) continue;
      item.findChildByName("rank").caption = entry.rank.toString();
      item.findChildByName("score").caption = entry.score.toString();
      item.findChildByName("name").caption = entry.name;
      let isGroup = entry.gender === "g";
      if (isGroup) {
        this.setGroupBadgeImage(item.findChildByName("avatarImage"), entry.figure);
      } else {
        this.setAvatarImage(item.findChildByName("avatarImage"), entry.figure, entry.gender);
      }
      let isOwnAllTimeEntry =
        (this._state === LeaderboardViewController.STATE_ALLTIME ||
          this._state === LeaderboardViewController.STATE_GROUP_ALLTIME) &&
        ((!isGroup && entry.userId === userId) || (isGroup && entry.userId === favouriteGroupId));
      if (
        (!isGroup && entry.userId !== userId) ||
        (isGroup && entry.userId !== favouriteGroupId) ||
        (isOwnAllTimeEntry && i < data.length - 1)
      ) {
        item.findChildByName("highlight").visible = false;
        item.findChildByName("divider").visible = false;
        let previousItem = this._list.getListItemAt(this._list.numListItems - 1);
        if (previousItem != null) {
          previousItem.findChildByName("divider").visible = false;
        }
      }
      let imageRegion = item.findChildByName("imageRegion");
      if (imageRegion != null) {
        imageRegion.id = entry.userId;
        imageRegion.addEventListener(WindowMouseEvent.CLICK, isGroup ? this.onGroupImageRegion : this.onImageRegion);
      }
      this._list.addListItem(item);
    }
    if (
      this._state === LeaderboardViewController.STATE_ALLTIME ||
      this._state === LeaderboardViewController.STATE_GROUP_ALLTIME ||
      this._state === LeaderboardViewController.STATE_WEEKLY ||
      this._state === LeaderboardViewController.STATE_GROUP_WEEKLY
    ) {
      let viewSize = this._friendsLeaderboardTable?.viewSize ?? 0;
      let missingRows = viewSize > 0 ? data.length % viewSize : 0;
      if (viewSize > 0 && missingRows !== 0) {
        let lastItem = this._list.getListItemAt(this._list.numListItems - 1);
        for (let i = 0; i < missingRows - 1; i++) {
          let emptyItem = window.clone();
          if (emptyItem == null) continue;
          emptyItem.findChildByName("rank").caption = "";
          emptyItem.findChildByName("score").caption = "";
          emptyItem.findChildByName("name").caption = "";
          emptyItem.findChildByName("highlight").visible = false;
          emptyItem.findChildByName("divider").visible = false;
          let previousItem = this._list.getListItemAt(this._list.numListItems - 1);
          if (previousItem != null) {
            previousItem.findChildByName("divider").visible = false;
          }
          let imageRegion = emptyItem.findChildByName("imageRegion");
          if (imageRegion != null) {
            emptyItem.removeChild(imageRegion);
          }
          this._list.addListItem(emptyItem);
        }
        if (lastItem != null) {
          this._list.addListItem(lastItem);
        }
      }
    }
    window.dispose();
    let finalItem = this._list.getListItemAt(this._list.numListItems - 1);
    if (finalItem != null) {
      finalItem.findChildByName("divider").visible = false;
    }
    this._list.visible = true;
    this._listBorder.visible = true;
    this.updateScrollButtons();
    this._window?.invalidate();
  }
  setGroupBadgeImage(bitmapWrapperController, badgeCode) {
    let groupBadgeImage = this._gameEngine.sessionDataManager?.getGroupBadgeImage(badgeCode) ?? null;
    if (bitmapWrapperController != null && groupBadgeImage != null) {
      this._avatarPlaceholders.set(badgeCode, bitmapWrapperController);
      SnowWarWindowUtils.setElementImage(bitmapWrapperController, groupBadgeImage);
      groupBadgeImage.dispose();
    }
  }
  setAvatarImage(bitmapWrapperController, figure, gender = null) {
    if (bitmapWrapperController == null) return;
    let avatarImage = this._gameEngine.avatarManager?.createAvatarImage(
      figure,
      AvatarScaleType.LARGE,
      gender ?? void 0,
      this,
    );
    let headImage = null;
    if (avatarImage != null) {
      avatarImage.setDirection(AvatarSetType.FULL, 2);
      headImage = avatarImage.getCroppedImage(AvatarSetType.HEAD);
      if (avatarImage.isPlaceholder()) {
        this._avatarPlaceholders.set(figure, bitmapWrapperController);
      }
      avatarImage.dispose();
    }
    SnowWarWindowUtils.setElementImage(bitmapWrapperController, headImage);
    headImage?.dispose();
  }
  updateScrollButtons() {
    let currentLeaderboard = this.getCurrentLeaderboard();
    if (currentLeaderboard != null && this._scrollingEnabled) {
      if (this._scrollUp != null) {
        this._scrollUp.visible = currentLeaderboard.canScrollUp();
      }
      if (this._scrollDown != null) {
        this._scrollDown.visible = currentLeaderboard.canScrollDown();
      }
    }
  }
  getBitmap(assetName) {
    return this._gameEngine.assets?.getAssetByName(assetName)?.content;
  }
  onClose = __name((event) => {
    this.hide();
  }, "onClose");
  onChangeView = __name((event) => {
    switch (this._state) {
      case LeaderboardViewController.STATE_ALLTIME:
        this.showAllTime();
        break;
      case LeaderboardViewController.STATE_WEEKLY:
        this.showWeekly();
        break;
      default:
        this._state = LeaderboardViewController.STATE_WEEKLY;
        this.showWeekly();
        break;
    }
  }, "onChangeView");
  onChangeFriendsView = __name((event) => {
    switch (this._state) {
      case LeaderboardViewController.STATE_FRIENDS_ALLTIME:
        this.showFriendsAllTime();
        break;
      case LeaderboardViewController.STATE_FRIENDS_WEEKLY:
        this.showFriendsWeekly();
        break;
      default:
        this._state = LeaderboardViewController.STATE_FRIENDS_WEEKLY;
        this.showFriendsWeekly();
        break;
    }
  }, "onChangeFriendsView");
  onChangeGroupView = __name((event) => {
    switch (this._state) {
      case LeaderboardViewController.STATE_GROUP_ALLTIME:
        this.showGroupAllTime();
        break;
      case LeaderboardViewController.STATE_GROUP_WEEKLY:
        this.showGroupWeekly();
        break;
      default:
        this._state = LeaderboardViewController.STATE_GROUP_WEEKLY;
        this.showGroupWeekly();
        break;
    }
  }, "onChangeGroupView");
  onAllTimeButtonDown = __name((event) => {
    switch (this._state) {
      case LeaderboardViewController.STATE_WEEKLY:
        this.showAllTime();
        break;
      case LeaderboardViewController.STATE_GROUP_WEEKLY:
        this.showGroupAllTime();
        break;
      case LeaderboardViewController.STATE_FRIENDS_WEEKLY:
        this.showFriendsAllTime();
        break;
    }
  }, "onAllTimeButtonDown");
  onThisWeekButtonDown = __name((event) => {
    switch (this._state) {
      case LeaderboardViewController.STATE_FRIENDS_ALLTIME:
        this.showFriendsWeekly();
        break;
      case LeaderboardViewController.STATE_ALLTIME:
        this.showWeekly();
        break;
      case LeaderboardViewController.STATE_GROUP_ALLTIME:
        this.showGroupWeekly();
        break;
    }
  }, "onThisWeekButtonDown");
  onScrollButton = __name((event) => {
    let direction = event.window === this._scrollUp ? "up" : "down";
    let buttonState = "normal";
    switch (event.type) {
      case WindowMouseEvent.CLICK:
        if (event.window === this._scrollUp) {
          this.onScrollUp();
        } else {
          this.onScrollDown();
        }
        return;
      case WindowMouseEvent.OUT:
        buttonState = "normal";
        break;
      case WindowMouseEvent.OVER:
        buttonState = "hilite";
        break;
      case WindowMouseEvent.DOWN:
        buttonState = "click";
        break;
      case WindowMouseEvent.UP:
        buttonState = "normal";
        break;
    }
    SnowWarWindowUtils.setElementImage(
      event.window?.getChildAt(0) ?? null,
      this.getBitmap(`scroll_${direction}_${buttonState}`),
    );
  }, "onScrollButton");
  onScrollUp() {
    if (this.getCurrentLeaderboard()?.scrollUp()) {
      this.populateList();
    }
  }
  onScrollDown() {
    if (this.getCurrentLeaderboard()?.scrollDown()) {
      this.populateList();
    }
  }
  onNextWeekButton = __name((event) => {
    if (this._nextWeek?.visible)
      switch (this._state) {
        case LeaderboardViewController.STATE_WEEKLY:
          this.sendGetWeeklyData((this._weeklyTotalLeaderboardTable?.offset ?? 0) - 1);
          break;
        case LeaderboardViewController.STATE_GROUP_WEEKLY:
          this.sendGetGroupWeeklyData((this._weeklyGroupLeaderboardTable?.offset ?? 0) - 1);
          break;
        case LeaderboardViewController.STATE_FRIENDS_WEEKLY:
          this.sendGetFriendsWeeklyData((this._weeklyFriendLeaderboardTable?.offset ?? 0) - 1);
          break;
      }
  }, "onNextWeekButton");
  onPreviousWeekButton = __name((event) => {
    if (this._previousWeek?.visible)
      switch (this._state) {
        case LeaderboardViewController.STATE_WEEKLY:
          this.sendGetWeeklyData((this._weeklyTotalLeaderboardTable?.offset ?? 0) + 1);
          break;
        case LeaderboardViewController.STATE_GROUP_WEEKLY:
          this.sendGetGroupWeeklyData((this._weeklyGroupLeaderboardTable?.offset ?? 0) + 1);
          break;
        case LeaderboardViewController.STATE_FRIENDS_WEEKLY:
          this.sendGetFriendsWeeklyData((this._weeklyFriendLeaderboardTable?.offset ?? 0) + 1);
          break;
      }
  }, "onPreviousWeekButton");
  onTick = __name((event) => {
    if (
      !this._nextWeek?.visible &&
      (this._state === LeaderboardViewController.STATE_WEEKLY ||
        this._state === LeaderboardViewController.STATE_FRIENDS_WEEKLY ||
        this._state === LeaderboardViewController.STATE_GROUP_WEEKLY)
    ) {
      if (this._secondsUntilWeeklyReset > 0) {
        this._secondsUntilWeeklyReset--;
      }
      this.showTimeUntilWeeklyReset();
    }
  }, "onTick");
  onImageRegion = __name((event) => {
    this._gameEngine.groupsManager?.showExtendedProfile(event.window?.id ?? 0);
  }, "onImageRegion");
  onGroupImageRegion = __name((event) => {
    this._gameEngine.groupsManager?.showGroupBadgeInfo(false, event.window?.id ?? 0);
  }, "onGroupImageRegion");
};
