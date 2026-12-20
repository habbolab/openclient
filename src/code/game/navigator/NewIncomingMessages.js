var NewIncomingMessages = class {
  static {
    __name(this, "NewIncomingMessages");
  }
  _navigator;
  _messageListeners = [];
  constructor(navigator) {
    this._navigator = navigator;
    this.addMessageListeners(true);
  }
  addMessageListeners(e = false) {
    let communication = this._navigator.communication;
    if (e) {
      communication.connection.addMessageEvent(
        new NavigatorMetaDataEvent(this.wrapCallback(this.onNavigatorMetaData.bind(this))),
      );
      communication.connection.addMessageEvent(
        new NavigatorLiftedRoomsEvent(this.wrapCallback(this.onNavigatorLiftedRooms.bind(this))),
      );
      communication.connection.addMessageEvent(
        new NavigatorSearchResultBlocksEvent(this.wrapCallback(this.onNavigatorSearchResultBlocks.bind(this))),
      );
      communication.connection.addMessageEvent(
        new NewNavigatorPreferencesEvent(this.wrapCallback(this.onNavigatorPreferences.bind(this))),
      );
      communication.connection.addMessageEvent(
        new NavigatorSavedSearchesEvent(this.wrapCallback(this.onSavedSearches.bind(this))),
      );
      communication.connection.addMessageEvent(
        new HabboGroupDetailsMessageEvent(this.wrapCallback(this.onGroupDetails.bind(this))),
      );
      communication.connection.addMessageEvent(
        new NavigatorCollapsedCategoriesMessageEvent(this.wrapCallback(this.onCollapsedCategories.bind(this))),
      );
    }
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new OfficialRoomsEvent(this.wrapCallback(this.onOfficialRooms.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new GuestRoomSearchResultEvent(this.wrapCallback(this.onGuestRoomSearchResult.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new PopularRoomTagsResultEvent(this.wrapCallback(this.onPopularRoomTagsResult.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new CategoriesWithVisitorCountEvent(this.wrapCallback(this.onCategoriesWithVisitorCount.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new RoomEventEvent(this.wrapCallback(this.onRoomEventEvent.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new RoomEventCancelEvent(this.wrapCallback(this.onRoomEventCancel.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new CanCreateRoomEventEvent(this.wrapCallback(this.onCanCreateRoomEventEvent.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new RoomEntryInfoMessageEvent(this.wrapCallback(this.onRoomEnter.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new CloseConnectionMessageEvent(this.wrapCallback(this.onRoomExit.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new FlatCreatedEvent(this.wrapCallback(this.onFlatCreated.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new UserFlatCatsEvent(this.wrapCallback(this.onUserFlatCats.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new UserEventCatsEvent(this.wrapCallback(this.onUserEventCats.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new RoomSettingsDataEvent(this.wrapCallback(this.onRoomSettingsData.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new RoomSettingsErrorEvent(this.wrapCallback(this.onRoomSettingsError.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new RoomSettingsSavedEvent(this.wrapCallback(this.onRoomSettingsSaved.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new RoomSettingsSaveErrorEvent(this.wrapCallback(this.onRoomSettingsSaveError.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new RoomInfoUpdatedEvent(this.wrapCallback(this.onRoomInfoUpdated.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new RoomFilterSettingsMessageEvent(this.wrapCallback(this.onRoomFilterSettings.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new FavouritesEvent(this.wrapCallback(this.onFavourites.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new FavouriteChangedEvent(this.wrapCallback(this.onFavouriteChanged.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new NavigatorSettingsEvent(this.wrapCallback(this.onNavigatorSettings.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new FlatControllersEvent(this.wrapCallback(this.onFlatControllers.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new FlatControllerAddedEvent(this.wrapCallback(this.onFlatControllerAdded.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new FlatControllerRemovedEvent(this.wrapCallback(this.onFlatControllerRemoved.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new BannedUsersFromRoomEvent(this.wrapCallback(this.onBannedUsersFromRoom.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new UserUnbannedFromRoomEvent(this.wrapCallback(this.onUserUnbannedFromRoom.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new NoSuchFlatEvent(this.wrapCallback(this.onNoSuchFlat.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new RoomRatingEvent(this.wrapCallback(this.onRoomRating.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new DoorbellMessageEvent(this.wrapCallback(this.onDoorbell.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new FlatAccessibleMessageEvent(this.wrapCallback(this.onDoorOpened.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new FlatAccessDeniedMessageEvent(this.wrapCallback(this.onFlatAccessDenied.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new CantConnectMessageEvent(this.wrapCallback(this.onCantConnect.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new FriendListUpdateEvent(this.wrapCallback(this.onFriendListUpdate.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new FriendListFragmentMessageEvent(this.wrapCallback(this.onFriendsListFragment.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new CompetitionRoomsDataMessageEvent(this.wrapCallback(this.onCompetitionData.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new NoOwnedRoomsAlertMessageEvent(this.wrapCallback(this.onNoOwnedRoomsAlert.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new MuteAllInRoomEvent(this.wrapCallback(this.onMuteAllEvent.bind(this))),
      ),
    );
    this._messageListeners.push(
      communication.addHabboConnectionMessageEvent(
        new GetGuestRoomResultEvent(this.wrapCallback(this.onRoomInfo.bind(this))),
      ),
    );
  }
  removeLegacyMessageListeners() {
    let communication = this._navigator.communication;
    for (let t of this._messageListeners) communication.removeHabboConnectionMessageEvent(t);
    this._messageListeners = [];
  }
  get data() {
    return this._navigator.data;
  }
  get legacyNavigator() {
    return this._navigator.legacyNavigator;
  }
  onNavigatorMetaData(navigatorMetaDataEvent) {
    this._navigator.initialize(navigatorMetaDataEvent.getParser());
  }
  onNavigatorSearchResultBlocks(navigatorSearchResultBlocksEvent) {
    let searchResult = navigatorSearchResultBlocksEvent.getParser().searchResult;
    if (searchResult != null) {
      this._navigator.onSearchResult(new SearchResultContainer(searchResult));
    }
  }
  onNavigatorLiftedRooms(navigatorLiftedRoomsEvent) {
    this._navigator.onLiftedRooms(navigatorLiftedRoomsEvent.getParser());
  }
  onNavigatorPreferences(newNavigatorPreferencesEvent) {
    this._navigator.onPreferences(newNavigatorPreferencesEvent.getParser());
  }
  onSavedSearches(navigatorSavedSearchesEvent) {
    this._navigator.onSavedSearches(navigatorSavedSearchesEvent.getParser());
  }
  onGroupDetails(groupDetailsMessageEvent) {
    this._navigator.onGroupDetails(groupDetailsMessageEvent.data);
  }
  onCollapsedCategories(navigatorCollapsedCategoriesMessageEvent) {
    this._navigator.onCollapsedCategories(navigatorCollapsedCategoriesMessageEvent.getParser().collapsedCategories);
  }
  onMuteAllEvent(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, MuteAllInRoomParser);
    if (t == null) return;
    let enteredGuestRoom = this._navigator.data.enteredGuestRoom;
    if (enteredGuestRoom != null) {
      enteredGuestRoom.allInRoomMuted = t.allMuted;
      this.legacyNavigator.roomInfoViewCtrl?.refreshButtons(enteredGuestRoom);
    }
  }
  onNoSuchFlat(messageEvent) {}
  onCategoriesWithVisitorCount(event) {
    let t = ClassUtils.getParserAs(event, CategoriesWithVisitorCountParser);
    if (t != null && t.data != null) {
      this.data.categoriesWithVisitorData = t.data;
    }
  }
  onOfficialRooms(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, OfficialRoomsMessageParser);
    if (t != null) {
      if (t.data != null) {
        this.data.officialRooms = t.data;
      }
      this.data.adRoom = t.adRoom;
      this.data.promotedRooms = t.promotedRooms;
    }
  }
  onGuestRoomSearchResult(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, GuestRoomSearchResultMessageParser);
    if (t == null) return;
    let data = t.data;
    this.data.guestRoomSearchResults = data;
  }
  onPopularRoomTagsResult(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, PopularRoomTagsResultMessageParser);
    if (t == null) return;
    let data = t.data;
    this.data.popularTags = data;
  }
  onRoomEventEvent(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, RoomEventMessageParser);
    if (t != null) {
      this.data.roomEventData = t.data != null && t.data.ownerAvatarId > 0 ? t.data : null;
      this.legacyNavigator.roomEventInfoCtrl.refresh();
    }
  }
  onRoomEventCancel(messageEvent) {
    this.data.roomEventData = null;
    this.legacyNavigator.roomEventInfoCtrl.refresh();
  }
  onCanCreateRoomEventEvent(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, CanCreateRoomEventMessageParser);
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
  onRoomInfo(getGuestRoomResultEvent) {
    let t = ClassUtils.getParserAs(getGuestRoomResultEvent, GetGuestRoomResultMessageParser);
    if (t != null && !t.enterRoom && !t.roomForward && t.data != null) {
      this._navigator.onRoomInfo(t.data);
    }
  }
  onFlatCreated(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, FlatCreatedMessageParser);
    if (t != null) {
      ErrorReportStorage.addDebugData("IncomingEvent", `Flat created: ${t.flatId}, ${t.flatName}`);
      this.data.createdFlatId = t.flatId;
      this.legacyNavigator.mainViewCtrl.reloadRoomList(Tabs.SEARCHTYPE_MY_ROOMS);
      this.legacyNavigator.goToMainView();
      this.legacyNavigator.closeNavigator();
    }
  }
  onRoomEnter(event) {
    this.legacyNavigator.roomInfoViewCtrl.close();
    this.legacyNavigator.roomSettingsCtrl.close();
  }
  onRoomExit(messageEvent) {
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
  onUserFlatCats(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, UserFlatCatsMessageParser);
    if (t == null) return;
    this._navigator.data.categories = t.nodes ?? [];
    this.legacyNavigator.tabs.getTab(Tabs.TAB_ROOMS)?.tabPageDecorator?.prepareRoomCategories();
  }
  onUserEventCats(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, UserEventCatsMessageParser);
    if (t != null) {
      this._navigator.data.eventCategories = t.eventCategories ?? [];
    }
  }
  onRoomSettingsData(messageEvent) {
    try {
      let t = ClassUtils.getParserAs(messageEvent, RoomSettingsDataMessageParser);
      if (t == null) return;
      if (t.data != null) {
        this.legacyNavigator.roomSettingsCtrl.onRoomSettings(t.data);
      }
    } catch {}
  }
  onRoomFilterSettings(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, RoomFilterSettingsMessageParser);
    if (t != null) {
      this.legacyNavigator.roomFilterCtrl.onRoomFilterSettings(t.badWords);
    }
  }
  onRoomSettingsError(messageEvent) {}
  onRoomSettingsSaved(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, RoomSettingsSavedMessageParser);
    if (t != null) {
      ErrorReportStorage.addDebugData("IncomingEvent", `Room settings saved: ${t.roomId}`);
      this.legacyNavigator.mainViewCtrl.reloadRoomList(Tabs.SEARCHTYPE_MY_ROOMS);
    }
  }
  onRoomSettingsSaveError(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, RoomSettingsSaveErrorMessageParser);
    if (t != null) {
      this.legacyNavigator.roomSettingsCtrl.onRoomSettingsSaveError(t.roomId, t.errorCode, t.info);
    }
  }
  onRoomInfoUpdated(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, RoomInfoUpdatedMessageParser);
    if (t != null) {
      this.legacyNavigator.send(new GetGuestRoomMessageComposer(t.flatId, false, false));
    }
  }
  onFavourites(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, FavouritesMessageParser);
    if (t != null) {
      this._navigator.data.onFavourites(t);
    }
  }
  onFavouriteChanged(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, FavouriteChangedMessageParser);
    if (t != null) {
      this.data.favouriteChanged(t.flatId, t.added);
      this.legacyNavigator.roomInfoViewCtrl.reload();
      this.legacyNavigator.mainViewCtrl.refresh();
    }
  }
  onNavigatorSettings(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, NavigatorSettingsMessageParser);
    if (t != null) {
      this.data.homeRoomId = t.homeRoomId;
      this.data.settingsReceived = true;
      this._navigator.view.refreshRoomInfoBubbleHomeState();
      this.legacyNavigator.roomInfoViewCtrl.reload();
    }
  }
  onFlatControllers(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, FlatControllersMessageParser);
    if (t != null) {
      this.legacyNavigator.roomSettingsCtrl.onFlatControllers(t.roomId, t.controllers);
    }
  }
  onFlatControllerAdded(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, FlatControllerAddedMessageParser);
    if (t != null && t.data != null) {
      this.legacyNavigator.roomSettingsCtrl.onFlatControllerAdded(t.flatId, t.data);
    }
  }
  onFlatControllerRemoved(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, FlatControllerRemovedMessageParser);
    if (t != null) {
      this.legacyNavigator.roomSettingsCtrl.onFlatControllerRemoved(t.flatId, t.userId);
    }
  }
  onBannedUsersFromRoom(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, BannedUsersFromRoomParser);
    if (t != null) {
      this.legacyNavigator.roomSettingsCtrl.onBannedUsersFromRoom(t.roomId, t.bannedUsers);
    }
  }
  onUserUnbannedFromRoom(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, UserUnbannedFromRoomParser);
    if (t != null) {
      this.legacyNavigator.roomSettingsCtrl.onUserUnbannedFromRoom(t.roomId, t.userId);
    }
  }
  onDoorbell(messageEvent) {
    if (messageEvent.userName === "") {
      this.legacyNavigator.doorbell.showWaiting();
    }
  }
  onDoorOpened(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, FlatAccessibleMessageParser);
    if (t != null && (t.userName == null || t.userName.length === 0)) {
      this.legacyNavigator.doorbell.hide();
    }
  }
  onRoomRating(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, RoomRatingMessageParser);
    if (t != null) {
      this.data.currentRoomRating = t.rating;
      this.data.canRate = t.canRate;
      this.legacyNavigator.roomInfoViewCtrl.reload();
    }
  }
  onFlatAccessDenied(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, FlatAccessDeniedMessageParser);
    if (t != null && (t.userName == null || t.userName === "")) {
      this.legacyNavigator.doorbell.showNoAnswer();
    }
  }
  onFriendsListFragment(messageEvent) {
    this.data.friendList.onFriendsListFragment(messageEvent);
  }
  onFriendListUpdate(messageEvent) {
    this.data.friendList.onFriendListUpdate(messageEvent);
    this.legacyNavigator.roomSettingsCtrl.onFriendListUpdate();
  }
  onCompetitionData(competitionRoomsDataMessageEvent) {
    let data = competitionRoomsDataMessageEvent.getParser().data;
    if (data != null) {
      this.data.competitionRoomsData = data;
    }
  }
  onNoOwnedRoomsAlert(noOwnedRoomsAlertMessageEvent) {
    this.legacyNavigator.startRoomCreation();
  }
  onCantConnect(messageEvent) {
    let t = ClassUtils.getParserAs(messageEvent, CantConnectMessageParser);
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
    let habboToolbarEvent = new HabboToolbarEvent(HabboToolbarEvent.TOOLBAR_CLICK);
    habboToolbarEvent.iconId = HabboToolbarIconEnum.RECEPTION;
    let events = this.legacyNavigator.toolbar?.events;
    if (events?.dispatchEvent != null) {
      events.dispatchEvent(habboToolbarEvent);
    }
  }
  wrapCallback(e) {
    return e;
  }
};
