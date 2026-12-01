var NewIncomingMessages = class {
  static {
    __name(this, "NewIncomingMessages");
  }
  _navigator;
  _messageListeners = [];
  constructor(e) {
    this._navigator = e;
    this.addMessageListeners(true);
  }
  addMessageListeners(e = false) {
    let t = this._navigator.communication;
    if (e) {
      t.connection.addMessageEvent(new NavigatorMetaDataEvent(this.wrapCallback(this.onNavigatorMetaData.bind(this))));
      t.connection.addMessageEvent(
        new NavigatorLiftedRoomsEvent(this.wrapCallback(this.onNavigatorLiftedRooms.bind(this))),
      );
      t.connection.addMessageEvent(
        new NavigatorSearchResultBlocksEvent(this.wrapCallback(this.onNavigatorSearchResultBlocks.bind(this))),
      );
      t.connection.addMessageEvent(
        new NewNavigatorPreferencesEvent(this.wrapCallback(this.onNavigatorPreferences.bind(this))),
      );
      t.connection.addMessageEvent(new NavigatorSavedSearchesEvent(this.wrapCallback(this.onSavedSearches.bind(this))));
      t.connection.addMessageEvent(
        new HabboGroupDetailsMessageEvent(this.wrapCallback(this.onGroupDetails.bind(this))),
      );
      t.connection.addMessageEvent(
        new NavigatorCollapsedCategoriesMessageEvent(this.wrapCallback(this.onCollapsedCategories.bind(this))),
      );
    }
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new OfficialRoomsEvent(this.wrapCallback(this.onOfficialRooms.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new GuestRoomSearchResultEvent(this.wrapCallback(this.onGuestRoomSearchResult.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new PopularRoomTagsResultEvent(this.wrapCallback(this.onPopularRoomTagsResult.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new CategoriesWithVisitorCountEvent(this.wrapCallback(this.onCategoriesWithVisitorCount.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new RoomEventEvent(this.wrapCallback(this.onRoomEventEvent.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new RoomEventCancelEvent(this.wrapCallback(this.onRoomEventCancel.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new CanCreateRoomEventEvent(this.wrapCallback(this.onCanCreateRoomEventEvent.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new RoomEntryInfoMessageEvent(this.wrapCallback(this.onRoomEnter.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new CloseConnectionMessageEvent(this.wrapCallback(this.onRoomExit.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new FlatCreatedEvent(this.wrapCallback(this.onFlatCreated.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new UserFlatCatsEvent(this.wrapCallback(this.onUserFlatCats.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new UserEventCatsEvent(this.wrapCallback(this.onUserEventCats.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new RoomSettingsDataEvent(this.wrapCallback(this.onRoomSettingsData.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new RoomSettingsErrorEvent(this.wrapCallback(this.onRoomSettingsError.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new RoomSettingsSavedEvent(this.wrapCallback(this.onRoomSettingsSaved.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new RoomSettingsSaveErrorEvent(this.wrapCallback(this.onRoomSettingsSaveError.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new RoomInfoUpdatedEvent(this.wrapCallback(this.onRoomInfoUpdated.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new RoomFilterSettingsMessageEvent(this.wrapCallback(this.onRoomFilterSettings.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new FavouritesEvent(this.wrapCallback(this.onFavourites.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new FavouriteChangedEvent(this.wrapCallback(this.onFavouriteChanged.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new NavigatorSettingsEvent(this.wrapCallback(this.onNavigatorSettings.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new FlatControllersEvent(this.wrapCallback(this.onFlatControllers.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new FlatControllerAddedEvent(this.wrapCallback(this.onFlatControllerAdded.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new FlatControllerRemovedEvent(this.wrapCallback(this.onFlatControllerRemoved.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new BannedUsersFromRoomEvent(this.wrapCallback(this.onBannedUsersFromRoom.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new UserUnbannedFromRoomEvent(this.wrapCallback(this.onUserUnbannedFromRoom.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new NoSuchFlatEvent(this.wrapCallback(this.onNoSuchFlat.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new RoomRatingEvent(this.wrapCallback(this.onRoomRating.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new DoorbellMessageEvent(this.wrapCallback(this.onDoorbell.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new FlatAccessibleMessageEvent(this.wrapCallback(this.onDoorOpened.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new FlatAccessDeniedMessageEvent(this.wrapCallback(this.onFlatAccessDenied.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new CantConnectMessageEvent(this.wrapCallback(this.onCantConnect.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new FriendListUpdateEvent(this.wrapCallback(this.onFriendListUpdate.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new FriendListFragmentMessageEvent(this.wrapCallback(this.onFriendsListFragment.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new CompetitionRoomsDataMessageEvent(this.wrapCallback(this.onCompetitionData.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(
        new NoOwnedRoomsAlertMessageEvent(this.wrapCallback(this.onNoOwnedRoomsAlert.bind(this))),
      ),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new MuteAllInRoomEvent(this.wrapCallback(this.onMuteAllEvent.bind(this)))),
    );
    this._messageListeners.push(
      t.addHabboConnectionMessageEvent(new GetGuestRoomResultEvent(this.wrapCallback(this.onRoomInfo.bind(this)))),
    );
  }
  removeLegacyMessageListeners() {
    let e = this._navigator.communication;
    for (let t of this._messageListeners) e.removeHabboConnectionMessageEvent(t);
    this._messageListeners = [];
  }
  get data() {
    return this._navigator.data;
  }
  get legacyNavigator() {
    return this._navigator.legacyNavigator;
  }
  onNavigatorMetaData(e) {
    this._navigator.initialize(e.getParser());
  }
  onNavigatorSearchResultBlocks(e) {
    let t = e.getParser().searchResult;
    if (t != null) {
      this._navigator.onSearchResult(new SearchResultContainer(t));
    }
  }
  onNavigatorLiftedRooms(e) {
    this._navigator.onLiftedRooms(e.getParser());
  }
  onNavigatorPreferences(e) {
    this._navigator.onPreferences(e.getParser());
  }
  onSavedSearches(e) {
    this._navigator.onSavedSearches(e.getParser());
  }
  onGroupDetails(e) {
    this._navigator.onGroupDetails(e.data);
  }
  onCollapsedCategories(e) {
    this._navigator.onCollapsedCategories(e.getParser().collapsedCategories);
  }
  onMuteAllEvent(e) {
    let t = ClassUtils.getParserAs(e, MuteAllInRoomParser);
    if (t == null) return;
    let r = this._navigator.data.enteredGuestRoom;
    if (r != null) {
      r.allInRoomMuted = t.allMuted;
      this.legacyNavigator.roomInfoViewCtrl?.refreshButtons(r);
    }
  }
  onNoSuchFlat(e) {}
  onCategoriesWithVisitorCount(e) {
    let t = ClassUtils.getParserAs(e, CategoriesWithVisitorCountParser);
    if (t != null && t.data != null) {
      this.data.categoriesWithVisitorData = t.data;
    }
  }
  onOfficialRooms(e) {
    let t = ClassUtils.getParserAs(e, OfficialRoomsMessageParser);
    if (t != null) {
      if (t.data != null) {
        this.data.officialRooms = t.data;
      }
      this.data.adRoom = t.adRoom;
      this.data.promotedRooms = t.promotedRooms;
    }
  }
  onGuestRoomSearchResult(e) {
    let t = ClassUtils.getParserAs(e, GuestRoomSearchResultMessageParser);
    if (t == null) return;
    let r = t.data;
    this.data.guestRoomSearchResults = r;
  }
  onPopularRoomTagsResult(e) {
    let t = ClassUtils.getParserAs(e, PopularRoomTagsResultMessageParser);
    if (t == null) return;
    let r = t.data;
    this.data.popularTags = r;
  }
  onRoomEventEvent(e) {
    let t = ClassUtils.getParserAs(e, RoomEventMessageParser);
    if (t != null) {
      this.data.roomEventData = t.data != null && t.data.ownerAvatarId > 0 ? t.data : null;
      this.legacyNavigator.roomEventInfoCtrl.refresh();
    }
  }
  onRoomEventCancel(e) {
    this.data.roomEventData = null;
    this.legacyNavigator.roomEventInfoCtrl.refresh();
  }
  onCanCreateRoomEventEvent(e) {
    let t = ClassUtils.getParserAs(e, CanCreateRoomEventMessageParser);
    if (t == null) return;
    if (t.canCreateEvent) {
      this.legacyNavigator.roomEventViewCtrl.show();
      return;
    }
    new NavigatorSimpleAlertView(
      this.legacyNavigator,
      "${navigator.cannotcreateevent.title}",
      `\${navigator.cannotcreateevent.error.${t.errorCode}}`,
    ).show();
  }
  onRoomInfo(e) {
    let t = ClassUtils.getParserAs(e, GetGuestRoomResultMessageParser);
    if (t != null && !t.enterRoom && !t.roomForward && t.data != null) {
      this._navigator.onRoomInfo(t.data);
    }
  }
  onFlatCreated(e) {
    let t = ClassUtils.getParserAs(e, FlatCreatedMessageParser);
    if (t != null) {
      ErrorReportStorage.addDebugData("IncomingEvent", `Flat created: ${t.flatId}, ${t.flatName}`);
      this.data.createdFlatId = t.flatId;
      this.legacyNavigator.mainViewCtrl.reloadRoomList(Tabs.SEARCHTYPE_MY_ROOMS);
      this.legacyNavigator.goToMainView();
      this.legacyNavigator.closeNavigator();
    }
  }
  onRoomEnter(e) {
    this.legacyNavigator.roomInfoViewCtrl.close();
    this.legacyNavigator.roomSettingsCtrl.close();
  }
  onRoomExit(e) {
    this.data.onRoomExit();
    this.legacyNavigator.roomInfoViewCtrl.close();
    this.legacyNavigator.roomEventInfoCtrl.close();
    this.legacyNavigator.roomEventViewCtrl.close();
    this.legacyNavigator.roomSettingsCtrl.close();
    this.legacyNavigator.roomFilterCtrl.close();
    if (this._navigator.getBoolean("news.auto_popup.enabled")) {
      HabboWebTools.openNews();
    }
  }
  onUserFlatCats(e) {
    let t = ClassUtils.getParserAs(e, UserFlatCatsMessageParser);
    if (t == null) return;
    this._navigator.data.categories = t.nodes ?? [];
    this.legacyNavigator.tabs.getTab(Tabs.TAB_ROOMS)?.tabPageDecorator?.prepareRoomCategories();
  }
  onUserEventCats(e) {
    let t = ClassUtils.getParserAs(e, UserEventCatsMessageParser);
    if (t != null) {
      this._navigator.data.eventCategories = t.eventCategories ?? [];
    }
  }
  onRoomSettingsData(e) {
    try {
      let t = ClassUtils.getParserAs(e, RoomSettingsDataMessageParser);
      if (t == null) return;
      if (t.data != null) {
        this.legacyNavigator.roomSettingsCtrl.onRoomSettings(t.data);
      }
    } catch {}
  }
  onRoomFilterSettings(e) {
    let t = ClassUtils.getParserAs(e, RoomFilterSettingsMessageParser);
    if (t != null) {
      this.legacyNavigator.roomFilterCtrl.onRoomFilterSettings(t.badWords);
    }
  }
  onRoomSettingsError(e) {}
  onRoomSettingsSaved(e) {
    let t = ClassUtils.getParserAs(e, RoomSettingsSavedMessageParser);
    if (t != null) {
      ErrorReportStorage.addDebugData("IncomingEvent", `Room settings saved: ${t.roomId}`);
      this.legacyNavigator.mainViewCtrl.reloadRoomList(Tabs.SEARCHTYPE_MY_ROOMS);
    }
  }
  onRoomSettingsSaveError(e) {
    let t = ClassUtils.getParserAs(e, RoomSettingsSaveErrorMessageParser);
    if (t != null) {
      this.legacyNavigator.roomSettingsCtrl.onRoomSettingsSaveError(t.roomId, t.errorCode, t.info);
    }
  }
  onRoomInfoUpdated(e) {
    let t = ClassUtils.getParserAs(e, RoomInfoUpdatedMessageParser);
    if (t != null) {
      this.legacyNavigator.send(new GetGuestRoomMessageComposer(t.flatId, false, false));
    }
  }
  onFavourites(e) {
    let t = ClassUtils.getParserAs(e, FavouritesMessageParser);
    if (t != null) {
      this._navigator.data.onFavourites(t);
    }
  }
  onFavouriteChanged(e) {
    let t = ClassUtils.getParserAs(e, FavouriteChangedMessageParser);
    if (t != null) {
      this.data.favouriteChanged(t.flatId, t.added);
      this.legacyNavigator.roomInfoViewCtrl.reload();
      this.legacyNavigator.mainViewCtrl.refresh();
    }
  }
  onNavigatorSettings(e) {
    let t = ClassUtils.getParserAs(e, NavigatorSettingsMessageParser);
    if (t != null) {
      this.data.homeRoomId = t.homeRoomId;
      this.data.settingsReceived = true;
      this._navigator.view.refreshRoomInfoBubbleHomeState();
      this.legacyNavigator.roomInfoViewCtrl.reload();
    }
  }
  onFlatControllers(e) {
    let t = ClassUtils.getParserAs(e, FlatControllersMessageParser);
    if (t != null) {
      this.legacyNavigator.roomSettingsCtrl.onFlatControllers(t.roomId, t.controllers);
    }
  }
  onFlatControllerAdded(e) {
    let t = ClassUtils.getParserAs(e, FlatControllerAddedMessageParser);
    if (t != null && t.data != null) {
      this.legacyNavigator.roomSettingsCtrl.onFlatControllerAdded(t.flatId, t.data);
    }
  }
  onFlatControllerRemoved(e) {
    let t = ClassUtils.getParserAs(e, FlatControllerRemovedMessageParser);
    if (t != null) {
      this.legacyNavigator.roomSettingsCtrl.onFlatControllerRemoved(t.flatId, t.userId);
    }
  }
  onBannedUsersFromRoom(e) {
    let t = ClassUtils.getParserAs(e, BannedUsersFromRoomParser);
    if (t != null) {
      this.legacyNavigator.roomSettingsCtrl.onBannedUsersFromRoom(t.roomId, t.bannedUsers);
    }
  }
  onUserUnbannedFromRoom(e) {
    let t = ClassUtils.getParserAs(e, UserUnbannedFromRoomParser);
    if (t != null) {
      this.legacyNavigator.roomSettingsCtrl.onUserUnbannedFromRoom(t.roomId, t.userId);
    }
  }
  onDoorbell(e) {
    if (e.userName === "") {
      this.legacyNavigator.doorbell.showWaiting();
    }
  }
  onDoorOpened(e) {
    let t = ClassUtils.getParserAs(e, FlatAccessibleMessageParser);
    if (t != null && (t.userName == null || t.userName.length === 0)) {
      this.legacyNavigator.doorbell.hide();
    }
  }
  onRoomRating(e) {
    let t = ClassUtils.getParserAs(e, RoomRatingMessageParser);
    if (t != null) {
      this.data.currentRoomRating = t.rating;
      this.data.canRate = t.canRate;
      this.legacyNavigator.roomInfoViewCtrl.reload();
    }
  }
  onFlatAccessDenied(e) {
    let t = ClassUtils.getParserAs(e, FlatAccessDeniedMessageParser);
    if (t != null && (t.userName == null || t.userName === "")) {
      this.legacyNavigator.doorbell.showNoAnswer();
    }
  }
  onFriendsListFragment(e) {
    this.data.friendList.onFriendsListFragment(e);
  }
  onFriendListUpdate(e) {
    this.data.friendList.onFriendListUpdate(e);
    this.legacyNavigator.roomSettingsCtrl.onFriendListUpdate();
  }
  onCompetitionData(e) {
    let t = e.getParser().data;
    if (t != null) {
      this.data.competitionRoomsData = t;
    }
  }
  onNoOwnedRoomsAlert(e) {
    this.legacyNavigator.startRoomCreation();
  }
  onCantConnect(e) {
    let t = ClassUtils.getParserAs(e, CantConnectMessageParser);
    if (t == null) return;
    let r;
    switch (t.reason) {
      case CantConnectMessageParser.REASON_FULL:
        r = new NavigatorSimpleAlertView(
          this.legacyNavigator,
          "${navigator.guestroomfull.title}",
          "${navigator.guestroomfull.text}",
        );
        break;
      case CantConnectMessageParser.REASON_QUEUE_ERROR:
        r = new NavigatorSimpleAlertView(
          this.legacyNavigator,
          "${room.queue.error.title}",
          `\${room.queue.error.${t.parameter}}`,
        );
        break;
      case CantConnectMessageParser.REASON_BANNED:
        r = new NavigatorSimpleAlertView(this.legacyNavigator, "${navigator.banned.title}", "${navigator.banned.text}");
        break;
      case CantConnectMessageParser.REASON_BLOCKED:
        r = new NavigatorSimpleAlertView(
          this.legacyNavigator,
          "${navigator.blocked.title}",
          "${navigator.blocked.text}",
        );
        break;
      default:
        r = new NavigatorSimpleAlertView(
          this.legacyNavigator,
          "${room.queue.error.title}",
          "${room.queue.error.title}",
        );
        break;
    }
    r.show();
    this.legacyNavigator.send(new QuitMessageComposer());
    let a = new HabboToolbarEvent(HabboToolbarEvent.TOOLBAR_CLICK);
    a.iconId = HabboToolbarIconEnum.RECEPTION;
    let o = this.legacyNavigator.toolbar?.events;
    if (o?.dispatchEvent != null) {
      o.dispatchEvent(a);
    }
  }
  wrapCallback(e) {
    return e;
  }
};
