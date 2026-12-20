var navigatorIncomingMessagesDefineProperty = Object.defineProperty;
var navigatorIncomingMessagesSetName = __name(
  (target, value) => navigatorIncomingMessagesDefineProperty(target, "name", { value, configurable: true }),
  "__name",
);
var NavigatorIncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  constructor(navigator) {
    this._navigator = navigator;
    let communication = this._navigator.communication;
    communication.addHabboConnectionMessageEvent(new UserObjectEvent(this.wrap(this.onUserObject)));
    communication.addHabboConnectionMessageEvent(new UserRightsMessageEvent(this.wrap(this.onUserRights)));
    communication.addHabboConnectionMessageEvent(new OfficialRoomsEvent(this.wrap(this.onOfficialRooms)));
    communication.addHabboConnectionMessageEvent(
      new GuestRoomSearchResultEvent(this.wrap(this.onGuestRoomSearchResult)),
    );
    communication.addHabboConnectionMessageEvent(
      new PopularRoomTagsResultEvent(this.wrap(this.onPopularRoomTagsResult)),
    );
    communication.addHabboConnectionMessageEvent(
      new CategoriesWithVisitorCountEvent(this.wrap(this.onCategoriesWithVisitorCount)),
    );
    communication.addHabboConnectionMessageEvent(new RoomEventEvent(this.wrap(this.onRoomEventEvent)));
    communication.addHabboConnectionMessageEvent(new RoomEventCancelEvent(this.wrap(this.onRoomEventCancel)));
    communication.addHabboConnectionMessageEvent(
      new CanCreateRoomEventEvent(this.wrap(this.onCanCreateRoomEventEvent)),
    );
    communication.addHabboConnectionMessageEvent(new RoomEntryInfoMessageEvent(this.wrap(this.onRoomEnter)));
    communication.addHabboConnectionMessageEvent(new CloseConnectionMessageEvent(this.wrap(this.onRoomExit)));
    communication.addHabboConnectionMessageEvent(new GetGuestRoomResultEvent(this.wrap(this.onRoomInfo)));
    communication.addHabboConnectionMessageEvent(new FlatCreatedEvent(this.wrap(this.onFlatCreated)));
    communication.addHabboConnectionMessageEvent(new Game2GameStartedMessageEvent(this.wrap(this.onGameStarted)));
    communication.addHabboConnectionMessageEvent(new ScrSendUserInfoEvent(this.wrap(this.onSubscriptionInfo)));
    communication.addHabboConnectionMessageEvent(new RoomForwardMessageEvent(this.wrap(this.onRoomForward)));
    communication.addHabboConnectionMessageEvent(new NavigatorSettingsEvent(this.wrap(this.onNavigatorSettings)));
    communication.addHabboConnectionMessageEvent(new ConvertedRoomIdEvent(this.wrap(this.onConvertedRoomId)));
    communication.addHabboConnectionMessageEvent(new UserFlatCatsEvent(this.wrap(this.onUserFlatCats)));
    communication.addHabboConnectionMessageEvent(new UserEventCatsEvent(this.wrap(this.onUserEventCats)));
    communication.addHabboConnectionMessageEvent(new RoomSettingsDataEvent(this.wrap(this.onRoomSettingsData)));
    communication.addHabboConnectionMessageEvent(new RoomSettingsErrorEvent(this.wrap(this.onRoomSettingsError)));
    communication.addHabboConnectionMessageEvent(new RoomSettingsSavedEvent(this.wrap(this.onRoomSettingsSaved)));
    communication.addHabboConnectionMessageEvent(
      new RoomSettingsSaveErrorEvent(this.wrap(this.onRoomSettingsSaveError)),
    );
    communication.addHabboConnectionMessageEvent(new RoomInfoUpdatedEvent(this.wrap(this.onRoomInfoUpdated)));
    communication.addHabboConnectionMessageEvent(
      new RoomFilterSettingsMessageEvent(this.wrap(this.onRoomFilterSettings)),
    );
    communication.addHabboConnectionMessageEvent(new FavouritesEvent(this.wrap(this.onFavourites)));
    communication.addHabboConnectionMessageEvent(new FavouriteChangedEvent(this.wrap(this.onFavouriteChanged)));
    communication.addHabboConnectionMessageEvent(new FlatControllersEvent(this.wrap(this.onFlatControllers)));
    communication.addHabboConnectionMessageEvent(new FlatControllerAddedEvent(this.wrap(this.onFlatControllerAdded)));
    communication.addHabboConnectionMessageEvent(
      new FlatControllerRemovedEvent(this.wrap(this.onFlatControllerRemoved)),
    );
    communication.addHabboConnectionMessageEvent(new BannedUsersFromRoomEvent(this.wrap(this.onBannedUsersFromRoom)));
    communication.addHabboConnectionMessageEvent(new UserUnbannedFromRoomEvent(this.wrap(this.onUserUnbannedFromRoom)));
    communication.addHabboConnectionMessageEvent(new NoSuchFlatEvent(this.wrap(this.onNoSuchFlat)));
    communication.addHabboConnectionMessageEvent(new RoomRatingEvent(this.wrap(this.onRoomRating)));
    communication.addHabboConnectionMessageEvent(new CanCreateRoomEvent(this.wrap(this.onCanCreateRoom)));
    communication.addHabboConnectionMessageEvent(
      new ShowEnforceRoomCategoryDialogEvent(this.wrap(this.onEnforceRoomCategorySelection)),
    );
    communication.addHabboConnectionMessageEvent(new GenericErrorEvent(this.wrap(this.onError)));
    communication.addHabboConnectionMessageEvent(new DoorbellMessageEvent(this.wrap(this.onDoorbell)));
    communication.addHabboConnectionMessageEvent(new FlatAccessibleMessageEvent(this.wrap(this.onDoorOpened)));
    communication.addHabboConnectionMessageEvent(new FlatAccessDeniedMessageEvent(this.wrap(this.onFlatAccessDenied)));
    communication.addHabboConnectionMessageEvent(new CantConnectMessageEvent(this.wrap(this.onCantConnect)));
    communication.addHabboConnectionMessageEvent(new FriendListUpdateEvent(this.wrap(this.onFriendListUpdate)));
    communication.addHabboConnectionMessageEvent(
      new FriendListFragmentMessageEvent(this.wrap(this.onFriendsListFragment)),
    );
    communication.addHabboConnectionMessageEvent(
      new CompetitionRoomsDataMessageEvent(this.wrap(this.onCompetitionData)),
    );
    communication.addHabboConnectionMessageEvent(
      new NoOwnedRoomsAlertMessageEvent(this.wrap(this.onNoOwnedRoomsAlert)),
    );
    communication.addHabboConnectionMessageEvent(new MuteAllInRoomEvent(this.wrap(this.onMuteAllEvent)));
  }
  static {
    navigatorIncomingMessagesSetName(this, "IncomingMessages");
  }
  wrap(handler) {
    return handler;
  }
  get data() {
    return this._navigator.data;
  }
  onMuteAllEvent = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, MuteAllInRoomParser);
    if (parser == null) return;
    let enteredGuestRoom = this._navigator.data.enteredGuestRoom;
    if (parser != null && enteredGuestRoom != null) {
      enteredGuestRoom.allInRoomMuted = parser.allMuted;
      this._navigator.roomInfoViewCtrl?.refreshButtons(enteredGuestRoom);
    }
  }, "onMuteAllEvent");
  onNoSuchFlat = navigatorIncomingMessagesSetName((event) => {}, "onNoSuchFlat");
  onUserObject = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, UserObjectMessageParser);
    if (parser != null && parser != null) {
      this.data.avatarId = parser.id;
      this._navigator.send(new GetUserFlatCatsMessageComposer());
      this._navigator.send(new GetUserEventCatsMessageComposer());
    }
  }, "onUserObject");
  onUserRights = navigatorIncomingMessagesSetName((event) => {
    let userRights = event;
    if (userRights.securityLevel >= SecurityLevelEnum.MODERATOR) {
      this.data.eventMod = true;
    }
    if (userRights.securityLevel >= SecurityLevelEnum.COMMUNITY) {
      this.data.roomPicker = true;
    }
  }, "onUserRights");
  onCategoriesWithVisitorCount = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, CategoriesWithVisitorCountParser);
    if (parser != null && parser?.data != null) {
      this.data.categoriesWithVisitorData = parser.data;
    }
  }, "onCategoriesWithVisitorCount");
  onOfficialRooms = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, OfficialRoomsMessageParser);
    if (parser != null && parser?.data != null) {
      this.data.officialRooms = parser.data;
      this.data.adRoom = parser.adRoom;
      this.data.promotedRooms = parser.promotedRooms;
    }
  }, "onOfficialRooms");
  onGuestRoomSearchResult = navigatorIncomingMessagesSetName((event) => {
    let data = ClassUtils.asType(event, GuestRoomSearchResultEvent)?.getParser()?.data;
    if (data != null) {
      this.data.guestRoomSearchResults = data;
    }
  }, "onGuestRoomSearchResult");
  onPopularRoomTagsResult = navigatorIncomingMessagesSetName((event) => {
    let data = ClassUtils.asType(event, PopularRoomTagsResultEvent)?.getParser()?.data;
    if (data != null) {
      this.data.popularTags = data;
    }
  }, "onPopularRoomTagsResult");
  onRoomEventEvent = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, RoomEventMessageParser);
    if (parser != null) {
      this.data.roomEventData = parser?.data != null && parser.data.ownerAvatarId > 0 ? parser.data : null;
      this._navigator.roomEventInfoCtrl?.refresh();
    }
  }, "onRoomEventEvent");
  onRoomEventCancel = navigatorIncomingMessagesSetName((event) => {
    this.data.roomEventData = null;
    this._navigator.roomEventInfoCtrl?.refresh();
  }, "onRoomEventCancel");
  onCanCreateRoomEventEvent = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, CanCreateRoomEventMessageParser);
    if (parser != null) {
      if (parser?.canCreateEvent) {
        this._navigator.roomEventViewCtrl?.show();
      } else {
        if (parser != null) {
          new NavigatorSimpleAlertView(
            this._navigator,
            "${navigator.cannotcreateevent.title}",
            "${navigator.cannotcreateevent.error." + parser.errorCode + "}",
          ).show();
        }
      }
    }
  }, "onCanCreateRoomEventEvent");
  onRoomEnter = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, RoomEntryInfoMessageParser);
    if (parser != null && parser != null) {
      this.data.onRoomEnter(parser);
      this.closeOpenCantConnectAlerts();
      this._navigator.roomInfoViewCtrl?.close();
      this._navigator.send(new GetGuestRoomMessageComposer(parser.guestRoomId, true, false));
      this._navigator.roomEventInfoCtrl?.refresh();
      this._navigator.roomEventViewCtrl?.close();
      this._navigator.roomSettingsCtrl?.close();
      this._navigator.roomFilterCtrl?.close();
      HabboWebTools.closeNews();
    }
  }, "onRoomEnter");
  onRoomInfo = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, GetGuestRoomResultMessageParser);
    if (parser != null && !(parser == null || parser.data == null))
      if (parser.enterRoom) {
        this.data.enteredRoom = parser.data;
        this.data.currentRoomIsStaffPick = parser.staffPick;
        if (!(this.data.createdFlatId === parser.data.flatId) && parser.data.displayRoomEntryAd) {
          this.requestRoomEnterAd();
        }
        this.data.createdFlatId = 0;
        if ((this.data.enteredGuestRoom?.habboGroupId ?? 0) > 0 && this._navigator.roomEventInfoCtrl != null) {
          this._navigator.roomEventInfoCtrl.expanded = false;
          this._navigator.roomEventInfoCtrl.refresh();
        }
        let andResetSessionTags = this._navigator.data.getAndResetSessionTags();
        if (andResetSessionTags != null) {
          this._navigator.send(andResetSessionTags.getMsg());
        }
      } else if (parser.roomForward) {
        if (parser.openingConnection) this._navigator.goToRoom(parser.data.flatId, false, "", -1, true);
        else if (
          parser.data.doorMode === RoomSettingsData.DOORMODE_CLOSED &&
          !parser.isGroupMember &&
          this._navigator.sessionData.userName !== parser.data.ownerName
        )
          this._navigator.doorbell?.show(parser.data);
        else if (
          parser.data.doorMode === RoomSettingsData.DOORMODE_PASSWORD &&
          this._navigator.sessionData.userName !== parser.data.ownerName &&
          !parser.isGroupMember
        )
          this._navigator.passwordInput?.show(parser.data);
        else {
          if (
            parser.data.doorMode === RoomSettingsData.DOORMODE_NOOBS_ONLY &&
            !this._navigator.sessionData.isAmbassador &&
            !this._navigator.sessionData.isRealNoob &&
            !this._navigator.sessionData.isAnyRoomController
          )
            return;
          this._navigator.goToRoom(parser.data.flatId, false);
        }
      } else if (parser.data.flatId === this.data.enteredGuestRoom?.flatId) {
        this.data.enteredRoom = parser.data;
        this.data.currentRoomIsStaffPick = parser.staffPick;
        this._navigator.roomInfoViewCtrl?.reload();
      }
  }, "onRoomInfo");
  requestRoomEnterAd() {
    if (this._navigator.getProperty("roomenterad.habblet.enabled") === "true") {
      HabboWebTools.openRoomEnterAd();
    }
  }
  onFlatCreated = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, FlatCreatedMessageParser);
    if (parser != null && parser != null) {
      ErrorReportStorage.addDebugData("IncomingEvent", `Flat created: ${parser.flatId}, ${parser.flatName}`);
      this.data.createdFlatId = parser.flatId;
      this._navigator.goToRoom(parser.flatId, true);
      this._navigator.mainViewCtrl?.reloadRoomList(Tabs.SEARCHTYPE_MY_ROOMS);
      this._navigator.goToMainView();
      this._navigator.closeNavigator();
    }
  }, "onFlatCreated");
  onGameStarted = navigatorIncomingMessagesSetName((event) => {
    this._navigator.mainViewCtrl?.close();
  }, "onGameStarted");
  onSubscriptionInfo = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, ScrSendUserInfoMessageParser);
    if (parser != null) {
      this.data.hcMember = (parser?.daysToPeriodEnd ?? 0) > 0;
    }
  }, "onSubscriptionInfo");
  onRoomForward = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, RoomForwardMessageParser);
    if (parser != null && parser != null) {
      this.forwardToRoom(parser.roomId);
    }
  }, "onRoomForward");
  onConvertedRoomId = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, ConvertedRoomIdMessageParser);
    if (parser != null && parser != null) {
      if (this._navigator.webRoomReport) {
        this._navigator.habboHelp?.reportRoom(parser.convertedId, this._navigator.webRoomReportedName ?? "", "");
      } else {
        this.forwardToRoom(parser.convertedId);
      }
    }
  }, "onConvertedRoomId");
  onNavigatorSettings = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, NavigatorSettingsMessageParser);
    if (parser == null || parser == null) return;
    let isFirstSettings = !this._navigator.data.settingsReceived;
    this._navigator.data.homeRoomId = parser.homeRoomId;
    this._navigator.data.settingsReceived = true;
    this._navigator.mainViewCtrl?.refresh();
    let forwardType = -1;
    let forwardId = -1;
    if (isFirstSettings && (this._navigator.flags & HabboComponentFlags.ROOM_VIEWER_MODE) === 0) {
      let shouldOpenNavigator = false;
      let noRoomToEnter = parser.roomIdToEnter <= 0;
      if (this._navigator.propertyExists("friend.id")) {
        forwardType = 0;
        this._navigator.send(new FollowFriendMessageComposer(Number(this._navigator.getProperty("friend.id"))));
      }
      if (this._navigator.propertyExists("forward.type") && this._navigator.propertyExists("forward.id")) {
        forwardType = Number(this._navigator.getProperty("forward.type"));
        forwardId = Number(this._navigator.getProperty("forward.id"));
      }
      if (forwardType === 2) this.forwardToRoom(forwardId);
      else if (forwardType === -1 && !noRoomToEnter) {
        let roomIdToEnter = parser.roomIdToEnter;
        if (roomIdToEnter !== this._navigator.data.homeRoomId) {
          this._navigator.goToRoom(roomIdToEnter, true);
        } else {
          if (!this._navigator.goToHomeRoom()) {
            shouldOpenNavigator = true;
          }
        }
      }
      if (shouldOpenNavigator && !this._navigator.mainViewCtrl?.isOpen()) {
        this._navigator.mainViewCtrl?.onNavigatorToolBarIconClick();
      }
    } else this._navigator.roomInfoViewCtrl?.reload();
  }, "onNavigatorSettings");
  onRoomExit = navigatorIncomingMessagesSetName((event) => {
    this.data.onRoomExit();
    this._navigator.roomInfoViewCtrl?.close();
    this._navigator.roomEventInfoCtrl?.close();
    this._navigator.roomEventViewCtrl?.close();
    this._navigator.roomSettingsCtrl?.close();
    this._navigator.roomFilterCtrl?.close();
    if (this._navigator.getBoolean("news.auto_popup.enabled")) {
      HabboWebTools.openNews();
    }
  }, "onRoomExit");
  onUserFlatCats = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, UserFlatCatsMessageParser);
    if (parser == null || parser?.nodes == null) return;
    this._navigator.data.categories = parser.nodes;
    this._navigator.tabs.getTab(Tabs.TAB_ROOMS)?.tabPageDecorator?.prepareRoomCategories();
  }, "onUserFlatCats");
  onUserEventCats = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, UserEventCatsMessageParser);
    if (parser != null && parser?.eventCategories != null) {
      this._navigator.data.eventCategories = parser.eventCategories;
    }
  }, "onUserEventCats");
  onRoomSettingsData = navigatorIncomingMessagesSetName((event) => {
    try {
      let parser = ClassUtils.getParserAs(event, RoomSettingsDataMessageParser);
      if (parser == null) return;
      if (parser?.data != null) {
        this._navigator.roomSettingsCtrl?.onRoomSettings(parser.data);
      }
    } catch {}
  }, "onRoomSettingsData");
  onRoomFilterSettings = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, RoomFilterSettingsMessageParser);
    if (parser != null && parser != null) {
      this._navigator.roomFilterCtrl?.onRoomFilterSettings(parser.badWords);
    }
  }, "onRoomFilterSettings");
  onRoomSettingsError = navigatorIncomingMessagesSetName((event) => {
    ClassUtils.getParserAs(event, RoomSettingsErrorMessageParser) != null;
  }, "onRoomSettingsError");
  onRoomSettingsSaved = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, RoomSettingsSavedMessageParser);
    if (parser != null && parser != null) {
      ErrorReportStorage.addDebugData("IncomingEvent", `Room settings saved: ${parser.roomId}`);
      this._navigator.mainViewCtrl?.reloadRoomList(Tabs.SEARCHTYPE_MY_ROOMS);
    }
  }, "onRoomSettingsSaved");
  onRoomSettingsSaveError = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, RoomSettingsSaveErrorMessageParser);
    if (parser != null && parser != null) {
      this._navigator.roomSettingsCtrl?.onRoomSettingsSaveError(parser.roomId, parser.errorCode, parser.info);
    }
  }, "onRoomSettingsSaveError");
  onRoomInfoUpdated = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, RoomInfoUpdatedMessageParser);
    if (parser != null && parser != null) {
      this._navigator.send(new GetGuestRoomMessageComposer(parser.flatId, false, false));
    }
  }, "onRoomInfoUpdated");
  onFavourites = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, FavouritesMessageParser);
    if (parser != null && parser != null) {
      this._navigator.data.onFavourites(parser);
    }
  }, "onFavourites");
  onFavouriteChanged = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, FavouriteChangedMessageParser);
    if (parser != null && parser != null) {
      this._navigator.data.favouriteChanged(parser.flatId, parser.added);
      this._navigator.roomInfoViewCtrl?.reload();
      this._navigator.mainViewCtrl?.refresh();
    }
  }, "onFavouriteChanged");
  onCanCreateRoom = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, CanCreateRoomMessageParser);
    if (parser == null || parser == null) return;
    if (parser.resultCode === 0) {
      this._navigator.roomCreateViewCtrl?.show();
      return;
    }
    this._navigator.registerParameter("navigator.createroom.limitreached", "limit", `${parser.roomLimit}`);
    (this._navigator.sessionData.hasVip
      ? new NavigatorSimpleAlertView(
          this._navigator,
          "${navigator.createroom.error}",
          "${navigator.createroom.limitreached}",
        )
      : new ClubPromoAlertView(
          this._navigator,
          "${navigator.createroom.error}",
          "${navigator.createroom.limitreached}",
          "${navigator.createroom.vippromo}",
        )
    ).show();
  }, "onCanCreateRoom");
  onFlatControllers = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, FlatControllersMessageParser);
    if (parser != null && parser != null) {
      this._navigator.roomSettingsCtrl?.onFlatControllers(parser.roomId, parser.controllers);
    }
  }, "onFlatControllers");
  onFlatControllerAdded = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, FlatControllerAddedMessageParser);
    if (parser != null && parser?.data != null) {
      this._navigator.roomSettingsCtrl?.onFlatControllerAdded(parser.flatId, parser.data);
    }
  }, "onFlatControllerAdded");
  onFlatControllerRemoved = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, FlatControllerRemovedMessageParser);
    if (parser != null && parser != null) {
      this._navigator.roomSettingsCtrl?.onFlatControllerRemoved(parser.flatId, parser.userId);
    }
  }, "onFlatControllerRemoved");
  onBannedUsersFromRoom = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, BannedUsersFromRoomParser);
    if (parser != null && parser != null) {
      this._navigator.roomSettingsCtrl?.onBannedUsersFromRoom(parser.roomId, parser.bannedUsers);
    }
  }, "onBannedUsersFromRoom");
  onUserUnbannedFromRoom = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, UserUnbannedFromRoomParser);
    if (parser != null && parser != null) {
      this._navigator.roomSettingsCtrl?.onUserUnbannedFromRoom(parser.roomId, parser.userId);
    }
  }, "onUserUnbannedFromRoom");
  onError = navigatorIncomingMessagesSetName((event) => {
    switch (event.getParser().errorCode) {
      case -100002:
        this._navigator.passwordInput?.showRetry();
        break;
      case -100003: {
        let localizationKey = "notification.room_locked";
        let text = this._navigator.getText(localizationKey);
        this._navigator.windowManager.alert(
          "${generic.alert.title}",
          text === localizationKey ? "This room is open only to friends of the owner." : text,
          0,
          null,
        );
        break;
      }
      case 4009:
        this._navigator.windowManager.alert(
          "${generic.alert.title}",
          "${navigator.alert.need.to.be.vip}",
          0,
          this.closeAlert,
        );
        break;
      case 4010:
        this._navigator.windowManager.alert(
          "${generic.alert.title}",
          "${navigator.alert.invalid_room_name}",
          0,
          this.closeAlert,
        );
        break;
      case 4011:
        this._navigator.windowManager.alert(
          "${generic.alert.title}",
          "${navigator.alert.cannot_perm_ban}",
          0,
          this.closeAlert,
        );
        break;
      case 4013:
        this._navigator.windowManager.alert(
          "${generic.alert.title}",
          "${navigator.alert.room_in_maintenance}",
          0,
          this.closeAlert,
        );
        break;
      case -100005:
        this._navigator.windowManager.alert(
          "${generic.alert.title}",
          "${notification.nft_token_required}",
          0,
          this.closeAlert,
        );
        break;
    }
  }, "onError");
  onDoorbell = navigatorIncomingMessagesSetName((event) => {
    if (event.userName === "") {
      this._navigator.doorbell?.showWaiting();
    }
  }, "onDoorbell");
  onDoorOpened = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, FlatAccessibleMessageParser);
    if (parser != null && parser != null && (parser.userName == null || parser.userName.length === 0)) {
      this._navigator.doorbell?.hide();
    }
  }, "onDoorOpened");
  onRoomRating = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, RoomRatingMessageParser);
    if (parser != null && parser != null) {
      this._navigator.data.currentRoomRating = parser.rating;
      this._navigator.data.canRate = parser.canRate;
      this._navigator.roomInfoViewCtrl?.reload();
    }
  }, "onRoomRating");
  onFlatAccessDenied = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, FlatAccessDeniedMessageParser);
    if (parser != null && parser != null && (parser.userName == null || parser.userName === "")) {
      this._navigator.doorbell?.showNoAnswer();
    }
  }, "onFlatAccessDenied");
  onFriendsListFragment = navigatorIncomingMessagesSetName((event) => {
    this._navigator.data.friendList.onFriendsListFragment(event);
  }, "onFriendsListFragment");
  onFriendListUpdate = navigatorIncomingMessagesSetName((event) => {
    this._navigator.data.friendList.onFriendListUpdate(event);
    this._navigator.roomSettingsCtrl?.onFriendListUpdate();
  }, "onFriendListUpdate");
  onCompetitionData = navigatorIncomingMessagesSetName((event) => {
    this._navigator.data.competitionRoomsData = event.getParser().data;
  }, "onCompetitionData");
  forwardToRoom(roomId) {
    this._navigator.send(new GetGuestRoomMessageComposer(roomId, false, true));
    this._navigator.trackNavigationDataPoint("Room Forward", "go.roomforward", "", roomId);
  }
  onNoOwnedRoomsAlert = navigatorIncomingMessagesSetName((event) => {
    this._navigator.startRoomCreation();
  }, "onNoOwnedRoomsAlert");
  closeOpenCantConnectAlerts() {
    let desktopWindow = this._navigator.windowManager.getWindowContext(2)?.getDesktopWindow() ?? null;
    if (desktopWindow == null) return;
    let alertWindows = [];
    for (let i = 0; i < desktopWindow.numChildren; i++) {
      let child = desktopWindow.getChildAt(i);
      if (child != null && child.tags.includes("SimpleAlertView")) {
        alertWindows.push(child);
      }
    }
    for (let alertWindow of alertWindows) NavigatorAlertView.findAlertView(alertWindow)?.dispose();
  }
  onCantConnect = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, CantConnectMessageParser);
    if (parser == null || parser == null) return;
    let alertView;
    switch (parser.reason) {
      case CantConnectMessageParser.REASON_FULL:
        alertView = new NavigatorSimpleAlertView(
          this._navigator,
          "${navigator.guestroomfull.title}",
          "${navigator.guestroomfull.text}",
        );
        break;
      case CantConnectMessageParser.REASON_QUEUE_ERROR:
        alertView = new NavigatorSimpleAlertView(
          this._navigator,
          "${room.queue.error.title}",
          "${room.queue.error." + parser.parameter + "}",
        );
        break;
      case CantConnectMessageParser.REASON_BANNED:
        alertView = new NavigatorSimpleAlertView(
          this._navigator,
          "${navigator.banned.title}",
          "${navigator.banned.text}",
        );
        break;
      case CantConnectMessageParser.REASON_BLOCKED:
        alertView = new NavigatorSimpleAlertView(
          this._navigator,
          "${navigator.blocked.title}",
          "${navigator.blocked.text}",
        );
        break;
      default:
        alertView = new NavigatorSimpleAlertView(
          this._navigator,
          "${room.queue.error.title}",
          "${room.queue.error.title}",
        );
        break;
    }
    alertView.show();
    this._navigator.send(new QuitMessageComposer());
    let habboToolbarEvent = new HabboToolbarEvent(HabboToolbarEvent.TOOLBAR_CLICK);
    habboToolbarEvent.iconId = HabboToolbarIconEnum.RECEPTION;
    this._navigator.toolbar?.events.dispatchEvent?.(habboToolbarEvent);
  }, "onCantConnect");
  onEnforceRoomCategorySelection = navigatorIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, ShowEnforceRoomCategoryDialogParser);
    if (parser != null && parser != null) {
      this._navigator.enforceCategoryCtrl?.show(parser.selectionType);
    }
  }, "onEnforceRoomCategorySelection");
  closeAlert = navigatorIncomingMessagesSetName((alertWindow, event) => {
    alertWindow.dispose();
  }, "closeAlert");
};
