var LeaderboardViewController = class LeaderboardViewController {
  constructor(e) {
    this._gameEngine = e;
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
  set selectedGame(e) {
    this._selectedGame = e;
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
  addAllTimeData(e, t) {
    this._totalLeaderboardTable?.addEntries(e, t);
    if (this._state === LeaderboardViewController.STATE_ALLTIME && this.visible) {
      this.populateList();
    }
    this.updateWeekSelection();
  }
  addAllTimeGroupData(e, t, r) {
    this._totalGroupLeaderboardTable?.addGroupEntries(e, t, r);
    if (this._state === LeaderboardViewController.STATE_GROUP_ALLTIME && this.visible) {
      this.populateList();
    }
    this.updateWeekSelection();
  }
  addWeeklyData(e, t, r, a, s, o) {
    this.disposeWeeklyResetTimer();
    this._secondsUntilWeeklyReset = o;
    this._selectedWeekText = `${e}/${t}`;
    if (this._weeklyTotalLeaderboardTable != null) {
      this._weeklyTotalLeaderboardTable.maxOffset = s;
      this._weeklyTotalLeaderboardTable.addEntries(r, a);
    }
    if (this._state === LeaderboardViewController.STATE_WEEKLY && this.visible) {
      this.populateList();
    }
    this.updateWeekSelection();
  }
  addWeeklyGroupData(e, t, r, a, s, o, d) {
    this.disposeWeeklyResetTimer();
    this._secondsUntilWeeklyReset = o;
    this._selectedWeekText = `${e}/${t}`;
    if (this._weeklyGroupLeaderboardTable != null) {
      this._weeklyGroupLeaderboardTable.maxOffset = s;
      this._weeklyGroupLeaderboardTable.addGroupEntries(r, a, d);
    }
    if (this._state === LeaderboardViewController.STATE_GROUP_WEEKLY && this.visible) {
      this.populateList();
    }
    this.updateWeekSelection();
  }
  addFriendAllTimeData(e, t) {
    this._friendsLeaderboardTable?.addEntries(e, t);
    if (this._state === LeaderboardViewController.STATE_FRIENDS_ALLTIME && this.visible) {
      this.populateList();
    }
    this.updateWeekSelection();
  }
  addFriendWeeklyData(e, t, r, a, s, o) {
    this.disposeWeeklyResetTimer();
    this._secondsUntilWeeklyReset = o;
    this._selectedWeekText = `${e}/${t}`;
    if (this._weeklyFriendLeaderboardTable != null) {
      this._weeklyFriendLeaderboardTable.maxOffset = s;
      this._weeklyFriendLeaderboardTable.addEntries(r, a);
    }
    if (this._state === LeaderboardViewController.STATE_FRIENDS_WEEKLY && this.visible) {
      this.populateList();
    }
    this.updateWeekSelection();
  }
  hide() {
    this.visible = false;
  }
  avatarImageReady(e) {
    if (this._disposed) return;
    let t = this._avatarPlaceholders.get(e) ?? null;
    if (t != null && !t.disposed) {
      this._avatarPlaceholders.delete(e);
      this.setAvatarImage(t, e);
    }
  }
  get visible() {
    return this._window?.visible === true;
  }
  set visible(e) {
    if (e && this._window == null) {
      this.createMainWindow();
    }
    if (e) {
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
  startWeeklyResetTimer(e) {
    this._weeklyResetTimer = new Timer(6e4, e);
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
  sendGetWeeklyData(e) {
    if (this._weeklyTotalLeaderboardTable != null) {
      this._weeklyTotalLeaderboardTable.offset = e;
    }
    this._weeklyTotalLeaderboardTable?.revertToDefaultView(this._selectedGame);
  }
  sendGetGroupWeeklyData(e) {
    if (this._weeklyGroupLeaderboardTable != null) {
      this._weeklyGroupLeaderboardTable.offset = e;
    }
    this._weeklyGroupLeaderboardTable?.revertToDefaultView(this._selectedGame);
  }
  sendGetFriendsWeeklyData(e) {
    if (this._weeklyFriendLeaderboardTable != null) {
      this._weeklyFriendLeaderboardTable.offset = e;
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
  addScrollButtonEventListeners(e) {
    e?.addEventListener(WindowMouseEvent.CLICK, this.onScrollButton);
    e?.addEventListener(WindowMouseEvent.OVER, this.onScrollButton);
    e?.addEventListener(WindowMouseEvent.OUT, this.onScrollButton);
    e?.addEventListener(WindowMouseEvent.DOWN, this.onScrollButton);
    e?.addEventListener(WindowMouseEvent.UP, this.onScrollButton);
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
    let e = "snowwar.leaderboard.weekly_reset";
    this._gameEngine.localization?.registerParameter(e, "days", `${this.convertToDays(this._secondsUntilWeeklyReset)}`);
    this._gameEngine.localization?.registerParameter(
      e,
      "hours",
      `${this.convertToHours(this._secondsUntilWeeklyReset)}`,
    );
    this._gameEngine.localization?.registerParameter(
      e,
      "minutes",
      `${this.convertToMinutes(this._secondsUntilWeeklyReset)}`,
    );
    SnowWarWindowUtils.setCaption(this._window?.findChildByName("reset_text") ?? null, `\${${e}}`);
  }
  convertToDays(e) {
    return Math.floor(e / 60 / 24);
  }
  convertToHours(e) {
    let t = this.convertToDays(e);
    return Math.floor((e - t * 24 * 60) / 60);
  }
  convertToMinutes(e) {
    let t = this.convertToDays(e);
    let r = this.convertToHours(e);
    return e - t * 24 * 60 - r * 60;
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
    let e = this.getData();
    let t = this.getFavouriteGroupId();
    let r = this._gameEngine.sessionDataManager?.userId ?? -1;
    if (e == null || e.length === 0 || this._list == null || this._listBorder == null) {
      if (this._list != null) {
        this._list.visible = false;
      }
      if (this._listBorder != null) {
        this._listBorder.visible = false;
      }
      return;
    }
    this._list.destroyListItems();
    let a = SnowWarWindowUtils.createWindow("snowwar_leaderboard_entry");
    if (a == null) return;
    for (let o = 0; o < e.length; o++) {
      let d = e[o];
      let c = a.clone();
      if (c == null) continue;
      c.findChildByName("rank").caption = d.rank.toString();
      c.findChildByName("score").caption = d.score.toString();
      c.findChildByName("name").caption = d.name;
      let f = d.gender === "g";
      if (f) {
        this.setGroupBadgeImage(c.findChildByName("avatarImage"), d.figure);
      } else {
        this.setAvatarImage(c.findChildByName("avatarImage"), d.figure, d.gender);
      }
      let b =
        (this._state === LeaderboardViewController.STATE_ALLTIME ||
          this._state === LeaderboardViewController.STATE_GROUP_ALLTIME) &&
        ((!f && d.userId === r) || (f && d.userId === t));
      if ((!f && d.userId !== r) || (f && d.userId !== t) || (b && o < e.length - 1)) {
        c.findChildByName("highlight").visible = false;
        c.findChildByName("divider").visible = false;
        let u = this._list.getListItemAt(this._list.numListItems - 1);
        if (u != null) {
          u.findChildByName("divider").visible = false;
        }
      }
      let _ = c.findChildByName("imageRegion");
      if (_ != null) {
        _.id = d.userId;
        _.addEventListener(WindowMouseEvent.CLICK, f ? this.onGroupImageRegion : this.onImageRegion);
      }
      this._list.addListItem(c);
    }
    if (
      this._state === LeaderboardViewController.STATE_ALLTIME ||
      this._state === LeaderboardViewController.STATE_GROUP_ALLTIME ||
      this._state === LeaderboardViewController.STATE_WEEKLY ||
      this._state === LeaderboardViewController.STATE_GROUP_WEEKLY
    ) {
      let o = this._friendsLeaderboardTable?.viewSize ?? 0;
      let d = o > 0 ? e.length % o : 0;
      if (o > 0 && d !== 0) {
        let c = this._list.getListItemAt(this._list.numListItems - 1);
        for (let f = 0; f < d - 1; f++) {
          let l = a.clone();
          if (l == null) continue;
          l.findChildByName("rank").caption = "";
          l.findChildByName("score").caption = "";
          l.findChildByName("name").caption = "";
          l.findChildByName("highlight").visible = false;
          l.findChildByName("divider").visible = false;
          let b = this._list.getListItemAt(this._list.numListItems - 1);
          if (b != null) {
            b.findChildByName("divider").visible = false;
          }
          let _ = l.findChildByName("imageRegion");
          if (_ != null) {
            l.removeChild(_);
          }
          this._list.addListItem(l);
        }
        if (c != null) {
          this._list.addListItem(c);
        }
      }
    }
    a.dispose();
    let s = this._list.getListItemAt(this._list.numListItems - 1);
    if (s != null) {
      s.findChildByName("divider").visible = false;
    }
    this._list.visible = true;
    this._listBorder.visible = true;
    this.updateScrollButtons();
    this._window?.invalidate();
  }
  setGroupBadgeImage(e, t) {
    let r = this._gameEngine.sessionDataManager?.getGroupBadgeImage(t) ?? null;
    if (e != null && r != null) {
      this._avatarPlaceholders.set(t, e);
      SnowWarWindowUtils.setElementImage(e, r);
      r.dispose();
    }
  }
  setAvatarImage(e, t, r = null) {
    if (e == null) return;
    let a = this._gameEngine.avatarManager?.createAvatarImage(t, AvatarScaleType.LARGE, r ?? void 0, this);
    let s = null;
    if (a != null) {
      a.setDirection(AvatarSetType.FULL, 2);
      s = a.getCroppedImage(AvatarSetType.HEAD);
      if (a.isPlaceholder()) {
        this._avatarPlaceholders.set(t, e);
      }
      a.dispose();
    }
    SnowWarWindowUtils.setElementImage(e, s);
    s?.dispose();
  }
  updateScrollButtons() {
    let e = this.getCurrentLeaderboard();
    if (e != null && this._scrollingEnabled) {
      if (this._scrollUp != null) {
        this._scrollUp.visible = e.canScrollUp();
      }
      if (this._scrollDown != null) {
        this._scrollDown.visible = e.canScrollDown();
      }
    }
  }
  getBitmap(e) {
    return this._gameEngine.assets?.getAssetByName(e)?.content;
  }
  onClose = __name((e) => {
    this.hide();
  }, "onClose");
  onChangeView = __name((e) => {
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
  onChangeFriendsView = __name((e) => {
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
  onChangeGroupView = __name((e) => {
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
  onAllTimeButtonDown = __name((e) => {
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
  onThisWeekButtonDown = __name((e) => {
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
  onScrollButton = __name((e) => {
    let t = e.window === this._scrollUp ? "up" : "down";
    let r = "normal";
    switch (e.type) {
      case WindowMouseEvent.CLICK:
        if (e.window === this._scrollUp) {
          this.onScrollUp();
        } else {
          this.onScrollDown();
        }
        return;
      case WindowMouseEvent.OUT:
        r = "normal";
        break;
      case WindowMouseEvent.OVER:
        r = "hilite";
        break;
      case WindowMouseEvent.DOWN:
        r = "click";
        break;
      case WindowMouseEvent.UP:
        r = "normal";
        break;
    }
    SnowWarWindowUtils.setElementImage(e.window?.getChildAt(0) ?? null, this.getBitmap(`scroll_${t}_${r}`));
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
  onNextWeekButton = __name((e) => {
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
  onPreviousWeekButton = __name((e) => {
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
  onTick = __name((e) => {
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
  onImageRegion = __name((e) => {
    this._gameEngine.groupsManager?.showExtendedProfile(e.window?.id ?? 0);
  }, "onImageRegion");
  onGroupImageRegion = __name((e) => {
    this._gameEngine.groupsManager?.showGroupBadgeInfo(false, e.window?.id ?? 0);
  }, "onGroupImageRegion");
};
