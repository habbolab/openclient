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
  addMessageListeners(registerConnectionEvents = false) {
    let communication = this._navigator.communication;
    if (registerConnectionEvents) {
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
    for (let listener of this._messageListeners) communication.removeHabboConnectionMessageEvent(listener);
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
    let parser = ClassUtils.getParserAs(messageEvent, MuteAllInRoomParser);
    if (parser == null) return;
    let enteredGuestRoom = this._navigator.data.enteredGuestRoom;
    if (enteredGuestRoom != null) {
      enteredGuestRoom.allInRoomMuted = parser.allMuted;
      this.legacyNavigator.roomInfoViewCtrl?.refreshButtons(enteredGuestRoom);
    }
  }
  onNoSuchFlat(messageEvent) {}
  onCategoriesWithVisitorCount(event) {
    let parser = ClassUtils.getParserAs(event, CategoriesWithVisitorCountParser);
    if (parser != null && parser.data != null) {
      this.data.categoriesWithVisitorData = parser.data;
    }
  }
  onOfficialRooms(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, OfficialRoomsMessageParser);
    if (parser != null) {
      if (parser.data != null) {
        this.data.officialRooms = parser.data;
      }
      this.data.adRoom = parser.adRoom;
      this.data.promotedRooms = parser.promotedRooms;
    }
  }
  onGuestRoomSearchResult(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, GuestRoomSearchResultMessageParser);
    if (parser == null) return;
    let data = parser.data;
    this.data.guestRoomSearchResults = data;
  }
  onPopularRoomTagsResult(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, PopularRoomTagsResultMessageParser);
    if (parser == null) return;
    let data = parser.data;
    this.data.popularTags = data;
  }
  onRoomEventEvent(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, RoomEventMessageParser);
    if (parser != null) {
      this.data.roomEventData = parser.data != null && parser.data.ownerAvatarId > 0 ? parser.data : null;
      this.legacyNavigator.roomEventInfoCtrl.refresh();
    }
  }
  onRoomEventCancel(messageEvent) {
    this.data.roomEventData = null;
    this.legacyNavigator.roomEventInfoCtrl.refresh();
  }
  onCanCreateRoomEventEvent(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, CanCreateRoomEventMessageParser);
    if (parser == null) return;
    if (parser.canCreateEvent) {
      this.legacyNavigator.roomEventViewCtrl.show();
      return;
    }
    new NavigatorSimpleAlertView(
      this.legacyNavigator,
      "${navigator.cannotcreateevent.title}",
      `\${navigator.cannotcreateevent.error.${parser.errorCode}}`,
    ).show();
  }
  onRoomInfo(getGuestRoomResultEvent) {
    let parser = ClassUtils.getParserAs(getGuestRoomResultEvent, GetGuestRoomResultMessageParser);
    if (parser != null && !parser.enterRoom && !parser.roomForward && parser.data != null) {
      this._navigator.onRoomInfo(parser.data);
    }
  }
  onFlatCreated(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, FlatCreatedMessageParser);
    if (parser != null) {
      ErrorReportStorage.addDebugData("IncomingEvent", `Flat created: ${parser.flatId}, ${parser.flatName}`);
      this.data.createdFlatId = parser.flatId;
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
    let parser = ClassUtils.getParserAs(messageEvent, UserFlatCatsMessageParser);
    if (parser == null) return;
    this._navigator.data.categories = parser.nodes ?? [];
    this.legacyNavigator.tabs.getTab(Tabs.TAB_ROOMS)?.tabPageDecorator?.prepareRoomCategories();
  }
  onUserEventCats(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, UserEventCatsMessageParser);
    if (parser != null) {
      this._navigator.data.eventCategories = parser.eventCategories ?? [];
    }
  }
  onRoomSettingsData(messageEvent) {
    try {
      let parser = ClassUtils.getParserAs(messageEvent, RoomSettingsDataMessageParser);
      if (parser == null) return;
      if (parser.data != null) {
        this.legacyNavigator.roomSettingsCtrl.onRoomSettings(parser.data);
      }
    } catch {}
  }
  onRoomFilterSettings(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, RoomFilterSettingsMessageParser);
    if (parser != null) {
      this.legacyNavigator.roomFilterCtrl.onRoomFilterSettings(parser.badWords);
    }
  }
  onRoomSettingsError(messageEvent) {}
  onRoomSettingsSaved(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, RoomSettingsSavedMessageParser);
    if (parser != null) {
      ErrorReportStorage.addDebugData("IncomingEvent", `Room settings saved: ${parser.roomId}`);
      this.legacyNavigator.mainViewCtrl.reloadRoomList(Tabs.SEARCHTYPE_MY_ROOMS);
    }
  }
  onRoomSettingsSaveError(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, RoomSettingsSaveErrorMessageParser);
    if (parser != null) {
      this.legacyNavigator.roomSettingsCtrl.onRoomSettingsSaveError(parser.roomId, parser.errorCode, parser.info);
    }
  }
  onRoomInfoUpdated(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, RoomInfoUpdatedMessageParser);
    if (parser != null) {
      this.legacyNavigator.send(new GetGuestRoomMessageComposer(parser.flatId, false, false));
    }
  }
  onFavourites(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, FavouritesMessageParser);
    if (parser != null) {
      this._navigator.data.onFavourites(parser);
    }
  }
  onFavouriteChanged(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, FavouriteChangedMessageParser);
    if (parser != null) {
      this.data.favouriteChanged(parser.flatId, parser.added);
      this.legacyNavigator.roomInfoViewCtrl.reload();
      this.legacyNavigator.mainViewCtrl.refresh();
    }
  }
  onNavigatorSettings(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, NavigatorSettingsMessageParser);
    if (parser != null) {
      this.data.homeRoomId = parser.homeRoomId;
      this.data.settingsReceived = true;
      this._navigator.view.refreshRoomInfoBubbleHomeState();
      this.legacyNavigator.roomInfoViewCtrl.reload();
    }
  }
  onFlatControllers(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, FlatControllersMessageParser);
    if (parser != null) {
      this.legacyNavigator.roomSettingsCtrl.onFlatControllers(parser.roomId, parser.controllers);
    }
  }
  onFlatControllerAdded(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, FlatControllerAddedMessageParser);
    if (parser != null && parser.data != null) {
      this.legacyNavigator.roomSettingsCtrl.onFlatControllerAdded(parser.flatId, parser.data);
    }
  }
  onFlatControllerRemoved(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, FlatControllerRemovedMessageParser);
    if (parser != null) {
      this.legacyNavigator.roomSettingsCtrl.onFlatControllerRemoved(parser.flatId, parser.userId);
    }
  }
  onBannedUsersFromRoom(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, BannedUsersFromRoomParser);
    if (parser != null) {
      this.legacyNavigator.roomSettingsCtrl.onBannedUsersFromRoom(parser.roomId, parser.bannedUsers);
    }
  }
  onUserUnbannedFromRoom(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, UserUnbannedFromRoomParser);
    if (parser != null) {
      this.legacyNavigator.roomSettingsCtrl.onUserUnbannedFromRoom(parser.roomId, parser.userId);
    }
  }
  onDoorbell(messageEvent) {
    if (messageEvent.userName === "") {
      this.legacyNavigator.doorbell.showWaiting();
    }
  }
  onDoorOpened(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, FlatAccessibleMessageParser);
    if (parser != null && (parser.userName == null || parser.userName.length === 0)) {
      this.legacyNavigator.doorbell.hide();
    }
  }
  onRoomRating(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, RoomRatingMessageParser);
    if (parser != null) {
      this.data.currentRoomRating = parser.rating;
      this.data.canRate = parser.canRate;
      this.legacyNavigator.roomInfoViewCtrl.reload();
    }
  }
  onFlatAccessDenied(messageEvent) {
    let parser = ClassUtils.getParserAs(messageEvent, FlatAccessDeniedMessageParser);
    if (parser != null && (parser.userName == null || parser.userName === "")) {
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
    let parser = ClassUtils.getParserAs(messageEvent, CantConnectMessageParser);
    if (parser == null) return;
    let alertView;
    switch (parser.reason) {
      case CantConnectMessageParser.REASON_FULL:
        alertView = new NavigatorSimpleAlertView(
          this.legacyNavigator,
          "${navigator.guestroomfull.title}",
          "${navigator.guestroomfull.text}",
        );
        break;
      case CantConnectMessageParser.REASON_QUEUE_ERROR:
        alertView = new NavigatorSimpleAlertView(
          this.legacyNavigator,
          "${room.queue.error.title}",
          `\${room.queue.error.${parser.parameter}}`,
        );
        break;
      case CantConnectMessageParser.REASON_BANNED:
        alertView = new NavigatorSimpleAlertView(
          this.legacyNavigator,
          "${navigator.banned.title}",
          "${navigator.banned.text}",
        );
        break;
      case CantConnectMessageParser.REASON_BLOCKED:
        alertView = new NavigatorSimpleAlertView(
          this.legacyNavigator,
          "${navigator.blocked.title}",
          "${navigator.blocked.text}",
        );
        break;
      default:
        alertView = new NavigatorSimpleAlertView(
          this.legacyNavigator,
          "${room.queue.error.title}",
          "${room.queue.error.title}",
        );
        break;
    }
    alertView.show();
    this.legacyNavigator.send(new QuitMessageComposer());
    let habboToolbarEvent = new HabboToolbarEvent(HabboToolbarEvent.TOOLBAR_CLICK);
    habboToolbarEvent.iconId = HabboToolbarIconEnum.RECEPTION;
    let events = this.legacyNavigator.toolbar?.events;
    if (events?.dispatchEvent != null) {
      events.dispatchEvent(habboToolbarEvent);
    }
  }
  wrapCallback(callback) {
    return callback;
  }
};
