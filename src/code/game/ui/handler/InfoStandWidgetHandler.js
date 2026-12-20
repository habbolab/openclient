var InfoStandWidgetHandler = class InfoStandWidgetHandler {
  static {
    __name(this, "InfoStandWidgetHandler");
  }
  static SANDBOX_CONFIGURABLE_FURNI = ["tile_fxprovider_nfs"];
  _previewerDisposed = false;
  _container = null;
  _cachedPetImages = new Map();
  _musicController;
  _widget = null;
  _groupDetailsEvent = null;
  _relationshipStatusInfoEvent = null;
  constructor(musicController) {
    this._musicController = musicController;
    this._musicController?.events.addEventListener?.(
      NowPlayingEvent.NOW_PLAYING_SONG_CHANGED,
      this.onNowPlayingChanged,
    );
    this._musicController?.events.addEventListener?.(
      SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED,
      this.onSongInfoReceivedEvent,
    );
  }
  set widget(widget) {
    this._widget = widget;
  }
  get container() {
    return this._container;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.INFOSTAND_WIDGET;
  }
  set container(container) {
    if (this._container != null) {
      let events = this._container.roomSessionManager?.events ?? null;
      events?.removeEventListener?.(RoomSessionUserFigureUpdateEvent.USER_FIGURE, this.onFigureUpdate);
      events?.removeEventListener?.(RoomSessionPetInfoUpdateEvent.PET_INFO, this.onPetInfo);
      events?.removeEventListener?.(RoomSessionPetCommandsUpdateEvent.PET_COMMANDS, this.onPetCommands);
      events?.removeEventListener?.(
        RoomSessionFavouriteGroupUpdateEvent.FAVOURITE_GROUP_UPDATE,
        this.onFavouriteGroupUpdated,
      );
      events?.removeEventListener?.(RoomSessionPetFigureUpdateEvent.PET_FIGURE_UPDATE, this.onPetFigureUpdate);
      events?.removeEventListener?.(RoomSessionPetBreedingResultEvent.PET_BREEDING_RESULT, this.onPetBreedingResult);
      events?.removeEventListener?.(RoomSessionPetBreedingEvent.PET_BREEDING, this.onPetBreedingEvent);
      events?.removeEventListener?.(
        RoomSessionConfirmPetBreedingEvent.CONFIRM_PET_BREEDING,
        this.onConfirmPetBreedingEvent,
      );
      events?.removeEventListener?.(
        RoomSessionConfirmPetBreedingResultEvent.CONFIRM_PET_BREEDING_RESULT,
        this.onConfirmPetBreedingResultEvent,
      );
      if (this._groupDetailsEvent != null) {
        this._container.connection?.removeMessageEvent(this._groupDetailsEvent);
        this._groupDetailsEvent.dispose();
        this._groupDetailsEvent = null;
      }
      if (this._relationshipStatusInfoEvent != null) {
        this._container.connection?.removeMessageEvent(this._relationshipStatusInfoEvent);
        this._relationshipStatusInfoEvent.dispose();
        this._relationshipStatusInfoEvent = null;
      }
    }
    this._container = container;
    if (this._container == null) return;
    let events = this._container.roomSessionManager?.events ?? null;
    events?.addEventListener?.(RoomSessionUserFigureUpdateEvent.USER_FIGURE, this.onFigureUpdate);
    events?.addEventListener?.(RoomSessionPetInfoUpdateEvent.PET_INFO, this.onPetInfo);
    events?.addEventListener?.(RoomSessionPetCommandsUpdateEvent.PET_COMMANDS, this.onPetCommands);
    events?.addEventListener?.(
      RoomSessionFavouriteGroupUpdateEvent.FAVOURITE_GROUP_UPDATE,
      this.onFavouriteGroupUpdated,
    );
    events?.addEventListener?.(RoomSessionPetFigureUpdateEvent.PET_FIGURE_UPDATE, this.onPetFigureUpdate);
    events?.addEventListener?.(RoomSessionPetBreedingResultEvent.PET_BREEDING_RESULT, this.onPetBreedingResult);
    events?.addEventListener?.(RoomSessionPetBreedingEvent.PET_BREEDING, this.onPetBreedingEvent);
    events?.addEventListener?.(RoomSessionConfirmPetBreedingEvent.CONFIRM_PET_BREEDING, this.onConfirmPetBreedingEvent);
    events?.addEventListener?.(
      RoomSessionConfirmPetBreedingResultEvent.CONFIRM_PET_BREEDING_RESULT,
      this.onConfirmPetBreedingResultEvent,
    );
    if (this._container.connection != null) {
      this._groupDetailsEvent = new HabboGroupDetailsMessageEvent(this.onGroupDetails);
      this._container.connection.addMessageEvent(this._groupDetailsEvent);
      this._relationshipStatusInfoEvent = new RelationshipStatusInfoEvent(this.onRelationshipStatusEvent);
      this._container.connection.addMessageEvent(this._relationshipStatusInfoEvent);
    }
  }
  dispose() {
    for (let e of this._cachedPetImages.values()) e.dispose();
    this._cachedPetImages.clear();
    this._musicController?.events.removeEventListener?.(
      NowPlayingEvent.NOW_PLAYING_SONG_CHANGED,
      this.onNowPlayingChanged,
    );
    this._musicController?.events.removeEventListener?.(
      SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED,
      this.onSongInfoReceivedEvent,
    );
    this._musicController = null;
    this._widget = null;
    this._previewerDisposed = true;
    this.container = null;
  }
  getWidgetMessages() {
    return [
      RoomWidgetRoomObjectMessage.GET_OBJECT_INFO,
      RoomWidgetRoomObjectMessage.GET_OBJECT_NAME,
      RoomWidgetUserActionMessage.SEND_FRIEND_REQUEST,
      RoomWidgetUserActionMessage._r97897820fef649,
      RoomWidgetUserActionMessage.RESPECT_USER,
      RoomWidgetUserActionMessage.REPLENISH_RESPECT,
      RoomWidgetUserActionMessage.WIRED_INSPECT,
      RoomWidgetUserActionMessage.WIRED_INSPECT_PET,
      RoomWidgetUserActionMessage.WIRED_INSPECT_BOT,
      RoomWidgetUserActionMessage.OPEN_PROFILE,
      RoomWidgetUserActionMessage.WHISPER_USER,
      RoomWidgetUserActionMessage.IGNORE_USER,
      RoomWidgetUserActionMessage.UNIGNORE_USER,
      RoomWidgetUserActionMessage.KICK_USER,
      RoomWidgetUserActionMessage.BAN_USER_DAY,
      RoomWidgetUserActionMessage.BAN_USER_HOUR,
      RoomWidgetUserActionMessage.BAN_USER_PERM,
      RoomWidgetUserActionMessage.MUTE_USER_2MIN,
      RoomWidgetUserActionMessage.MUTE_USER_5MIN,
      RoomWidgetUserActionMessage.MUTE_USER_10MIN,
      RoomWidgetUserActionMessage.GIVE_RIGHTS,
      RoomWidgetUserActionMessage.TAKE_RIGHTS,
      RoomWidgetUserActionMessage.START_TRADING,
      RoomWidgetUserActionMessage.OPEN_HOME_PAGE,
      RoomWidgetUserActionMessage.PASS_CARRY_ITEM,
      RoomWidgetUserActionMessage.GIVE_CARRY_ITEM_TO_PET,
      RoomWidgetUserActionMessage.DROP_CARRY_ITEM,
      RoomWidgetFurniActionMessage.MOVE,
      RoomWidgetFurniActionMessage.ROTATE,
      RoomWidgetFurniActionMessage.PICKUP,
      RoomWidgetFurniActionMessage.EJECT,
      RoomWidgetFurniActionMessage.USE,
      RoomWidgetFurniActionMessage.SAVE_STUFF_DATA,
      RoomWidgetFurniActionMessage.WIRED_INSPECT,
      RoomWidgetFurniActionMessage.LABEL_SETTINGS,
      RoomWidgetFurniActionMessage.RECOLOR,
      RoomWidgetRoomTagSearchMessage.ROOM_TAG_SEARCH,
      RoomWidgetGetBadgeDetailsMessage.WIDGET_MESSAGE_GET_BADGE_DETAILS,
      RoomWidgetGetBadgeImageMessage.WIDGET_MESSAGE_GET_BADGE_IMAGE,
      RoomWidgetUserActionMessage.REPORT,
      RoomWidgetUserActionMessage.PICK_UP_PET,
      RoomWidgetUserActionMessage.MOUNT_PET,
      RoomWidgetUserActionMessage.TOGGLE_PET_RIDING_PERMISSION,
      RoomWidgetUserActionMessage.TOGGLE_PET_BREEDING_PERMISSION,
      RoomWidgetUserActionMessage.DISMOUNT_PET,
      RoomWidgetUserActionMessage.SADDLE_OFF,
      RoomWidgetUserActionMessage.TRAIN_PET,
      RoomWidgetPetCommandMessage.PET_COMMAND,
      RoomWidgetPetCommandMessage.REQUEST_COMMANDS,
      RoomWidgetUserActionMessage.RESPECT_PET,
      RoomWidgetUserActionMessage.REQUEST_PET_UPDATE,
      RoomWidgetChangeMottoMessage.CHANGE_MOTTO,
      RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE,
      RoomWidgetPresentOpenMessage.OPEN_PRESENT,
      RoomWidgetUserActionMessage.GIVE_LIGHT_TO_PET,
      RoomWidgetUserActionMessage.GIVE_WATER_TO_PET,
      RoomWidgetUserActionMessage.TREAT_PET,
      RoomWidgetUserActionMessage.REPORT_CFH_OTHER,
      RoomWidgetUserActionMessage.AMBASSADOR_ALERT_USER,
      RoomWidgetUserActionMessage.AMBASSADOR_KICK_USER,
      RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_2MIN,
      RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_10MIN,
      RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_15MIN,
      RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_60MIN,
      RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_18HOUR,
      RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_36HOUR,
      RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_72HOUR,
      RoomWidgetUserActionMessage.AMBASSADOR_UNMUTE_USER,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage == null || this._container == null) return null;
    let t = 0;
    let r = null;
    let a = roomWidgetMessage instanceof RoomWidgetUserActionMessage ? roomWidgetMessage : null;
    if (
      a != null &&
      ((t = a.userId),
      roomWidgetMessage.type === RoomWidgetUserActionMessage.REQUEST_PET_UPDATE ||
      roomWidgetMessage.type === RoomWidgetUserActionMessage.RESPECT_PET ||
      roomWidgetMessage.type === RoomWidgetUserActionMessage.PICK_UP_PET ||
      roomWidgetMessage.type === RoomWidgetUserActionMessage.WIRED_INSPECT_PET ||
      roomWidgetMessage.type === RoomWidgetUserActionMessage.MOUNT_PET ||
      roomWidgetMessage.type === RoomWidgetUserActionMessage.TOGGLE_PET_RIDING_PERMISSION ||
      roomWidgetMessage.type === RoomWidgetUserActionMessage.TOGGLE_PET_BREEDING_PERMISSION ||
      roomWidgetMessage.type === RoomWidgetUserActionMessage.DISMOUNT_PET ||
      roomWidgetMessage.type === RoomWidgetUserActionMessage.SADDLE_OFF ||
      roomWidgetMessage.type === RoomWidgetUserActionMessage.GIVE_CARRY_ITEM_TO_PET ||
      roomWidgetMessage.type === RoomWidgetUserActionMessage.GIVE_WATER_TO_PET ||
      roomWidgetMessage.type === RoomWidgetUserActionMessage.GIVE_LIGHT_TO_PET ||
      roomWidgetMessage.type === RoomWidgetUserActionMessage.TREAT_PET
        ? (r = this._container.roomSession?.userDataManager.getPetUserData(t) ?? null)
        : roomWidgetMessage.type === RoomWidgetUserActionMessage.WIRED_INSPECT_BOT
          ? (r = this._container.roomSession?.userDataManager.getRentableBotUserData(t) ?? null)
          : (r = this._container.roomSession?.userDataManager.getUserData(t) ?? null),
      r == null)
    )
      return null;
    let s = 0;
    let o = 0;
    let d = roomWidgetMessage instanceof RoomWidgetFurniActionMessage ? roomWidgetMessage : null;
    switch ((d != null && ((s = d.furniId), (o = d.furniCategory)), roomWidgetMessage.type)) {
      case RoomWidgetRoomObjectMessage.GET_OBJECT_INFO:
        return roomWidgetMessage instanceof RoomWidgetRoomObjectMessage
          ? this.handleGetObjectInfoMessage(roomWidgetMessage)
          : null;
      case RoomWidgetRoomObjectMessage.GET_OBJECT_NAME:
        return roomWidgetMessage instanceof RoomWidgetRoomObjectMessage
          ? this.handleGetObjectNameMessage(roomWidgetMessage)
          : null;
      case RoomWidgetUserActionMessage.SEND_FRIEND_REQUEST:
        this._container.friendList?.askForAFriend(t, r.name);
        break;
      case RoomWidgetUserActionMessage.RESPECT_USER:
        this._container.sessionDataManager?.giveRespect(t);
        break;
      case RoomWidgetUserActionMessage.REPLENISH_RESPECT: {
        let activityPointsForType =
          this._container.catalog?.getPurse().getActivityPointsForType(ActivityPointTypeEnum.DUCKET) ?? 0;
        let integer = this._container.config?.getInteger("respect.replenish_cost_duckets", 50) ?? 50;
        if (activityPointsForType < integer) {
          let localizationWithParams =
            this._container.localization?.getLocalizationWithParams(
              "respect.replenish.not_enough_duckets.title",
              "",
              "amount",
              String(integer),
            ) ?? "${respect.replenish.not_enough_duckets.title}";
          this._container.windowManager?.alert(
            "${respect.replenish.not_enough_duckets.title}",
            localizationWithParams,
            0,
            null,
          );
        } else {
          let localizationWithParams =
            this._container.localization?.getLocalizationWithParams(
              "respect.replenish.desc",
              "",
              "amount",
              String(integer),
            ) ?? "";
          this._container.windowManager?.confirm(
            "${respect.replenish.title}",
            localizationWithParams,
            0,
            this.onRespectReplenishClicked,
          );
        }
        break;
      }
      case RoomWidgetUserActionMessage.WIRED_INSPECT:
      case RoomWidgetUserActionMessage.WIRED_INSPECT_BOT:
      case RoomWidgetUserActionMessage.WIRED_INSPECT_PET:
        this.getContainerRoomEngine()?.context.createLinkEvent(`wiredmenu/open/inspection/1/${r.roomObjectId}`);
        break;
      case RoomWidgetUserActionMessage._r97897820fef649:
        this.getContainerRoomEngine()?.context.createLinkEvent("groups/invite-room/" + t);
        break;
      case RoomWidgetUserActionMessage.OPEN_PROFILE:
        this._container.connection?.send(new GetExtendedProfileMessageComposer(r.webID));
        break;
      case RoomWidgetUserActionMessage.RESPECT_PET:
        this._container.sessionDataManager?.givePetRespect(t);
        break;
      case RoomWidgetUserActionMessage.WHISPER_USER:
        this._container.events?.dispatchEvent?.(
          new RoomWidgetChatInputContentUpdateEvent(RoomWidgetChatInputContentUpdateEvent.MESSAGE_TYPE_WHISPER, r.name),
        );
        break;
      case RoomWidgetUserActionMessage.IGNORE_USER:
        this._container.sessionDataManager?.ignoreUser(r.webID);
        break;
      case RoomWidgetUserActionMessage.UNIGNORE_USER:
        this._container.sessionDataManager?.unignoreUser(r.webID);
        break;
      case RoomWidgetUserActionMessage.KICK_USER:
        this._container.roomSession?.kickUser(r.webID);
        break;
      case RoomWidgetUserActionMessage.BAN_USER_DAY:
      case RoomWidgetUserActionMessage.BAN_USER_HOUR:
      case RoomWidgetUserActionMessage.BAN_USER_PERM:
        this._container.roomSession?.banUserWithDuration(r.webID, roomWidgetMessage.type);
        break;
      case RoomWidgetUserActionMessage.MUTE_USER_2MIN:
        this._container.roomSession?.muteUser(r.webID, 2);
        break;
      case RoomWidgetUserActionMessage.MUTE_USER_5MIN:
        this._container.roomSession?.muteUser(r.webID, 5);
        break;
      case RoomWidgetUserActionMessage.MUTE_USER_10MIN:
        this._container.roomSession?.muteUser(r.webID, 10);
        break;
      case RoomWidgetUserActionMessage.GIVE_RIGHTS:
        this._container.roomSession?.assignRights(r.webID);
        break;
      case RoomWidgetUserActionMessage.TAKE_RIGHTS:
        this._container.roomSession?.removeRights(r.webID);
        break;
      case RoomWidgetUserActionMessage.START_TRADING: {
        let userData = this._container.roomSession?.userDataManager.getUserData(a?.userId ?? t) ?? null;
        if (userData != null) {
          this._container.inventory?.setupTrading(userData.roomObjectId, userData.name);
        }
        break;
      }
      case RoomWidgetUserActionMessage.OPEN_HOME_PAGE:
        this._container.sessionDataManager?.openHabboHomePage(r.webID, r.name);
        break;
      case RoomWidgetUserActionMessage.PICK_UP_PET:
        this._container.roomSession?.pickUpPet(t);
        break;
      case RoomWidgetUserActionMessage.MOUNT_PET:
        this._container.roomSession?.mountPet(t);
        break;
      case RoomWidgetUserActionMessage.TOGGLE_PET_RIDING_PERMISSION:
        this._container.roomSession?.togglePetRidingPermission(t);
        break;
      case RoomWidgetUserActionMessage.TOGGLE_PET_BREEDING_PERMISSION:
        this._container.roomSession?.togglePetBreedingPermission(t);
        break;
      case RoomWidgetUserActionMessage.DISMOUNT_PET:
        this._container.roomSession?.dismountPet(t);
        break;
      case RoomWidgetUserActionMessage.SADDLE_OFF:
        this._container.roomSession?.removeSaddleFromPet(t);
        break;
      case RoomWidgetUserActionMessage.PASS_CARRY_ITEM:
        this._container.connection?.send(new PassCarryItemMessageComposer(t));
        break;
      case RoomWidgetUserActionMessage.GIVE_CARRY_ITEM_TO_PET:
        this._container.connection?.send(new PassCarryItemToPetMessageComposer(t));
        break;
      case RoomWidgetUserActionMessage.GIVE_WATER_TO_PET:
        this._container.connection?.send(new GiveSupplementToPetMessageComposer(t, PetSupplementEnum.WATER));
        break;
      case RoomWidgetUserActionMessage.GIVE_LIGHT_TO_PET:
        this._container.connection?.send(new GiveSupplementToPetMessageComposer(t, PetSupplementEnum.LIGHT));
        break;
      case RoomWidgetUserActionMessage.TREAT_PET:
        this._container.connection?.send(new RespectPetMessageComposer(t));
        break;
      case RoomWidgetUserActionMessage.DROP_CARRY_ITEM:
        this._container.connection?.send(new DropCarryItemMessageComposer());
        break;
      case RoomWidgetFurniActionMessage.ROTATE:
        this._container.roomEngine?.modifyRoomObject(s, o, RoomObjectOperationEnum.OBJECT_ROTATE_POSITIVE);
        break;
      case RoomWidgetFurniActionMessage.MOVE:
        this._container.roomEngine?.modifyRoomObject(s, o, RoomObjectOperationEnum.OBJECT_MOVE);
        break;
      case RoomWidgetFurniActionMessage.PICKUP:
        this.pickupObjectWithConfirmation(s, o);
        break;
      case RoomWidgetFurniActionMessage.EJECT:
        this._container.roomEngine?.modifyRoomObject(s, o, RoomObjectOperationEnum.OBJECT_EJECT);
        break;
      case RoomWidgetFurniActionMessage.USE:
        this._container.roomEngine?.useRoomObjectInActiveRoom(s, o);
        break;
      case RoomWidgetFurniActionMessage.WIRED_INSPECT: {
        let c = "wiredmenu/open/inspection/0/";
        if (o === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) c += String(s);
        else if (o === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) c += String(-s);
        else break;
        this.getContainerRoomEngine()?.context.createLinkEvent(c);
        break;
      }
      case RoomWidgetFurniActionMessage.LABEL_SETTINGS:
        this._container.events.dispatchEvent(
          new RoomWidgetFurnitureLabelUpdateEvent(
            RoomWidgetFurnitureLabelUpdateEvent.FURNITURE_LABEL_SETTINGS_OPEN,
            this._container.roomSession.roomId,
            s,
          ),
        );
        break;
      case RoomWidgetFurniActionMessage.RECOLOR:
        this._widget.showRecolor(s, o);
        break;
      case RoomWidgetFurniActionMessage.SAVE_STUFF_DATA: {
        let objectData = d?.objectData ?? null;
        if (objectData != null) {
          let habboMap = new HabboMap();
          for (let l of objectData.split("	")) {
            let b = l.split("=", 2);
            if (b.length === 2) {
              habboMap.add(b[0] ?? "", b[1] ?? "");
            }
          }
          this._container.roomEngine?.modifyRoomObjectDataWithMap(
            s,
            o,
            RoomObjectOperationEnum.OBJECT_SAVE_STUFF_DATA,
            habboMap,
          );
        }
        break;
      }
      case RoomWidgetUserActionMessage.REQUEST_PET_UPDATE:
        this._container.roomSession?.userDataManager.requestPetInfo(t);
        break;
      case RoomWidgetRoomTagSearchMessage.ROOM_TAG_SEARCH:
        if (roomWidgetMessage instanceof RoomWidgetRoomTagSearchMessage) {
          this._container.navigator?.performTagSearch(roomWidgetMessage.tag);
        }
        break;
      case RoomWidgetGetBadgeDetailsMessage.WIDGET_MESSAGE_GET_BADGE_DETAILS: {
        if (!(roomWidgetMessage instanceof RoomWidgetGetBadgeDetailsMessage)) break;
        let c = roomWidgetMessage;
        this._container.habboGroupsManager?.showGroupBadgeInfo(c.own, c.groupId);
        break;
      }
      case RoomWidgetGetBadgeImageMessage.WIDGET_MESSAGE_GET_BADGE_IMAGE:
        if (roomWidgetMessage instanceof RoomWidgetGetBadgeImageMessage) {
          this._widget?.refreshBadge(roomWidgetMessage.badgeId);
        }
        break;
      case RoomWidgetUserActionMessage.REPORT:
        this._container.habboHelp?.reportUser(t, -1, null);
        break;
      case RoomWidgetUserActionMessage.REPORT_CFH_OTHER:
        this._container.habboHelp?.reportUser(t, 124, null);
        break;
      case RoomWidgetPetCommandMessage.REQUEST_COMMANDS:
        if (roomWidgetMessage instanceof RoomWidgetPetCommandMessage) {
          this._container.roomSession?.requestPetCommands(roomWidgetMessage.petId);
        }
        break;
      case RoomWidgetPetCommandMessage.PET_COMMAND:
        if (roomWidgetMessage instanceof RoomWidgetPetCommandMessage) {
          this._container.roomSession?.sendChatMessage(roomWidgetMessage.value ?? "");
        }
        break;
      case RoomWidgetChangeMottoMessage.CHANGE_MOTTO:
        if (roomWidgetMessage instanceof RoomWidgetChangeMottoMessage) {
          this._container.roomSession?.sendChangeMottoMessage(roomWidgetMessage.motto);
        }
        break;
      case RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE: {
        if (!(roomWidgetMessage instanceof RoomWidgetOpenProfileMessage)) break;
        let c = roomWidgetMessage;
        this._container.habboTracking?.trackGoogle("extendedProfile", c.trackingLocation);
        this._container.connection?.send(new GetExtendedProfileMessageComposer(c.userId));
        break;
      }
      case RoomWidgetPresentOpenMessage.OPEN_PRESENT: {
        if (!(roomWidgetMessage instanceof RoomWidgetPresentOpenMessage)) break;
        let c = roomWidgetMessage;
        if (this._widget?.furniData.id === c.objectId && this._widget.isFurniViewVisible()) {
          this._widget.close();
        }
        break;
      }
      case RoomWidgetUserActionMessage.AMBASSADOR_ALERT_USER:
        this._container.roomSession?.ambassadorAlert(r.webID);
        break;
      case RoomWidgetUserActionMessage.AMBASSADOR_KICK_USER:
        this._container.roomSession?.kickUser(r.webID);
        break;
      case RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_2MIN:
        this._container.roomSession?.muteUser(r.webID, 2);
        break;
      case RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_10MIN:
        this._container.roomSession?.muteUser(r.webID, 10);
        break;
      case RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_15MIN:
        this._container.roomSession?.muteUser(r.webID, 15);
        break;
      case RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_60MIN:
        this._container.roomSession?.muteUser(r.webID, 60);
        break;
      case RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_18HOUR:
        this._container.roomSession?.muteUser(r.webID, 1080);
        break;
      case RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_36HOUR:
        this._container.roomSession?.muteUser(r.webID, 2160);
        break;
      case RoomWidgetUserActionMessage.AMBASSADOR_MUTE_USER_72HOUR:
        this._container.roomSession?.muteUser(r.webID, 4320);
        break;
      case RoomWidgetUserActionMessage.AMBASSADOR_UNMUTE_USER:
        this._container.roomSession?.unmuteUser(r.webID);
        break;
    }
    return null;
  }
  getProcessedEvents() {
    return [RoomSessionUserBadgesEvent.USER_BADGES];
  }
  processEvent(event) {
    if (event.type === RoomSessionUserBadgesEvent.USER_BADGES && this._widget != null) {
      let t = event;
      this._widget.refreshBadges(t.userId, t.selectedBadges);
    }
  }
  update() {}
  get isActivityDisplayEnabled() {
    return this._container?.config?.getBoolean("activity.point.display.enabled") ?? false;
  }
  get canConfigureSelectedFurniture() {
    let container = this._container;
    let sessionDataManager = container?.sessionDataManager;
    if (sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR)) return true;
    let furniData = this._widget?.furniData;
    if (
      !SandboxEnvironments.isSandboxEnvironmentId(container?.config?.getProperty(HabboProperty.ENVIRONMENT_ID) ?? "") ||
      furniData?.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    )
      return false;
    let roomSession = container?.roomSession;
    if (
      roomSession == null ||
      (!roomSession.isRoomOwner &&
        furniData.ownerId !== sessionDataManager?.userId &&
        roomSession.roomControllerLevel < RoomControllerLevelEnum.ROOM_CONTROLLER)
    )
      return false;
    let floorItemData = sessionDataManager?.getFloorItemData(furniData.classId);
    return floorItemData != null && InfoStandWidgetHandler.SANDBOX_CONFIGURABLE_FURNI.includes(floorItemData.className);
  }
  setObjectData(map) {
    let container = this._container;
    let widget = this._widget;
    if (container != null && widget != null && this.canConfigureSelectedFurniture && widget.furniData.id > 0) {
      container.connection?.send(new SetObjectDataMessageComposer(widget.furniData.id, map));
    }
  }
  onGroupDetails = __name((e) => {
    let data = e.data;
    let widget = this._widget;
    let furniView = widget?.furniView ?? null;
    if (widget?.furniData.groupId === data.groupId && furniView != null) {
      furniView.groupBadgeId = data.badgeCode;
      furniView.groupName = data.groupName;
    }
  }, "onGroupDetails");
  onRespectReplenishClicked = __name((e, t) => {
    e.dispose();
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
      this._container?.sessionDataManager?.replenishRespect();
    }
  }, "onRespectReplenishClicked");
  pickupObjectWithConfirmation(e, t) {
    if (this._container != null) {
      if (FurniId.isBuilderClubId(e) && (this._container.config?.getBoolean("builders.club.enabled") ?? false)) {
        if (this._widget?.furniData.availableForBuildersClub) {
          this._container.roomEngine?.modifyRoomObject(e, t, RoomObjectOperationEnum.OBJECT_PICKUP);
        } else {
          this._container.windowManager?.confirm(
            "${generic.alert.title}",
            "${room.confirm.not_in_warehouse}",
            0,
            (r, a) => {
              r.dispose();
              if (a.type === WindowEvent.WINDOW_EVENT_OK) {
                this._container?.roomEngine?.modifyRoomObject(e, t, RoomObjectOperationEnum.OBJECT_PICKUP);
              }
            },
          );
        }
        return;
      }
      this._container.roomEngine?.modifyRoomObject(e, t, RoomObjectOperationEnum.OBJECT_PICKUP);
    }
  }
  handleGetObjectNameMessage(roomWidgetRoomObjectMessage) {
    let roomId = this._container?.roomSession?.roomId ?? 0;
    let r = null;
    let a = 0;
    let s = 0;
    let o = 0;
    switch (roomWidgetRoomObjectMessage.category) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM: {
        if (this._container?.events == null || this._container.roomEngine == null) return null;
        let roomObject = this._container.roomEngine.getRoomObject(
          roomId,
          roomWidgetRoomObjectMessage.id,
          roomWidgetRoomObjectMessage.category,
        );
        if (roomObject == null) return null;
        let type = roomObject.getType();
        if (type.indexOf("poster") === 0) {
          r = `\${poster_${Number.parseInt(type.replace("poster", ""), 10)}_name}`;
          s = roomObject.getId();
          o = -1;
        } else {
          let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
          let l =
            roomWidgetRoomObjectMessage.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
              ? this._container.sessionDataManager?.getFloorItemData(number)
              : this._container.sessionDataManager?.getWallItemData(number);
          if (l == null) return null;
          r = l.localizedName;
          s = roomObject.getId();
          o = l.id;
        }
        break;
      }
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER: {
        if (
          this._container?.roomSession == null ||
          this._container.sessionDataManager == null ||
          this._container.events == null ||
          this._container.roomEngine == null ||
          this._container.friendList == null
        )
          return null;
        let userDataByIndex = this._container.roomSession.userDataManager.getUserDataByIndex(
          roomWidgetRoomObjectMessage.id,
        );
        if (userDataByIndex == null) return null;
        r = userDataByIndex.name;
        a = userDataByIndex.type;
        s = userDataByIndex.roomObjectId;
        o = userDataByIndex.webID;
        break;
      }
    }
    if (r != null) {
      this._container?.events?.dispatchEvent?.(
        new RoomWidgetRoomObjectNameEvent(o, roomWidgetRoomObjectMessage.category, r, a, s),
      );
    }
    return null;
  }
  handleGetObjectInfoMessage(roomWidgetRoomObjectMessage) {
    let roomId = this._container?.roomSession?.roomId ?? 0;
    switch (roomWidgetRoomObjectMessage.category) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        this.handleGetFurniInfoMessage(roomWidgetRoomObjectMessage, roomId);
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_USER: {
        if (
          this._container?.roomSession == null ||
          this._container.sessionDataManager == null ||
          this._container.events == null ||
          this._container.roomEngine == null ||
          this._container.friendList == null
        )
          return null;
        let userDataByIndex = this._container.roomSession.userDataManager.getUserDataByIndex(
          roomWidgetRoomObjectMessage.id,
        );
        if (userDataByIndex == null) return null;
        switch (userDataByIndex.type) {
          case RoomObjectTypeEnum.OBJECT_TYPE_PET:
            this.handleGetPetInfoMessage(userDataByIndex.webID);
            break;
          case RoomObjectTypeEnum.OBJECT_TYPE_USER:
            this.handleGetUserInfoMessage(
              roomId,
              roomWidgetRoomObjectMessage.id,
              roomWidgetRoomObjectMessage.category,
              userDataByIndex,
            );
            break;
          case RoomObjectTypeEnum.OBJECT_TYPE_BOT:
            this.handleGetBotInfoMessage(
              roomId,
              roomWidgetRoomObjectMessage.id,
              roomWidgetRoomObjectMessage.category,
              userDataByIndex,
            );
            break;
          case RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT:
            this.handleGetRentableBotInfoMessage(
              roomId,
              roomWidgetRoomObjectMessage.id,
              roomWidgetRoomObjectMessage.category,
              userDataByIndex,
            );
            break;
        }
        this._container.userDefinedRoomEvents?.userSelected(roomWidgetRoomObjectMessage.id);
        break;
      }
    }
    return null;
  }
  handleGetPetInfoMessage(event) {
    if (this._container?.config?.getBoolean("petSelect.enabled") ?? false) {
      this._container?.connection?.send(new PetSelectedMessageComposer(event));
    }
    this._container?.roomSession?.userDataManager.requestPetInfo(event);
  }
  handleGetBotInfoMessage(e, t, r, userData) {
    if (this._container == null) return;
    let roomWidgetUserInfoUpdateEvent = new RoomWidgetUserInfoUpdateEvent(RoomWidgetUserInfoUpdateEvent.BOT);
    roomWidgetUserInfoUpdateEvent.name = userData.name;
    roomWidgetUserInfoUpdateEvent.motto = userData.custom;
    roomWidgetUserInfoUpdateEvent.webID = userData.webID;
    roomWidgetUserInfoUpdateEvent.userRoomId = t;
    roomWidgetUserInfoUpdateEvent.userType = userData.type;
    let roomObject = this._container.roomEngine?.getRoomObject(e, t, r) ?? null;
    if (roomObject != null) {
      roomWidgetUserInfoUpdateEvent.carryItem =
        roomObject.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT) ?? 0;
    }
    roomWidgetUserInfoUpdateEvent.amIOwner = this._container.roomSession?.isRoomOwner ?? false;
    roomWidgetUserInfoUpdateEvent.isGuildRoom = this._container.roomSession?.isGuildRoom ?? false;
    roomWidgetUserInfoUpdateEvent.myRoomControllerLevel =
      this._container.roomSession?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER;
    roomWidgetUserInfoUpdateEvent.amIAnyRoomController =
      this._container.sessionDataManager?.isAnyRoomController ?? false;
    roomWidgetUserInfoUpdateEvent.canBeKicked = this._container.roomSession?.isRoomOwner ?? false;
    roomWidgetUserInfoUpdateEvent.badges = [RoomWidgetUserInfoUpdateEvent.DEFAULT_BOT_BADGE_ID];
    roomWidgetUserInfoUpdateEvent.figure = userData.figure;
    this._container.events?.dispatchEvent?.(roomWidgetUserInfoUpdateEvent);
  }
  handleGetRentableBotInfoMessage(e, t, r, userData) {
    if (this._container == null) return;
    let roomWidgetRentableBotInfoUpdateEvent = new RoomWidgetRentableBotInfoUpdateEvent();
    roomWidgetRentableBotInfoUpdateEvent.name = userData.name;
    roomWidgetRentableBotInfoUpdateEvent.motto = userData.custom;
    roomWidgetRentableBotInfoUpdateEvent.webID = userData.webID;
    roomWidgetRentableBotInfoUpdateEvent.userRoomId = t;
    roomWidgetRentableBotInfoUpdateEvent.ownerId = userData.ownerId;
    roomWidgetRentableBotInfoUpdateEvent.ownerName = userData.ownerName;
    roomWidgetRentableBotInfoUpdateEvent.botSkills = userData.botSkills;
    let roomObject = this._container.roomEngine?.getRoomObject(e, t, r) ?? null;
    if (roomObject != null) {
      roomWidgetRentableBotInfoUpdateEvent.carryItem =
        roomObject.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT) ?? 0;
    }
    roomWidgetRentableBotInfoUpdateEvent.amIOwner = this._container.roomSession?.isRoomOwner ?? false;
    roomWidgetRentableBotInfoUpdateEvent.myRoomControllerLevel =
      this._container.roomSession?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER;
    roomWidgetRentableBotInfoUpdateEvent.amIAnyRoomController =
      this._container.sessionDataManager?.isAnyRoomController ?? false;
    roomWidgetRentableBotInfoUpdateEvent.badges = [RoomWidgetUserInfoUpdateEvent.DEFAULT_BOT_BADGE_ID];
    roomWidgetRentableBotInfoUpdateEvent.figure = userData.figure;
    this._container.events?.dispatchEvent?.(roomWidgetRentableBotInfoUpdateEvent);
  }
  handleGetUserInfoMessage(e, t, r, userData) {
    if (this._container == null) return;
    let s =
      userData.webID === (this._container.sessionDataManager?.userId ?? -1)
        ? RoomWidgetUserInfoUpdateEvent.OWN_USER
        : RoomWidgetUserInfoUpdateEvent.PEER;
    let roomWidgetUserInfoUpdateEvent = new RoomWidgetUserInfoUpdateEvent(s);
    roomWidgetUserInfoUpdateEvent.isSpectatorMode = this._container.roomSession?.isSpectatorMode ?? false;
    roomWidgetUserInfoUpdateEvent.name = userData.name;
    roomWidgetUserInfoUpdateEvent.motto = userData.custom;
    if (this.isActivityDisplayEnabled) {
      roomWidgetUserInfoUpdateEvent.achievementScore = userData.achievementScore;
    }
    roomWidgetUserInfoUpdateEvent.webID = userData.webID;
    roomWidgetUserInfoUpdateEvent.userRoomId = t;
    roomWidgetUserInfoUpdateEvent.userType = RoomObjectTypeEnum.OBJECT_TYPE_USER;
    roomWidgetUserInfoUpdateEvent.badgesRank = userData.badgesRank;
    let roomObject = this._container.roomEngine?.getRoomObject(e, t, r) ?? null;
    if (roomObject != null) {
      roomWidgetUserInfoUpdateEvent.carryItem =
        roomObject.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT) ?? 0;
    }
    if (s === RoomWidgetUserInfoUpdateEvent.OWN_USER) {
      roomWidgetUserInfoUpdateEvent.realName = this._container.sessionDataManager?.realName ?? "";
      roomWidgetUserInfoUpdateEvent.allowNameChange = this._container.sessionDataManager?.nameChangeAllowed ?? false;
    }
    roomWidgetUserInfoUpdateEvent.amIOwner = this._container.roomSession?.isRoomOwner ?? false;
    roomWidgetUserInfoUpdateEvent.isGuildRoom = this._container.roomSession?.isGuildRoom ?? false;
    roomWidgetUserInfoUpdateEvent.myRoomControllerLevel =
      this._container.roomSession?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER;
    roomWidgetUserInfoUpdateEvent.amIAnyRoomController =
      this._container.sessionDataManager?.isAnyRoomController ?? false;
    roomWidgetUserInfoUpdateEvent.amIAnAmbassador = this._container.sessionDataManager?.isAmbassador ?? false;
    if (s === RoomWidgetUserInfoUpdateEvent.PEER) {
      roomWidgetUserInfoUpdateEvent.isBlocked = this._container.sessionDataManager?.isBlocked(userData.webID) ?? false;
      roomWidgetUserInfoUpdateEvent.canBeAskedAsFriend =
        this._container.friendList?.canBeAskedForAFriend(userData.webID) ?? false;
      let friend = this._container.friendList?.getFriend(userData.webID) ?? null;
      if (friend != null) {
        roomWidgetUserInfoUpdateEvent.realName = friend.realName;
        roomWidgetUserInfoUpdateEvent.isFriend = true;
      }
      if (roomObject != null) {
        let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_FLAT_CONTROL) ?? Number.NaN;
        if (!Number.isNaN(number)) {
          roomWidgetUserInfoUpdateEvent.targetRoomControllerLevel = number;
        }
        roomWidgetUserInfoUpdateEvent.canBeMuted = this.determineCanBeMuted(roomWidgetUserInfoUpdateEvent);
        roomWidgetUserInfoUpdateEvent.canBeKicked = this.determineCanBeKicked(roomWidgetUserInfoUpdateEvent);
        roomWidgetUserInfoUpdateEvent.canBeBanned = this.determineCanBeBanned(roomWidgetUserInfoUpdateEvent);
      }
      roomWidgetUserInfoUpdateEvent.isIgnored = this._container.sessionDataManager?.isIgnored(userData.webID) ?? false;
      roomWidgetUserInfoUpdateEvent.respectLeft = this._container.sessionDataManager?.respectLeft ?? 0;
      roomWidgetUserInfoUpdateEvent.respectReplenishesLeft =
        this._container.sessionDataManager?.respectReplenishesLeft ?? 0;
      let l = !(this._container.sessionDataManager?.systemShutDown ?? false);
      let tradeMode = this._container.roomSession?.tradeMode ?? RoomTradingLevelEnum.NO_TRADING;
      if (!l) roomWidgetUserInfoUpdateEvent.canTrade = false;
      else
        switch (tradeMode) {
          default:
            roomWidgetUserInfoUpdateEvent.canTrade = false;
            break;
          case RoomTradingLevelEnum.ROOM_CONTROLLER_REQUIRED: {
            let _ =
              roomWidgetUserInfoUpdateEvent.myRoomControllerLevel !== RoomControllerLevelEnum.NOT_CONTROLLER &&
              roomWidgetUserInfoUpdateEvent.myRoomControllerLevel !== RoomControllerLevelEnum.GUILD_MEMBER;
            let u =
              roomWidgetUserInfoUpdateEvent.targetRoomControllerLevel !== RoomControllerLevelEnum.NOT_CONTROLLER &&
              roomWidgetUserInfoUpdateEvent.targetRoomControllerLevel !== RoomControllerLevelEnum.GUILD_MEMBER;
            roomWidgetUserInfoUpdateEvent.canTrade = _ || u;
            break;
          }
          case RoomTradingLevelEnum.FREE_TRADING:
            roomWidgetUserInfoUpdateEvent.canTrade = true;
            break;
        }
      roomWidgetUserInfoUpdateEvent.canTradeReason = RoomWidgetUserInfoUpdateEvent.TRADE_REASON_OK;
      if (!l) {
        roomWidgetUserInfoUpdateEvent.canTradeReason = RoomWidgetUserInfoUpdateEvent.TRADE_REASON_SHUTDOWN;
      }
      if (tradeMode !== RoomTradingLevelEnum.FREE_TRADING) {
        roomWidgetUserInfoUpdateEvent.canTradeReason = RoomWidgetUserInfoUpdateEvent.TRADE_REASON_NO_TRADINGROOM;
      }
    }
    roomWidgetUserInfoUpdateEvent.groupId = Number.parseInt(userData.groupID ?? "0", 10) || 0;
    roomWidgetUserInfoUpdateEvent.groupBadgeId =
      this._container.sessionDataManager?.getGroupBadgeId(roomWidgetUserInfoUpdateEvent.groupId) ?? "";
    roomWidgetUserInfoUpdateEvent.groupName = userData.groupName;
    this._container.roomSession?.userDataManager.requestUserSelectedBadges(userData.webID);
    let userSelectedBadges = this._container.roomSession?.userDataManager.getUserSelectedBadges(userData.webID) ?? [];
    roomWidgetUserInfoUpdateEvent.selectedBadges = userSelectedBadges;
    roomWidgetUserInfoUpdateEvent.badges = this.getBadgeCodesFromSelectedBadges(userSelectedBadges);
    roomWidgetUserInfoUpdateEvent.figure = userData.figure;
    this._container.events?.dispatchEvent?.(roomWidgetUserInfoUpdateEvent);
    this._container.habboGroupsManager?.updateVisibleExtendedProfile(userData.webID);
    this._container.connection?.send(new GetRelationshipStatusInfoMessageComposer(userData.webID));
  }
  getBadgeCodesFromSelectedBadges(e) {
    let t = [];
    for (let r of e ?? [])
      if (!(r == null || r.slotIndex < 0)) {
        t[r.slotIndex] = r.badgeCode;
      }
    return t;
  }
  determineCanBeMuted(roomWidgetUserInfoUpdateEvent) {
    return this.determineModerationLevel(roomWidgetUserInfoUpdateEvent, (t, r) =>
      this.checkUserWithRightsModerationLevel(roomWidgetUserInfoUpdateEvent, r.whoCanMute),
    );
  }
  determineCanBeKicked(roomWidgetUserInfoUpdateEvent) {
    return this.determineModerationLevel(roomWidgetUserInfoUpdateEvent, (t, r) =>
      r.whoCanKick === 2 ? true : this.checkUserWithRightsModerationLevel(roomWidgetUserInfoUpdateEvent, r.whoCanKick),
    );
  }
  determineCanBeBanned(roomWidgetUserInfoUpdateEvent) {
    return this.determineModerationLevel(roomWidgetUserInfoUpdateEvent, (t, r) =>
      this.checkUserWithRightsModerationLevel(roomWidgetUserInfoUpdateEvent, r.whoCanBan),
    );
  }
  checkUserWithRightsModerationLevel(roomWidgetUserInfoUpdateEvent, t) {
    let r =
      roomWidgetUserInfoUpdateEvent.myRoomControllerLevel === RoomControllerLevelEnum.ROOM_CONTROLLER ||
      roomWidgetUserInfoUpdateEvent.myRoomControllerLevel >= RoomControllerLevelEnum.ROOM_OWNER;
    let a =
      roomWidgetUserInfoUpdateEvent.isGuildRoom &&
      roomWidgetUserInfoUpdateEvent.myRoomControllerLevel >= RoomControllerLevelEnum.GUILD_ADMIN;
    switch (t) {
      case 4:
        return a;
      case 1:
        return r;
      case 5:
        return r || a;
      default:
        return roomWidgetUserInfoUpdateEvent.myRoomControllerLevel >= RoomControllerLevelEnum.ROOM_OWNER;
    }
  }
  determineModerationLevel(roomWidgetUserInfoUpdateEvent, callback) {
    if (!(this._container?.roomSession?.isPrivateRoom ?? false)) return false;
    let roomModerationSettings = this._container?.roomSession?.roomModerationSettings ?? null;
    return (
      (roomModerationSettings != null ? callback(roomWidgetUserInfoUpdateEvent, roomModerationSettings) : false) &&
      roomWidgetUserInfoUpdateEvent.targetRoomControllerLevel < RoomControllerLevelEnum.ROOM_OWNER
    );
  }
  handleGetFurniInfoMessage(roomWidgetRoomObjectMessage, t) {
    if (this._container?.events == null || this._container.roomEngine == null || roomWidgetRoomObjectMessage.id < 0)
      return;
    let roomWidgetFurniInfoUpdateEvent = new RoomWidgetFurniInfoUpdateEvent(RoomWidgetFurniInfoUpdateEvent.FURNI);
    roomWidgetFurniInfoUpdateEvent.id = roomWidgetRoomObjectMessage.id;
    roomWidgetFurniInfoUpdateEvent.category = roomWidgetRoomObjectMessage.category;
    let roomObject = this._container.roomEngine.getRoomObject(
      t,
      roomWidgetRoomObjectMessage.id,
      roomWidgetRoomObjectMessage.category,
    );
    if (roomObject == null) return;
    let model = roomObject.getModel();
    if (model == null) return;
    let string = model.getString(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM);
    if (string != null) {
      roomWidgetFurniInfoUpdateEvent.extraParam = string;
    }
    let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT);
    let stuffDataWrapperForType = StuffDataFactory.getStuffDataWrapperForType(number);
    stuffDataWrapperForType?.initializeFromRoomObjectModel(model);
    roomWidgetFurniInfoUpdateEvent.stuffData = stuffDataWrapperForType;
    let type = roomObject.getType();
    if (type.indexOf("poster") === 0) {
      let p = Number.parseInt(type.replace("poster", ""), 10);
      roomWidgetFurniInfoUpdateEvent.name = `\${poster_${p}_name}`;
      roomWidgetFurniInfoUpdateEvent.description = `\${poster_${p}_desc}`;
    } else {
      let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
      let m =
        roomWidgetRoomObjectMessage.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
          ? this._container.sessionDataManager?.getFloorItemData(number)
          : this._container.sessionDataManager?.getWallItemData(number);
      if (m != null) {
        let v =
          roomWidgetRoomObjectMessage.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
            ? "roomItem"
            : "wallItem";
        roomWidgetFurniInfoUpdateEvent.name = `\${${v}.name.${m.id}}`;
        roomWidgetFurniInfoUpdateEvent.isNft = m.className.indexOf("nft_") === 0;
        roomWidgetFurniInfoUpdateEvent.description = m.description;
        roomWidgetFurniInfoUpdateEvent.purchaseOfferId = m.purchaseOfferId;
        roomWidgetFurniInfoUpdateEvent.bcOfferId = m.bcOfferId;
        roomWidgetFurniInfoUpdateEvent.tradeable = m.tradeable;
        roomWidgetFurniInfoUpdateEvent.purchaseCouldBeUsedForBuyout = m.purchaseCouldBeUsedForBuyout;
        roomWidgetFurniInfoUpdateEvent.rentOfferId = m.rentOfferId;
        roomWidgetFurniInfoUpdateEvent.rentCouldBeUsedForBuyout = m.rentCouldBeUsedForBuyout;
        roomWidgetFurniInfoUpdateEvent.availableForBuildersClub = m.availableForBuildersClub;
        roomWidgetFurniInfoUpdateEvent.classId = number;
      }
    }
    if (roomWidgetRoomObjectMessage.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      this._container.userDefinedRoomEvents?.stuffSelected(roomObject.getId());
    } else {
      if (roomWidgetRoomObjectMessage.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
        this._container.userDefinedRoomEvents?.stuffSelected(-roomObject.getId());
      }
    }
    if (type.indexOf("post_it") > -1) {
      roomWidgetFurniInfoUpdateEvent.isStickie = true;
    }
    let number2 = model.getNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIME);
    let number3 = model.getNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIMESTAMP);
    roomWidgetFurniInfoUpdateEvent.expiration =
      number2 < 0 ? number2 : Math.max(0, number2 - (Date.now() - number3) / 1e3);
    let _ = this._container.roomEngine.getRoomObjectImage(
      t,
      roomWidgetRoomObjectMessage.id,
      roomWidgetRoomObjectMessage.category,
      new Vector3d(180, 0, 0),
      64,
      null,
    );
    if (_?.data == null || _.data.width > 140 || _.data.height > 200) {
      _ = this._container.roomEngine.getRoomObjectImage(
        t,
        roomWidgetRoomObjectMessage.id,
        roomWidgetRoomObjectMessage.category,
        new Vector3d(180, 0, 0),
        1,
        null,
      );
    }
    roomWidgetFurniInfoUpdateEvent.image = _?.data ?? null;
    roomWidgetFurniInfoUpdateEvent.isWallItem =
      roomWidgetRoomObjectMessage.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM;
    roomWidgetFurniInfoUpdateEvent.isRoomOwner = this._container.roomSession?.isRoomOwner ?? false;
    roomWidgetFurniInfoUpdateEvent.roomControllerLevel =
      this._container.roomSession?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER;
    roomWidgetFurniInfoUpdateEvent.isAnyRoomController =
      this._container.sessionDataManager?.isAnyRoomController ?? false;
    roomWidgetFurniInfoUpdateEvent.ownerId = model.getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID);
    roomWidgetFurniInfoUpdateEvent.ownerName = model.getString(RoomObjectVariableEnum.FURNITURE_OWNER_NAME);
    roomWidgetFurniInfoUpdateEvent.usagePolicy = model.getNumber(RoomObjectVariableEnum.FURNITURE_USAGE_POLICY);
    let u = Math.trunc(model.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_GUILD_ID));
    // patch 066-furni-group-id
    if (Number.isFinite(u) && u !== 0) {
      // end patch 066-furni-group-id
      roomWidgetFurniInfoUpdateEvent.groupId = u;
      this._container.connection?.send(new GetHabboGroupDetailsMessageComposer(u, false));
    }
    if (this._container.isOwnerOfFurniture(roomObject)) {
      roomWidgetFurniInfoUpdateEvent.isOwner = true;
    }
    this._container.events.dispatchEvent?.(roomWidgetFurniInfoUpdateEvent);
    if (roomWidgetFurniInfoUpdateEvent.extraParam != null && roomWidgetFurniInfoUpdateEvent.extraParam.length > 0) {
      let p = -1;
      let m = "";
      let v = "";
      let w = "";
      if (
        roomWidgetFurniInfoUpdateEvent.extraParam === RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_JUKEBOX
      ) {
        let roomItemPlaylist = this._musicController?.getRoomItemPlaylist() ?? null;
        if (roomItemPlaylist != null) {
          p = roomItemPlaylist.nowPlayingSongId;
          w = RoomWidgetSongUpdateEvent.SONG_PLAYING_CHANGED;
        }
      } else if (
        roomWidgetFurniInfoUpdateEvent.extraParam.indexOf(
          RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_SONGDISK,
        ) === 0
      ) {
        let I = roomWidgetFurniInfoUpdateEvent.extraParam.slice(
          RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_SONGDISK.length,
        );
        p = Number.parseInt(I, 10);
        w = RoomWidgetSongUpdateEvent.SONG_DATA_RECEIVED;
      }
      if (p !== -1) {
        let songInfo = this._musicController?.getSongInfo(p) ?? null;
        if (songInfo != null) {
          m = songInfo.name;
          v = songInfo.creator;
        }
        this._container.events.dispatchEvent?.(new RoomWidgetSongUpdateEvent(w, p, m, v));
      }
    }
  }
  onFigureUpdate = __name((e) => {
    if (this._container == null || e.userId < 0) return;
    let userDataByIndex = this._container.roomSession?.userDataManager.getUserDataByIndex(e.userId) ?? null;
    if (userDataByIndex == null) return;
    let webID = userDataByIndex.webID;
    let a = webID === (this._container.sessionDataManager?.userId ?? -1);
    this._widget?.updateUserData(webID, e.figure, e.achievementScore, e.customInfo, a, e.badgesRank);
  }, "onFigureUpdate");
  onPetInfo = __name((e) => {
    let petInfo = e.petInfo;
    let petUserData = this._container?.roomSession?.userDataManager.getPetUserData(petInfo.petId) ?? null;
    if (this._container?.events == null || petUserData == null) return;
    let figure = petUserData.figure;
    let petType = this.getPetType(figure);
    let petRace = this.getPetRace(figure);
    let d = null;
    if (petType === PetTypeEnum.MONSTERPLANT) {
      d = petInfo.level >= petInfo.adultLevel ? "std" : `grw${petInfo.level}`;
    }
    let c = figure + (d != null ? `/posture=${d}` : "");
    let f = this._cachedPetImages.get(c) ?? null;
    if (f == null) {
      f = this.getPetImage(figure, d);
      this._cachedPetImages.set(c, f);
    }
    let l = petInfo.ownerId === (this._container.sessionDataManager?.userId ?? -1);
    let roomWidgetPetInfoUpdateEvent = new RoomWidgetPetInfoUpdateEvent(
      petType,
      petRace,
      petUserData.name,
      petInfo.petId,
      f,
      l,
      petInfo.ownerId,
      petInfo.ownerName,
      petUserData.roomObjectId,
      petInfo.breedId,
    );
    roomWidgetPetInfoUpdateEvent.level = petInfo.level;
    roomWidgetPetInfoUpdateEvent.levelMax = petInfo.levelMax;
    roomWidgetPetInfoUpdateEvent.experience = petInfo.experience;
    roomWidgetPetInfoUpdateEvent.experienceMax = petInfo.experienceMax;
    roomWidgetPetInfoUpdateEvent.energy = petInfo.energy;
    roomWidgetPetInfoUpdateEvent.energyMax = petInfo.energyMax;
    roomWidgetPetInfoUpdateEvent.nutrition = petInfo.nutrition;
    roomWidgetPetInfoUpdateEvent.nutritionMax = petInfo.nutritionMax;
    roomWidgetPetInfoUpdateEvent.petRespect = petInfo.respect;
    roomWidgetPetInfoUpdateEvent.petRespectLeft = this._container.sessionDataManager?.petRespectLeft ?? 0;
    roomWidgetPetInfoUpdateEvent.age = petInfo.age;
    roomWidgetPetInfoUpdateEvent.hasFreeSaddle = petInfo.hasFreeSaddle;
    roomWidgetPetInfoUpdateEvent.isRiding = petInfo.isRiding;
    roomWidgetPetInfoUpdateEvent.canBreed = petInfo.canBreed;
    roomWidgetPetInfoUpdateEvent.canHarvest = petInfo.canHarvest;
    roomWidgetPetInfoUpdateEvent.canRevive = petInfo.canRevive;
    roomWidgetPetInfoUpdateEvent.rarityLevel = petInfo.rarityLevel;
    roomWidgetPetInfoUpdateEvent.skillTresholds = petInfo.skillTresholds;
    roomWidgetPetInfoUpdateEvent.canRemovePet = false;
    roomWidgetPetInfoUpdateEvent.accessRights = petInfo.accessRights;
    roomWidgetPetInfoUpdateEvent.maxWellBeingSeconds = petInfo.maxWellBeingSeconds;
    roomWidgetPetInfoUpdateEvent.remainingWellBeingSeconds = petInfo.remainingWellBeingSeconds;
    roomWidgetPetInfoUpdateEvent.remainingGrowingSeconds = petInfo.remainingGrowingSeconds;
    roomWidgetPetInfoUpdateEvent.hasBreedingPermission = petInfo.hasBreedingPermission;
    let roomSession = this._container.roomSession;
    if (
      l ||
      (roomSession?.isRoomOwner ?? false) ||
      (this._container.sessionDataManager?.isAnyRoomController ?? false) ||
      (roomSession?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER) >=
        RoomControllerLevelEnum.ROOM_CONTROLLER
    ) {
      roomWidgetPetInfoUpdateEvent.canRemovePet = true;
    }
    this._container.events.dispatchEvent?.(roomWidgetPetInfoUpdateEvent);
  }, "onPetInfo");
  onPetFigureUpdate = __name((e) => {
    let t = this._cachedPetImages.get(e.figure) ?? null;
    if (t == null) {
      t = this.getPetImage(e.figure);
      this._cachedPetImages.set(e.figure, t);
    }
    this._container?.events?.dispatchEvent?.(new RoomWidgetPetFigureUpdateEvent(e.petId, t));
  }, "onPetFigureUpdate");
  onPetBreedingResult = __name((e) => {
    if (this._container?.events == null) return;
    let breedPetsResultInfo = new BreedPetsResultInfo();
    breedPetsResultInfo.stuffId = e.resultData.stuffId;
    breedPetsResultInfo.classId = e.resultData.classId;
    breedPetsResultInfo.productCode = e.resultData.productCode;
    breedPetsResultInfo.userId = e.resultData.userId;
    breedPetsResultInfo.userName = e.resultData.userName;
    breedPetsResultInfo.rarityLevel = e.resultData.rarityLevel;
    breedPetsResultInfo.hasMutation = e.resultData.hasMutation;
    let breedPetsResultInfo2 = new BreedPetsResultInfo();
    breedPetsResultInfo2.stuffId = e.otherResultData.stuffId;
    breedPetsResultInfo2.classId = e.otherResultData.classId;
    breedPetsResultInfo2.productCode = e.otherResultData.productCode;
    breedPetsResultInfo2.userId = e.otherResultData.userId;
    breedPetsResultInfo2.userName = e.otherResultData.userName;
    breedPetsResultInfo2.rarityLevel = e.otherResultData.rarityLevel;
    breedPetsResultInfo2.hasMutation = e.otherResultData.hasMutation;
    this._container.events.dispatchEvent?.(
      new RoomWidgetPetBreedingResultEvent(breedPetsResultInfo, breedPetsResultInfo2),
    );
  }, "onPetBreedingResult");
  onPetBreedingEvent = __name((e) => {
    if (this._container?.events == null) return;
    let roomWidgetPetBreedingEvent = new RoomWidgetPetBreedingEvent();
    roomWidgetPetBreedingEvent.state = e.state;
    roomWidgetPetBreedingEvent.ownPetId = e.ownPetId;
    roomWidgetPetBreedingEvent.otherPetId = e.otherPetId;
    this._container.events.dispatchEvent?.(roomWidgetPetBreedingEvent);
  }, "onPetBreedingEvent");
  onConfirmPetBreedingEvent = __name((e) => {
    if (this._container?.events == null) return;
    let confirmPetBreedingPetData = new ConfirmPetBreedingPetData();
    confirmPetBreedingPetData.webId = e.pet1.webId;
    confirmPetBreedingPetData.name = e.pet1.name;
    confirmPetBreedingPetData.level = e.pet1.level;
    confirmPetBreedingPetData.figure = e.pet1.figure;
    confirmPetBreedingPetData.owner = e.pet1.owner;
    let confirmPetBreedingPetData2 = new ConfirmPetBreedingPetData();
    confirmPetBreedingPetData2.webId = e.pet2.webId;
    confirmPetBreedingPetData2.name = e.pet2.name;
    confirmPetBreedingPetData2.level = e.pet2.level;
    confirmPetBreedingPetData2.figure = e.pet2.figure;
    confirmPetBreedingPetData2.owner = e.pet2.owner;
    let a = [];
    for (let s of e.rarityCategories) {
      let breedingRarityCategoryData = new BreedingRarityCategoryData();
      breedingRarityCategoryData.chance = s.chance;
      breedingRarityCategoryData.breeds = s.breeds.slice();
      a.push(breedingRarityCategoryData);
    }
    this._container.events.dispatchEvent?.(
      new RoomWidgetConfirmPetBreedingEvent(
        e.nestId,
        confirmPetBreedingPetData,
        confirmPetBreedingPetData2,
        a,
        e.resultPetTypeId,
      ),
    );
  }, "onConfirmPetBreedingEvent");
  onConfirmPetBreedingResultEvent = __name((e) => {
    this._container?.events?.dispatchEvent?.(
      new RoomWidgetConfirmPetBreedingResultEvent(e.breedingNestStuffId, e.result),
    );
  }, "onConfirmPetBreedingResultEvent");
  onPetCommands = __name((e) => {
    this._container?.events?.dispatchEvent?.(
      new RoomWidgetPetCommandsUpdateEvent(e.petId, e.allCommands.slice(), e.enabledCommands.slice()),
    );
  }, "onPetCommands");
  onFavouriteGroupUpdated = __name((e) => {
    this._widget?.favouriteGroupUpdated(e.roomIndex, e.habboGroupId, e.status, e.habboGroupName);
  }, "onFavouriteGroupUpdated");
  getPetImage(e, t = null) {
    let petFigureData = new PetFigureData(e);
    return (
      (
        this._container?.roomEngine?.getPetImage(
          petFigureData.typeId,
          petFigureData.paletteId,
          petFigureData.color,
          new Vector3d(90, 0, 0),
          64,
          null,
          true,
          0,
          petFigureData.customParts,
          t,
        ) ?? null
      )?.data ?? new BitmapData(30, 30, false, 4289374890)
    );
  }
  getPetType(e) {
    return this.getSpaceSeparatedInteger(e, 0);
  }
  getPetRace(e) {
    return this.getSpaceSeparatedInteger(e, 1);
  }
  getSpaceSeparatedInteger(e, t) {
    if (e != null) {
      let r = e.split(" ");
      if (r.length > t) return Number.parseInt(r[t] ?? "-1", 10);
    }
    return -1;
  }
  onNowPlayingChanged = __name((e) => {
    if (this._musicController == null || this._container?.events == null) return;
    let t = e.id;
    let r = "";
    let a = "";
    if (t !== -1) {
      let songInfo = this._musicController.getSongInfo(t);
      if (songInfo != null) {
        r = songInfo.name;
        a = songInfo.creator;
      }
    }
    this._container.events.dispatchEvent?.(
      new RoomWidgetSongUpdateEvent(RoomWidgetSongUpdateEvent.SONG_PLAYING_CHANGED, t, r, a),
    );
  }, "onNowPlayingChanged");
  onSongInfoReceivedEvent = __name((e) => {
    if (this._musicController == null || this._container?.events == null) return;
    let songInfo = this._musicController.getSongInfo(e.id);
    if (songInfo != null) {
      this._container.events.dispatchEvent?.(
        new RoomWidgetSongUpdateEvent(
          RoomWidgetSongUpdateEvent.SONG_DATA_RECEIVED,
          e.id,
          songInfo.name,
          songInfo.creator,
        ),
      );
    }
  }, "onSongInfoReceivedEvent");
  onRelationshipStatusEvent = __name((e) => {
    let widget = this._widget;
    if (widget != null && (widget.mainWindow?.visible ?? false) && e.relationshipStatusMap != null) {
      widget.setRelationshipStatus(e.userId, e.relationshipStatusMap);
    }
  }, "onRelationshipStatusEvent");
  getContainerRoomEngine() {
    return this._container?.roomEngine;
  }
};
