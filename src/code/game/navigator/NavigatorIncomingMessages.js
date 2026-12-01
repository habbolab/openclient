var navigatorIncomingMessagesDefineProperty = Object.defineProperty;
var navigatorIncomingMessagesSetName = __name(
  (i, e) => navigatorIncomingMessagesDefineProperty(i, "name", { value: e, configurable: true }),
  "__name",
);
var NavigatorIncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  constructor(e) {
    this._navigator = e;
    let t = this._navigator.communication;
    t.addHabboConnectionMessageEvent(new UserObjectEvent(this.wrap(this.onUserObject)));
    t.addHabboConnectionMessageEvent(new UserRightsMessageEvent(this.wrap(this.onUserRights)));
    t.addHabboConnectionMessageEvent(new OfficialRoomsEvent(this.wrap(this.onOfficialRooms)));
    t.addHabboConnectionMessageEvent(new GuestRoomSearchResultEvent(this.wrap(this.onGuestRoomSearchResult)));
    t.addHabboConnectionMessageEvent(new PopularRoomTagsResultEvent(this.wrap(this.onPopularRoomTagsResult)));
    t.addHabboConnectionMessageEvent(new CategoriesWithVisitorCountEvent(this.wrap(this.onCategoriesWithVisitorCount)));
    t.addHabboConnectionMessageEvent(new RoomEventEvent(this.wrap(this.onRoomEventEvent)));
    t.addHabboConnectionMessageEvent(new RoomEventCancelEvent(this.wrap(this.onRoomEventCancel)));
    t.addHabboConnectionMessageEvent(new CanCreateRoomEventEvent(this.wrap(this.onCanCreateRoomEventEvent)));
    t.addHabboConnectionMessageEvent(new RoomEntryInfoMessageEvent(this.wrap(this.onRoomEnter)));
    t.addHabboConnectionMessageEvent(new CloseConnectionMessageEvent(this.wrap(this.onRoomExit)));
    t.addHabboConnectionMessageEvent(new GetGuestRoomResultEvent(this.wrap(this.onRoomInfo)));
    t.addHabboConnectionMessageEvent(new FlatCreatedEvent(this.wrap(this.onFlatCreated)));
    t.addHabboConnectionMessageEvent(new Game2GameStartedMessageEvent(this.wrap(this.onGameStarted)));
    t.addHabboConnectionMessageEvent(new ScrSendUserInfoEvent(this.wrap(this.onSubscriptionInfo)));
    t.addHabboConnectionMessageEvent(new RoomForwardMessageEvent(this.wrap(this.onRoomForward)));
    t.addHabboConnectionMessageEvent(new NavigatorSettingsEvent(this.wrap(this.onNavigatorSettings)));
    t.addHabboConnectionMessageEvent(new ConvertedRoomIdEvent(this.wrap(this.onConvertedRoomId)));
    t.addHabboConnectionMessageEvent(new UserFlatCatsEvent(this.wrap(this.onUserFlatCats)));
    t.addHabboConnectionMessageEvent(new UserEventCatsEvent(this.wrap(this.onUserEventCats)));
    t.addHabboConnectionMessageEvent(new RoomSettingsDataEvent(this.wrap(this.onRoomSettingsData)));
    t.addHabboConnectionMessageEvent(new RoomSettingsErrorEvent(this.wrap(this.onRoomSettingsError)));
    t.addHabboConnectionMessageEvent(new RoomSettingsSavedEvent(this.wrap(this.onRoomSettingsSaved)));
    t.addHabboConnectionMessageEvent(new RoomSettingsSaveErrorEvent(this.wrap(this.onRoomSettingsSaveError)));
    t.addHabboConnectionMessageEvent(new RoomInfoUpdatedEvent(this.wrap(this.onRoomInfoUpdated)));
    t.addHabboConnectionMessageEvent(new RoomFilterSettingsMessageEvent(this.wrap(this.onRoomFilterSettings)));
    t.addHabboConnectionMessageEvent(new FavouritesEvent(this.wrap(this.onFavourites)));
    t.addHabboConnectionMessageEvent(new FavouriteChangedEvent(this.wrap(this.onFavouriteChanged)));
    t.addHabboConnectionMessageEvent(new FlatControllersEvent(this.wrap(this.onFlatControllers)));
    t.addHabboConnectionMessageEvent(new FlatControllerAddedEvent(this.wrap(this.onFlatControllerAdded)));
    t.addHabboConnectionMessageEvent(new FlatControllerRemovedEvent(this.wrap(this.onFlatControllerRemoved)));
    t.addHabboConnectionMessageEvent(new BannedUsersFromRoomEvent(this.wrap(this.onBannedUsersFromRoom)));
    t.addHabboConnectionMessageEvent(new UserUnbannedFromRoomEvent(this.wrap(this.onUserUnbannedFromRoom)));
    t.addHabboConnectionMessageEvent(new NoSuchFlatEvent(this.wrap(this.onNoSuchFlat)));
    t.addHabboConnectionMessageEvent(new RoomRatingEvent(this.wrap(this.onRoomRating)));
    t.addHabboConnectionMessageEvent(new CanCreateRoomEvent(this.wrap(this.onCanCreateRoom)));
    t.addHabboConnectionMessageEvent(
      new ShowEnforceRoomCategoryDialogEvent(this.wrap(this.onEnforceRoomCategorySelection)),
    );
    t.addHabboConnectionMessageEvent(new GenericErrorEvent(this.wrap(this.onError)));
    t.addHabboConnectionMessageEvent(new DoorbellMessageEvent(this.wrap(this.onDoorbell)));
    t.addHabboConnectionMessageEvent(new FlatAccessibleMessageEvent(this.wrap(this.onDoorOpened)));
    t.addHabboConnectionMessageEvent(new FlatAccessDeniedMessageEvent(this.wrap(this.onFlatAccessDenied)));
    t.addHabboConnectionMessageEvent(new CantConnectMessageEvent(this.wrap(this.onCantConnect)));
    t.addHabboConnectionMessageEvent(new FriendListUpdateEvent(this.wrap(this.onFriendListUpdate)));
    t.addHabboConnectionMessageEvent(new FriendListFragmentMessageEvent(this.wrap(this.onFriendsListFragment)));
    t.addHabboConnectionMessageEvent(new CompetitionRoomsDataMessageEvent(this.wrap(this.onCompetitionData)));
    t.addHabboConnectionMessageEvent(new NoOwnedRoomsAlertMessageEvent(this.wrap(this.onNoOwnedRoomsAlert)));
    t.addHabboConnectionMessageEvent(new MuteAllInRoomEvent(this.wrap(this.onMuteAllEvent)));
  }
  static {
    navigatorIncomingMessagesSetName(this, "IncomingMessages");
  }
  wrap(e) {
    return e;
  }
  get data() {
    return this._navigator.data;
  }
  onMuteAllEvent = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, MuteAllInRoomParser);
    if (t == null) return;
    let r = this._navigator.data.enteredGuestRoom;
    if (t != null && r != null) {
      r.allInRoomMuted = t.allMuted;
      this._navigator.roomInfoViewCtrl?.refreshButtons(r);
    }
  }, "onMuteAllEvent");
  onNoSuchFlat = navigatorIncomingMessagesSetName((e) => {}, "onNoSuchFlat");
  onUserObject = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, UserObjectMessageParser);
    if (t != null && t != null) {
      this.data.avatarId = t.id;
      this._navigator.send(new GetUserFlatCatsMessageComposer());
      this._navigator.send(new GetUserEventCatsMessageComposer());
    }
  }, "onUserObject");
  onUserRights = navigatorIncomingMessagesSetName((e) => {
    let t = e;
    if (t.securityLevel >= SecurityLevelEnum.MODERATOR) {
      this.data.eventMod = true;
    }
    if (t.securityLevel >= SecurityLevelEnum.COMMUNITY) {
      this.data.roomPicker = true;
    }
  }, "onUserRights");
  onCategoriesWithVisitorCount = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, CategoriesWithVisitorCountParser);
    if (t != null && t?.data != null) {
      this.data.categoriesWithVisitorData = t.data;
    }
  }, "onCategoriesWithVisitorCount");
  onOfficialRooms = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, OfficialRoomsMessageParser);
    if (t != null && t?.data != null) {
      this.data.officialRooms = t.data;
      this.data.adRoom = t.adRoom;
      this.data.promotedRooms = t.promotedRooms;
    }
  }, "onOfficialRooms");
  onGuestRoomSearchResult = navigatorIncomingMessagesSetName((e) => {
    let r = ClassUtils.asType(e, GuestRoomSearchResultEvent)?.getParser()?.data;
    if (r != null) {
      this.data.guestRoomSearchResults = r;
    }
  }, "onGuestRoomSearchResult");
  onPopularRoomTagsResult = navigatorIncomingMessagesSetName((e) => {
    let r = ClassUtils.asType(e, PopularRoomTagsResultEvent)?.getParser()?.data;
    if (r != null) {
      this.data.popularTags = r;
    }
  }, "onPopularRoomTagsResult");
  onRoomEventEvent = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, RoomEventMessageParser);
    if (t != null) {
      this.data.roomEventData = t?.data != null && t.data.ownerAvatarId > 0 ? t.data : null;
      this._navigator.roomEventInfoCtrl?.refresh();
    }
  }, "onRoomEventEvent");
  onRoomEventCancel = navigatorIncomingMessagesSetName((e) => {
    this.data.roomEventData = null;
    this._navigator.roomEventInfoCtrl?.refresh();
  }, "onRoomEventCancel");
  onCanCreateRoomEventEvent = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, CanCreateRoomEventMessageParser);
    if (t != null) {
      if (t?.canCreateEvent) {
        this._navigator.roomEventViewCtrl?.show();
      } else {
        if (t != null) {
          new NavigatorSimpleAlertView(
            this._navigator,
            "${navigator.cannotcreateevent.title}",
            "${navigator.cannotcreateevent.error." + t.errorCode + "}",
          ).show();
        }
      }
    }
  }, "onCanCreateRoomEventEvent");
  onRoomEnter = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, RoomEntryInfoMessageParser);
    if (t != null && t != null) {
      this.data.onRoomEnter(t);
      this.closeOpenCantConnectAlerts();
      this._navigator.roomInfoViewCtrl?.close();
      this._navigator.send(new GetGuestRoomMessageComposer(t.guestRoomId, true, false));
      this._navigator.roomEventInfoCtrl?.refresh();
      this._navigator.roomEventViewCtrl?.close();
      this._navigator.roomSettingsCtrl?.close();
      this._navigator.roomFilterCtrl?.close();
      HabboWebTools.closeNews();
    }
  }, "onRoomEnter");
  onRoomInfo = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, GetGuestRoomResultMessageParser);
    if (t != null && !(t == null || t.data == null))
      if (t.enterRoom) {
        this.data.enteredRoom = t.data;
        this.data.currentRoomIsStaffPick = t.staffPick;
        if (!(this.data.createdFlatId === t.data.flatId) && t.data.displayRoomEntryAd) {
          this.requestRoomEnterAd();
        }
        this.data.createdFlatId = 0;
        if ((this.data.enteredGuestRoom?.habboGroupId ?? 0) > 0 && this._navigator.roomEventInfoCtrl != null) {
          this._navigator.roomEventInfoCtrl.expanded = false;
          this._navigator.roomEventInfoCtrl.refresh();
        }
        let a = this._navigator.data.getAndResetSessionTags();
        if (a != null) {
          this._navigator.send(a.getMsg());
        }
      } else if (t.roomForward) {
        if (t.openingConnection) this._navigator.goToRoom(t.data.flatId, false, "", -1, true);
        else if (
          t.data.doorMode === RoomSettingsData.DOORMODE_CLOSED &&
          !t.isGroupMember &&
          this._navigator.sessionData.userName !== t.data.ownerName
        )
          this._navigator.doorbell?.show(t.data);
        else if (
          t.data.doorMode === RoomSettingsData.DOORMODE_PASSWORD &&
          this._navigator.sessionData.userName !== t.data.ownerName &&
          !t.isGroupMember
        )
          this._navigator.passwordInput?.show(t.data);
        else {
          if (
            t.data.doorMode === RoomSettingsData.DOORMODE_NOOBS_ONLY &&
            !this._navigator.sessionData.isAmbassador &&
            !this._navigator.sessionData.isRealNoob &&
            !this._navigator.sessionData.isAnyRoomController
          )
            return;
          this._navigator.goToRoom(t.data.flatId, false);
        }
      } else if (t.data.flatId === this.data.enteredGuestRoom?.flatId) {
        this.data.enteredRoom = t.data;
        this.data.currentRoomIsStaffPick = t.staffPick;
        this._navigator.roomInfoViewCtrl?.reload();
      }
  }, "onRoomInfo");
  requestRoomEnterAd() {
    if (this._navigator.getProperty("roomenterad.habblet.enabled") === "true") {
      HabboWebTools.openRoomEnterAd();
    }
  }
  onFlatCreated = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FlatCreatedMessageParser);
    if (t != null && t != null) {
      ErrorReportStorage.addDebugData("IncomingEvent", `Flat created: ${t.flatId}, ${t.flatName}`);
      this.data.createdFlatId = t.flatId;
      this._navigator.goToRoom(t.flatId, true);
      this._navigator.mainViewCtrl?.reloadRoomList(Tabs.SEARCHTYPE_MY_ROOMS);
      this._navigator.goToMainView();
      this._navigator.closeNavigator();
    }
  }, "onFlatCreated");
  onGameStarted = navigatorIncomingMessagesSetName((e) => {
    this._navigator.mainViewCtrl?.close();
  }, "onGameStarted");
  onSubscriptionInfo = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, ScrSendUserInfoMessageParser);
    if (t != null) {
      this.data.hcMember = (t?.daysToPeriodEnd ?? 0) > 0;
    }
  }, "onSubscriptionInfo");
  onRoomForward = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, RoomForwardMessageParser);
    if (t != null && t != null) {
      this.forwardToRoom(t.roomId);
    }
  }, "onRoomForward");
  onConvertedRoomId = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, ConvertedRoomIdMessageParser);
    if (t != null && t != null) {
      if (this._navigator.webRoomReport) {
        this._navigator.habboHelp?.reportRoom(t.convertedId, this._navigator.webRoomReportedName ?? "", "");
      } else {
        this.forwardToRoom(t.convertedId);
      }
    }
  }, "onConvertedRoomId");
  onNavigatorSettings = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, NavigatorSettingsMessageParser);
    if (t == null || t == null) return;
    let r = !this._navigator.data.settingsReceived;
    this._navigator.data.homeRoomId = t.homeRoomId;
    this._navigator.data.settingsReceived = true;
    this._navigator.mainViewCtrl?.refresh();
    let a = -1;
    let s = -1;
    if (r && (this._navigator.flags & HabboComponentFlags.ROOM_VIEWER_MODE) === 0) {
      let o = false;
      let d = t.roomIdToEnter <= 0;
      if (this._navigator.propertyExists("friend.id")) {
        a = 0;
        this._navigator.send(new FollowFriendMessageComposer(Number(this._navigator.getProperty("friend.id"))));
      }
      if (this._navigator.propertyExists("forward.type") && this._navigator.propertyExists("forward.id")) {
        a = Number(this._navigator.getProperty("forward.type"));
        s = Number(this._navigator.getProperty("forward.id"));
      }
      if (a === 2) this.forwardToRoom(s);
      else if (a === -1 && !d) {
        let c = t.roomIdToEnter;
        if (c !== this._navigator.data.homeRoomId) {
          this._navigator.goToRoom(c, true);
        } else {
          if (!this._navigator.goToHomeRoom()) {
            o = true;
          }
        }
      }
      if (o && !this._navigator.mainViewCtrl?.isOpen()) {
        this._navigator.mainViewCtrl?.onNavigatorToolBarIconClick();
      }
    } else this._navigator.roomInfoViewCtrl?.reload();
  }, "onNavigatorSettings");
  onRoomExit = navigatorIncomingMessagesSetName((e) => {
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
  onUserFlatCats = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, UserFlatCatsMessageParser);
    if (t == null || t?.nodes == null) return;
    this._navigator.data.categories = t.nodes;
    this._navigator.tabs.getTab(Tabs.TAB_ROOMS)?.tabPageDecorator?.prepareRoomCategories();
  }, "onUserFlatCats");
  onUserEventCats = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, UserEventCatsMessageParser);
    if (t != null && t?.eventCategories != null) {
      this._navigator.data.eventCategories = t.eventCategories;
    }
  }, "onUserEventCats");
  onRoomSettingsData = navigatorIncomingMessagesSetName((e) => {
    try {
      let t = ClassUtils.getParserAs(e, RoomSettingsDataMessageParser);
      if (t == null) return;
      if (t?.data != null) {
        this._navigator.roomSettingsCtrl?.onRoomSettings(t.data);
      }
    } catch {}
  }, "onRoomSettingsData");
  onRoomFilterSettings = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, RoomFilterSettingsMessageParser);
    if (t != null && t != null) {
      this._navigator.roomFilterCtrl?.onRoomFilterSettings(t.badWords);
    }
  }, "onRoomFilterSettings");
  onRoomSettingsError = navigatorIncomingMessagesSetName((e) => {
    ClassUtils.getParserAs(e, RoomSettingsErrorMessageParser) != null;
  }, "onRoomSettingsError");
  onRoomSettingsSaved = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, RoomSettingsSavedMessageParser);
    if (t != null && t != null) {
      ErrorReportStorage.addDebugData("IncomingEvent", `Room settings saved: ${t.roomId}`);
      this._navigator.mainViewCtrl?.reloadRoomList(Tabs.SEARCHTYPE_MY_ROOMS);
    }
  }, "onRoomSettingsSaved");
  onRoomSettingsSaveError = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, RoomSettingsSaveErrorMessageParser);
    if (t != null && t != null) {
      this._navigator.roomSettingsCtrl?.onRoomSettingsSaveError(t.roomId, t.errorCode, t.info);
    }
  }, "onRoomSettingsSaveError");
  onRoomInfoUpdated = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, RoomInfoUpdatedMessageParser);
    if (t != null && t != null) {
      this._navigator.send(new GetGuestRoomMessageComposer(t.flatId, false, false));
    }
  }, "onRoomInfoUpdated");
  onFavourites = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FavouritesMessageParser);
    if (t != null && t != null) {
      this._navigator.data.onFavourites(t);
    }
  }, "onFavourites");
  onFavouriteChanged = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FavouriteChangedMessageParser);
    if (t != null && t != null) {
      this._navigator.data.favouriteChanged(t.flatId, t.added);
      this._navigator.roomInfoViewCtrl?.reload();
      this._navigator.mainViewCtrl?.refresh();
    }
  }, "onFavouriteChanged");
  onCanCreateRoom = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, CanCreateRoomMessageParser);
    if (t == null || t == null) return;
    if (t.resultCode === 0) {
      this._navigator.roomCreateViewCtrl?.show();
      return;
    }
    this._navigator.registerParameter("navigator.createroom.limitreached", "limit", `${t.roomLimit}`);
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
  onFlatControllers = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FlatControllersMessageParser);
    if (t != null && t != null) {
      this._navigator.roomSettingsCtrl?.onFlatControllers(t.roomId, t.controllers);
    }
  }, "onFlatControllers");
  onFlatControllerAdded = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FlatControllerAddedMessageParser);
    if (t != null && t?.data != null) {
      this._navigator.roomSettingsCtrl?.onFlatControllerAdded(t.flatId, t.data);
    }
  }, "onFlatControllerAdded");
  onFlatControllerRemoved = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FlatControllerRemovedMessageParser);
    if (t != null && t != null) {
      this._navigator.roomSettingsCtrl?.onFlatControllerRemoved(t.flatId, t.userId);
    }
  }, "onFlatControllerRemoved");
  onBannedUsersFromRoom = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, BannedUsersFromRoomParser);
    if (t != null && t != null) {
      this._navigator.roomSettingsCtrl?.onBannedUsersFromRoom(t.roomId, t.bannedUsers);
    }
  }, "onBannedUsersFromRoom");
  onUserUnbannedFromRoom = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, UserUnbannedFromRoomParser);
    if (t != null && t != null) {
      this._navigator.roomSettingsCtrl?.onUserUnbannedFromRoom(t.roomId, t.userId);
    }
  }, "onUserUnbannedFromRoom");
  onError = navigatorIncomingMessagesSetName((e) => {
    switch (e.getParser().errorCode) {
      case -100002:
        this._navigator.passwordInput?.showRetry();
        break;
      case -100003: {
        let r = "notification.room_locked";
        let a = this._navigator.getText(r);
        this._navigator.windowManager.alert(
          "${generic.alert.title}",
          a === r ? "This room is open only to friends of the owner." : a,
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
  onDoorbell = navigatorIncomingMessagesSetName((e) => {
    if (e.userName === "") {
      this._navigator.doorbell?.showWaiting();
    }
  }, "onDoorbell");
  onDoorOpened = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FlatAccessibleMessageParser);
    if (t != null && t != null && (t.userName == null || t.userName.length === 0)) {
      this._navigator.doorbell?.hide();
    }
  }, "onDoorOpened");
  onRoomRating = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, RoomRatingMessageParser);
    if (t != null && t != null) {
      this._navigator.data.currentRoomRating = t.rating;
      this._navigator.data.canRate = t.canRate;
      this._navigator.roomInfoViewCtrl?.reload();
    }
  }, "onRoomRating");
  onFlatAccessDenied = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, FlatAccessDeniedMessageParser);
    if (t != null && t != null && (t.userName == null || t.userName === "")) {
      this._navigator.doorbell?.showNoAnswer();
    }
  }, "onFlatAccessDenied");
  onFriendsListFragment = navigatorIncomingMessagesSetName((e) => {
    this._navigator.data.friendList.onFriendsListFragment(e);
  }, "onFriendsListFragment");
  onFriendListUpdate = navigatorIncomingMessagesSetName((e) => {
    this._navigator.data.friendList.onFriendListUpdate(e);
    this._navigator.roomSettingsCtrl?.onFriendListUpdate();
  }, "onFriendListUpdate");
  onCompetitionData = navigatorIncomingMessagesSetName((e) => {
    this._navigator.data.competitionRoomsData = e.getParser().data;
  }, "onCompetitionData");
  forwardToRoom(e) {
    this._navigator.send(new GetGuestRoomMessageComposer(e, false, true));
    this._navigator.trackNavigationDataPoint("Room Forward", "go.roomforward", "", e);
  }
  onNoOwnedRoomsAlert = navigatorIncomingMessagesSetName((e) => {
    this._navigator.startRoomCreation();
  }, "onNoOwnedRoomsAlert");
  closeOpenCantConnectAlerts() {
    let t = this._navigator.windowManager.getWindowContext(2)?.getDesktopWindow() ?? null;
    if (t == null) return;
    let r = [];
    for (let a = 0; a < t.numChildren; a++) {
      let s = t.getChildAt(a);
      if (s != null && s.tags.includes("SimpleAlertView")) {
        r.push(s);
      }
    }
    for (let a of r) NavigatorAlertView.findAlertView(a)?.dispose();
  }
  onCantConnect = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, CantConnectMessageParser);
    if (t == null || t == null) return;
    let r;
    switch (t.reason) {
      case CantConnectMessageParser.REASON_FULL:
        r = new NavigatorSimpleAlertView(
          this._navigator,
          "${navigator.guestroomfull.title}",
          "${navigator.guestroomfull.text}",
        );
        break;
      case CantConnectMessageParser.REASON_QUEUE_ERROR:
        r = new NavigatorSimpleAlertView(
          this._navigator,
          "${room.queue.error.title}",
          "${room.queue.error." + t.parameter + "}",
        );
        break;
      case CantConnectMessageParser.REASON_BANNED:
        r = new NavigatorSimpleAlertView(this._navigator, "${navigator.banned.title}", "${navigator.banned.text}");
        break;
      case CantConnectMessageParser.REASON_BLOCKED:
        r = new NavigatorSimpleAlertView(this._navigator, "${navigator.blocked.title}", "${navigator.blocked.text}");
        break;
      default:
        r = new NavigatorSimpleAlertView(this._navigator, "${room.queue.error.title}", "${room.queue.error.title}");
        break;
    }
    r.show();
    this._navigator.send(new QuitMessageComposer());
    let a = new HabboToolbarEvent(HabboToolbarEvent.TOOLBAR_CLICK);
    a.iconId = HabboToolbarIconEnum.RECEPTION;
    this._navigator.toolbar?.events.dispatchEvent?.(a);
  }, "onCantConnect");
  onEnforceRoomCategorySelection = navigatorIncomingMessagesSetName((e) => {
    let t = ClassUtils.getParserAs(e, ShowEnforceRoomCategoryDialogParser);
    if (t != null && t != null) {
      this._navigator.enforceCategoryCtrl?.show(t.selectionType);
    }
  }, "onEnforceRoomCategorySelection");
  closeAlert = navigatorIncomingMessagesSetName((e, t) => {
    e.dispose();
  }, "closeAlert");
};
