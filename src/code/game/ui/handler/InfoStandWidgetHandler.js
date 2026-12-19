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
  constructor(e) {
    this._musicController = e;
    this._musicController?.events.addEventListener?.(
      NowPlayingEvent.NOW_PLAYING_SONG_CHANGED,
      this.onNowPlayingChanged,
    );
    this._musicController?.events.addEventListener?.(
      SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED,
      this.onSongInfoReceivedEvent,
    );
  }
  set widget(e) {
    this._widget = e;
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
  set container(e) {
    if (this._container != null) {
      let r = this._container.roomSessionManager?.events ?? null;
      r?.removeEventListener?.(RoomSessionUserFigureUpdateEvent.USER_FIGURE, this.onFigureUpdate);
      r?.removeEventListener?.(RoomSessionPetInfoUpdateEvent.PET_INFO, this.onPetInfo);
      r?.removeEventListener?.(RoomSessionPetCommandsUpdateEvent.PET_COMMANDS, this.onPetCommands);
      r?.removeEventListener?.(
        RoomSessionFavouriteGroupUpdateEvent.FAVOURITE_GROUP_UPDATE,
        this.onFavouriteGroupUpdated,
      );
      r?.removeEventListener?.(RoomSessionPetFigureUpdateEvent.PET_FIGURE_UPDATE, this.onPetFigureUpdate);
      r?.removeEventListener?.(RoomSessionPetBreedingResultEvent.PET_BREEDING_RESULT, this.onPetBreedingResult);
      r?.removeEventListener?.(RoomSessionPetBreedingEvent.PET_BREEDING, this.onPetBreedingEvent);
      r?.removeEventListener?.(RoomSessionConfirmPetBreedingEvent.CONFIRM_PET_BREEDING, this.onConfirmPetBreedingEvent);
      r?.removeEventListener?.(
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
    this._container = e;
    if (this._container == null) return;
    let t = this._container.roomSessionManager?.events ?? null;
    t?.addEventListener?.(RoomSessionUserFigureUpdateEvent.USER_FIGURE, this.onFigureUpdate);
    t?.addEventListener?.(RoomSessionPetInfoUpdateEvent.PET_INFO, this.onPetInfo);
    t?.addEventListener?.(RoomSessionPetCommandsUpdateEvent.PET_COMMANDS, this.onPetCommands);
    t?.addEventListener?.(RoomSessionFavouriteGroupUpdateEvent.FAVOURITE_GROUP_UPDATE, this.onFavouriteGroupUpdated);
    t?.addEventListener?.(RoomSessionPetFigureUpdateEvent.PET_FIGURE_UPDATE, this.onPetFigureUpdate);
    t?.addEventListener?.(RoomSessionPetBreedingResultEvent.PET_BREEDING_RESULT, this.onPetBreedingResult);
    t?.addEventListener?.(RoomSessionPetBreedingEvent.PET_BREEDING, this.onPetBreedingEvent);
    t?.addEventListener?.(RoomSessionConfirmPetBreedingEvent.CONFIRM_PET_BREEDING, this.onConfirmPetBreedingEvent);
    t?.addEventListener?.(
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
  processWidgetMessage(e) {
    if (e == null || this._container == null) return null;
    let t = 0;
    let r = null;
    let a = e instanceof RoomWidgetUserActionMessage ? e : null;
    if (
      a != null &&
      ((t = a.userId),
      e.type === RoomWidgetUserActionMessage.REQUEST_PET_UPDATE ||
      e.type === RoomWidgetUserActionMessage.RESPECT_PET ||
      e.type === RoomWidgetUserActionMessage.PICK_UP_PET ||
      e.type === RoomWidgetUserActionMessage.WIRED_INSPECT_PET ||
      e.type === RoomWidgetUserActionMessage.MOUNT_PET ||
      e.type === RoomWidgetUserActionMessage.TOGGLE_PET_RIDING_PERMISSION ||
      e.type === RoomWidgetUserActionMessage.TOGGLE_PET_BREEDING_PERMISSION ||
      e.type === RoomWidgetUserActionMessage.DISMOUNT_PET ||
      e.type === RoomWidgetUserActionMessage.SADDLE_OFF ||
      e.type === RoomWidgetUserActionMessage.GIVE_CARRY_ITEM_TO_PET ||
      e.type === RoomWidgetUserActionMessage.GIVE_WATER_TO_PET ||
      e.type === RoomWidgetUserActionMessage.GIVE_LIGHT_TO_PET ||
      e.type === RoomWidgetUserActionMessage.TREAT_PET
        ? (r = this._container.roomSession?.userDataManager.getPetUserData(t) ?? null)
        : e.type === RoomWidgetUserActionMessage.WIRED_INSPECT_BOT
          ? (r = this._container.roomSession?.userDataManager.getRentableBotUserData(t) ?? null)
          : (r = this._container.roomSession?.userDataManager.getUserData(t) ?? null),
      r == null)
    )
      return null;
    let s = 0;
    let o = 0;
    let d = e instanceof RoomWidgetFurniActionMessage ? e : null;
    switch ((d != null && ((s = d.furniId), (o = d.furniCategory)), e.type)) {
      case RoomWidgetRoomObjectMessage.GET_OBJECT_INFO:
        return e instanceof RoomWidgetRoomObjectMessage ? this.handleGetObjectInfoMessage(e) : null;
      case RoomWidgetRoomObjectMessage.GET_OBJECT_NAME:
        return e instanceof RoomWidgetRoomObjectMessage ? this.handleGetObjectNameMessage(e) : null;
      case RoomWidgetUserActionMessage.SEND_FRIEND_REQUEST:
        this._container.friendList?.askForAFriend(t, r.name);
        break;
      case RoomWidgetUserActionMessage.RESPECT_USER:
        this._container.sessionDataManager?.giveRespect(t);
        break;
      case RoomWidgetUserActionMessage.REPLENISH_RESPECT: {
        let c = this._container.catalog?.getPurse().getActivityPointsForType(ActivityPointTypeEnum.DUCKET) ?? 0;
        let f = this._container.config?.getInteger("respect.replenish_cost_duckets", 50) ?? 50;
        if (c < f) {
          let l =
            this._container.localization?.getLocalizationWithParams(
              "respect.replenish.not_enough_duckets.title",
              "",
              "amount",
              String(f),
            ) ?? "${respect.replenish.not_enough_duckets.title}";
          this._container.windowManager?.alert("${respect.replenish.not_enough_duckets.title}", l, 0, null);
        } else {
          let l =
            this._container.localization?.getLocalizationWithParams(
              "respect.replenish.desc",
              "",
              "amount",
              String(f),
            ) ?? "";
          this._container.windowManager?.confirm("${respect.replenish.title}", l, 0, this.onRespectReplenishClicked);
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
        this._container.roomSession?.banUserWithDuration(r.webID, e.type);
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
        let c = this._container.roomSession?.userDataManager.getUserData(a?.userId ?? t) ?? null;
        if (c != null) {
          this._container.inventory?.setupTrading(c.roomObjectId, c.name);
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
        let c = d?.objectData ?? null;
        if (c != null) {
          let f = new HabboMap();
          for (let l of c.split("	")) {
            let b = l.split("=", 2);
            if (b.length === 2) {
              f.add(b[0] ?? "", b[1] ?? "");
            }
          }
          this._container.roomEngine?.modifyRoomObjectDataWithMap(
            s,
            o,
            RoomObjectOperationEnum.OBJECT_SAVE_STUFF_DATA,
            f,
          );
        }
        break;
      }
      case RoomWidgetUserActionMessage.REQUEST_PET_UPDATE:
        this._container.roomSession?.userDataManager.requestPetInfo(t);
        break;
      case RoomWidgetRoomTagSearchMessage.ROOM_TAG_SEARCH:
        if (e instanceof RoomWidgetRoomTagSearchMessage) {
          this._container.navigator?.performTagSearch(e.tag);
        }
        break;
      case RoomWidgetGetBadgeDetailsMessage.WIDGET_MESSAGE_GET_BADGE_DETAILS: {
        if (!(e instanceof RoomWidgetGetBadgeDetailsMessage)) break;
        let c = e;
        this._container.habboGroupsManager?.showGroupBadgeInfo(c.own, c.groupId);
        break;
      }
      case RoomWidgetGetBadgeImageMessage.WIDGET_MESSAGE_GET_BADGE_IMAGE:
        if (e instanceof RoomWidgetGetBadgeImageMessage) {
          this._widget?.refreshBadge(e.badgeId);
        }
        break;
      case RoomWidgetUserActionMessage.REPORT:
        this._container.habboHelp?.reportUser(t, -1, null);
        break;
      case RoomWidgetUserActionMessage.REPORT_CFH_OTHER:
        this._container.habboHelp?.reportUser(t, 124, null);
        break;
      case RoomWidgetPetCommandMessage.REQUEST_COMMANDS:
        if (e instanceof RoomWidgetPetCommandMessage) {
          this._container.roomSession?.requestPetCommands(e.petId);
        }
        break;
      case RoomWidgetPetCommandMessage.PET_COMMAND:
        if (e instanceof RoomWidgetPetCommandMessage) {
          this._container.roomSession?.sendChatMessage(e.value ?? "");
        }
        break;
      case RoomWidgetChangeMottoMessage.CHANGE_MOTTO:
        if (e instanceof RoomWidgetChangeMottoMessage) {
          this._container.roomSession?.sendChangeMottoMessage(e.motto);
        }
        break;
      case RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE: {
        if (!(e instanceof RoomWidgetOpenProfileMessage)) break;
        let c = e;
        this._container.habboTracking?.trackGoogle("extendedProfile", c.trackingLocation);
        this._container.connection?.send(new GetExtendedProfileMessageComposer(c.userId));
        break;
      }
      case RoomWidgetPresentOpenMessage.OPEN_PRESENT: {
        if (!(e instanceof RoomWidgetPresentOpenMessage)) break;
        let c = e;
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
  processEvent(e) {
    if (e.type === RoomSessionUserBadgesEvent.USER_BADGES && this._widget != null) {
      let t = e;
      this._widget.refreshBadges(t.userId, t.selectedBadges);
    }
  }
  update() {}
  get isActivityDisplayEnabled() {
    return this._container?.config?.getBoolean("activity.point.display.enabled") ?? false;
  }
  get canConfigureSelectedFurniture() {
    let e = this._container;
    let t = e?.sessionDataManager;
    if (t?.hasSecurity(SecurityLevelEnum.MODERATOR)) return true;
    let r = this._widget?.furniData;
    if (
      !SandboxEnvironments.isSandboxEnvironmentId(e?.config?.getProperty(HabboProperty.ENVIRONMENT_ID) ?? "") ||
      r?.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    )
      return false;
    let a = e?.roomSession;
    if (
      a == null ||
      (!a.isRoomOwner && r.ownerId !== t?.userId && a.roomControllerLevel < RoomControllerLevelEnum.ROOM_CONTROLLER)
    )
      return false;
    let s = t?.getFloorItemData(r.classId);
    return s != null && InfoStandWidgetHandler.SANDBOX_CONFIGURABLE_FURNI.includes(s.className);
  }
  setObjectData(e) {
    let t = this._container;
    let r = this._widget;
    if (t != null && r != null && this.canConfigureSelectedFurniture && r.furniData.id > 0) {
      t.connection?.send(new SetObjectDataMessageComposer(r.furniData.id, e));
    }
  }
  onGroupDetails = __name((e) => {
    let t = e.data;
    let r = this._widget;
    let a = r?.furniView ?? null;
    if (r?.furniData.groupId === t.groupId && a != null) {
      a.groupBadgeId = t.badgeCode;
      a.groupName = t.groupName;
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
  handleGetObjectNameMessage(e) {
    let t = this._container?.roomSession?.roomId ?? 0;
    let r = null;
    let a = 0;
    let s = 0;
    let o = 0;
    switch (e.category) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM: {
        if (this._container?.events == null || this._container.roomEngine == null) return null;
        let d = this._container.roomEngine.getRoomObject(t, e.id, e.category);
        if (d == null) return null;
        let c = d.getType();
        if (c.indexOf("poster") === 0) {
          r = `\${poster_${Number.parseInt(c.replace("poster", ""), 10)}_name}`;
          s = d.getId();
          o = -1;
        } else {
          let f = d.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
          let l =
            e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
              ? this._container.sessionDataManager?.getFloorItemData(f)
              : this._container.sessionDataManager?.getWallItemData(f);
          if (l == null) return null;
          r = l.localizedName;
          s = d.getId();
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
        let d = this._container.roomSession.userDataManager.getUserDataByIndex(e.id);
        if (d == null) return null;
        r = d.name;
        a = d.type;
        s = d.roomObjectId;
        o = d.webID;
        break;
      }
    }
    if (r != null) {
      this._container?.events?.dispatchEvent?.(new RoomWidgetRoomObjectNameEvent(o, e.category, r, a, s));
    }
    return null;
  }
  handleGetObjectInfoMessage(e) {
    let t = this._container?.roomSession?.roomId ?? 0;
    switch (e.category) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        this.handleGetFurniInfoMessage(e, t);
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
        let r = this._container.roomSession.userDataManager.getUserDataByIndex(e.id);
        if (r == null) return null;
        switch (r.type) {
          case RoomObjectTypeEnum.OBJECT_TYPE_PET:
            this.handleGetPetInfoMessage(r.webID);
            break;
          case RoomObjectTypeEnum.OBJECT_TYPE_USER:
            this.handleGetUserInfoMessage(t, e.id, e.category, r);
            break;
          case RoomObjectTypeEnum.OBJECT_TYPE_BOT:
            this.handleGetBotInfoMessage(t, e.id, e.category, r);
            break;
          case RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT:
            this.handleGetRentableBotInfoMessage(t, e.id, e.category, r);
            break;
        }
        this._container.userDefinedRoomEvents?.userSelected(e.id);
        break;
      }
    }
    return null;
  }
  handleGetPetInfoMessage(e) {
    if (this._container?.config?.getBoolean("petSelect.enabled") ?? false) {
      this._container?.connection?.send(new PetSelectedMessageComposer(e));
    }
    this._container?.roomSession?.userDataManager.requestPetInfo(e);
  }
  handleGetBotInfoMessage(e, t, r, a) {
    if (this._container == null) return;
    let s = new RoomWidgetUserInfoUpdateEvent(RoomWidgetUserInfoUpdateEvent.BOT);
    s.name = a.name;
    s.motto = a.custom;
    s.webID = a.webID;
    s.userRoomId = t;
    s.userType = a.type;
    let o = this._container.roomEngine?.getRoomObject(e, t, r) ?? null;
    if (o != null) {
      s.carryItem = o.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT) ?? 0;
    }
    s.amIOwner = this._container.roomSession?.isRoomOwner ?? false;
    s.isGuildRoom = this._container.roomSession?.isGuildRoom ?? false;
    s.myRoomControllerLevel =
      this._container.roomSession?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER;
    s.amIAnyRoomController = this._container.sessionDataManager?.isAnyRoomController ?? false;
    s.canBeKicked = this._container.roomSession?.isRoomOwner ?? false;
    s.badges = [RoomWidgetUserInfoUpdateEvent.DEFAULT_BOT_BADGE_ID];
    s.figure = a.figure;
    this._container.events?.dispatchEvent?.(s);
  }
  handleGetRentableBotInfoMessage(e, t, r, a) {
    if (this._container == null) return;
    let s = new RoomWidgetRentableBotInfoUpdateEvent();
    s.name = a.name;
    s.motto = a.custom;
    s.webID = a.webID;
    s.userRoomId = t;
    s.ownerId = a.ownerId;
    s.ownerName = a.ownerName;
    s.botSkills = a.botSkills;
    let o = this._container.roomEngine?.getRoomObject(e, t, r) ?? null;
    if (o != null) {
      s.carryItem = o.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT) ?? 0;
    }
    s.amIOwner = this._container.roomSession?.isRoomOwner ?? false;
    s.myRoomControllerLevel =
      this._container.roomSession?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER;
    s.amIAnyRoomController = this._container.sessionDataManager?.isAnyRoomController ?? false;
    s.badges = [RoomWidgetUserInfoUpdateEvent.DEFAULT_BOT_BADGE_ID];
    s.figure = a.figure;
    this._container.events?.dispatchEvent?.(s);
  }
  handleGetUserInfoMessage(e, t, r, a) {
    if (this._container == null) return;
    let s =
      a.webID === (this._container.sessionDataManager?.userId ?? -1)
        ? RoomWidgetUserInfoUpdateEvent.OWN_USER
        : RoomWidgetUserInfoUpdateEvent.PEER;
    let o = new RoomWidgetUserInfoUpdateEvent(s);
    o.isSpectatorMode = this._container.roomSession?.isSpectatorMode ?? false;
    o.name = a.name;
    o.motto = a.custom;
    if (this.isActivityDisplayEnabled) {
      o.achievementScore = a.achievementScore;
    }
    o.webID = a.webID;
    o.userRoomId = t;
    o.userType = RoomObjectTypeEnum.OBJECT_TYPE_USER;
    o.badgesRank = a.badgesRank;
    let d = this._container.roomEngine?.getRoomObject(e, t, r) ?? null;
    if (d != null) {
      o.carryItem = d.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT) ?? 0;
    }
    if (s === RoomWidgetUserInfoUpdateEvent.OWN_USER) {
      o.realName = this._container.sessionDataManager?.realName ?? "";
      o.allowNameChange = this._container.sessionDataManager?.nameChangeAllowed ?? false;
    }
    o.amIOwner = this._container.roomSession?.isRoomOwner ?? false;
    o.isGuildRoom = this._container.roomSession?.isGuildRoom ?? false;
    o.myRoomControllerLevel =
      this._container.roomSession?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER;
    o.amIAnyRoomController = this._container.sessionDataManager?.isAnyRoomController ?? false;
    o.amIAnAmbassador = this._container.sessionDataManager?.isAmbassador ?? false;
    if (s === RoomWidgetUserInfoUpdateEvent.PEER) {
      o.isBlocked = this._container.sessionDataManager?.isBlocked(a.webID) ?? false;
      o.canBeAskedAsFriend = this._container.friendList?.canBeAskedForAFriend(a.webID) ?? false;
      let f = this._container.friendList?.getFriend(a.webID) ?? null;
      if (f != null) {
        o.realName = f.realName;
        o.isFriend = true;
      }
      if (d != null) {
        let _ = d.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_FLAT_CONTROL) ?? Number.NaN;
        if (!Number.isNaN(_)) {
          o.targetRoomControllerLevel = _;
        }
        o.canBeMuted = this.determineCanBeMuted(o);
        o.canBeKicked = this.determineCanBeKicked(o);
        o.canBeBanned = this.determineCanBeBanned(o);
      }
      o.isIgnored = this._container.sessionDataManager?.isIgnored(a.webID) ?? false;
      o.respectLeft = this._container.sessionDataManager?.respectLeft ?? 0;
      o.respectReplenishesLeft = this._container.sessionDataManager?.respectReplenishesLeft ?? 0;
      let l = !(this._container.sessionDataManager?.systemShutDown ?? false);
      let b = this._container.roomSession?.tradeMode ?? RoomTradingLevelEnum.NO_TRADING;
      if (!l) o.canTrade = false;
      else
        switch (b) {
          default:
            o.canTrade = false;
            break;
          case RoomTradingLevelEnum.ROOM_CONTROLLER_REQUIRED: {
            let _ =
              o.myRoomControllerLevel !== RoomControllerLevelEnum.NOT_CONTROLLER &&
              o.myRoomControllerLevel !== RoomControllerLevelEnum.GUILD_MEMBER;
            let u =
              o.targetRoomControllerLevel !== RoomControllerLevelEnum.NOT_CONTROLLER &&
              o.targetRoomControllerLevel !== RoomControllerLevelEnum.GUILD_MEMBER;
            o.canTrade = _ || u;
            break;
          }
          case RoomTradingLevelEnum.FREE_TRADING:
            o.canTrade = true;
            break;
        }
      o.canTradeReason = RoomWidgetUserInfoUpdateEvent.TRADE_REASON_OK;
      if (!l) {
        o.canTradeReason = RoomWidgetUserInfoUpdateEvent.TRADE_REASON_SHUTDOWN;
      }
      if (b !== RoomTradingLevelEnum.FREE_TRADING) {
        o.canTradeReason = RoomWidgetUserInfoUpdateEvent.TRADE_REASON_NO_TRADINGROOM;
      }
    }
    o.groupId = Number.parseInt(a.groupID ?? "0", 10) || 0;
    o.groupBadgeId = this._container.sessionDataManager?.getGroupBadgeId(o.groupId) ?? "";
    o.groupName = a.groupName;
    this._container.roomSession?.userDataManager.requestUserSelectedBadges(a.webID);
    let c = this._container.roomSession?.userDataManager.getUserSelectedBadges(a.webID) ?? [];
    o.selectedBadges = c;
    o.badges = this.getBadgeCodesFromSelectedBadges(c);
    o.figure = a.figure;
    this._container.events?.dispatchEvent?.(o);
    this._container.habboGroupsManager?.updateVisibleExtendedProfile(a.webID);
    this._container.connection?.send(new GetRelationshipStatusInfoMessageComposer(a.webID));
  }
  getBadgeCodesFromSelectedBadges(e) {
    let t = [];
    for (let r of e ?? [])
      if (!(r == null || r.slotIndex < 0)) {
        t[r.slotIndex] = r.badgeCode;
      }
    return t;
  }
  determineCanBeMuted(e) {
    return this.determineModerationLevel(e, (t, r) => this.checkUserWithRightsModerationLevel(e, r.whoCanMute));
  }
  determineCanBeKicked(e) {
    return this.determineModerationLevel(e, (t, r) =>
      r.whoCanKick === 2 ? true : this.checkUserWithRightsModerationLevel(e, r.whoCanKick),
    );
  }
  determineCanBeBanned(e) {
    return this.determineModerationLevel(e, (t, r) => this.checkUserWithRightsModerationLevel(e, r.whoCanBan));
  }
  checkUserWithRightsModerationLevel(e, t) {
    let r =
      e.myRoomControllerLevel === RoomControllerLevelEnum.ROOM_CONTROLLER ||
      e.myRoomControllerLevel >= RoomControllerLevelEnum.ROOM_OWNER;
    let a = e.isGuildRoom && e.myRoomControllerLevel >= RoomControllerLevelEnum.GUILD_ADMIN;
    switch (t) {
      case 4:
        return a;
      case 1:
        return r;
      case 5:
        return r || a;
      default:
        return e.myRoomControllerLevel >= RoomControllerLevelEnum.ROOM_OWNER;
    }
  }
  determineModerationLevel(e, t) {
    if (!(this._container?.roomSession?.isPrivateRoom ?? false)) return false;
    let r = this._container?.roomSession?.roomModerationSettings ?? null;
    return (r != null ? t(e, r) : false) && e.targetRoomControllerLevel < RoomControllerLevelEnum.ROOM_OWNER;
  }
  handleGetFurniInfoMessage(e, t) {
    if (this._container?.events == null || this._container.roomEngine == null || e.id < 0) return;
    let r = new RoomWidgetFurniInfoUpdateEvent(RoomWidgetFurniInfoUpdateEvent.FURNI);
    r.id = e.id;
    r.category = e.category;
    let a = this._container.roomEngine.getRoomObject(t, e.id, e.category);
    if (a == null) return;
    let s = a.getModel();
    if (s == null) return;
    let o = s.getString(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM);
    if (o != null) {
      r.extraParam = o;
    }
    let d = s.getNumber(RoomObjectVariableEnum.FURNITURE_DATA_FORMAT);
    let c = StuffDataFactory.getStuffDataWrapperForType(d);
    c?.initializeFromRoomObjectModel(s);
    r.stuffData = c;
    let f = a.getType();
    if (f.indexOf("poster") === 0) {
      let p = Number.parseInt(f.replace("poster", ""), 10);
      r.name = `\${poster_${p}_name}`;
      r.description = `\${poster_${p}_desc}`;
    } else {
      let p = s.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
      let m =
        e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
          ? this._container.sessionDataManager?.getFloorItemData(p)
          : this._container.sessionDataManager?.getWallItemData(p);
      if (m != null) {
        let v = e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ? "roomItem" : "wallItem";
        r.name = `\${${v}.name.${m.id}}`;
        r.isNft = m.className.indexOf("nft_") === 0;
        r.description = m.description;
        r.purchaseOfferId = m.purchaseOfferId;
        r.bcOfferId = m.bcOfferId;
        r.tradeable = m.tradeable;
        r.purchaseCouldBeUsedForBuyout = m.purchaseCouldBeUsedForBuyout;
        r.rentOfferId = m.rentOfferId;
        r.rentCouldBeUsedForBuyout = m.rentCouldBeUsedForBuyout;
        r.availableForBuildersClub = m.availableForBuildersClub;
        r.classId = p;
      }
    }
    if (e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      this._container.userDefinedRoomEvents?.stuffSelected(a.getId());
    } else {
      if (e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
        this._container.userDefinedRoomEvents?.stuffSelected(-a.getId());
      }
    }
    if (f.indexOf("post_it") > -1) {
      r.isStickie = true;
    }
    let l = s.getNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIME);
    let b = s.getNumber(RoomObjectVariableEnum.FURNITURE_EXPIRY_TIMESTAMP);
    r.expiration = l < 0 ? l : Math.max(0, l - (Date.now() - b) / 1e3);
    let _ = this._container.roomEngine.getRoomObjectImage(t, e.id, e.category, new Vector3d(180, 0, 0), 64, null);
    if (_?.data == null || _.data.width > 140 || _.data.height > 200) {
      _ = this._container.roomEngine.getRoomObjectImage(t, e.id, e.category, new Vector3d(180, 0, 0), 1, null);
    }
    r.image = _?.data ?? null;
    r.isWallItem = e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM;
    r.isRoomOwner = this._container.roomSession?.isRoomOwner ?? false;
    r.roomControllerLevel = this._container.roomSession?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER;
    r.isAnyRoomController = this._container.sessionDataManager?.isAnyRoomController ?? false;
    r.ownerId = s.getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID);
    r.ownerName = s.getString(RoomObjectVariableEnum.FURNITURE_OWNER_NAME);
    r.usagePolicy = s.getNumber(RoomObjectVariableEnum.FURNITURE_USAGE_POLICY);
    let u = Math.trunc(s.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_GUILD_ID));
    // patch 066-furni-group-id
    if (Number.isFinite(u) && u !== 0) {
      // end patch 066-furni-group-id
      r.groupId = u;
      this._container.connection?.send(new GetHabboGroupDetailsMessageComposer(u, false));
    }
    if (this._container.isOwnerOfFurniture(a)) {
      r.isOwner = true;
    }
    this._container.events.dispatchEvent?.(r);
    if (r.extraParam != null && r.extraParam.length > 0) {
      let p = -1;
      let m = "";
      let v = "";
      let w = "";
      if (r.extraParam === RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_JUKEBOX) {
        let I = this._musicController?.getRoomItemPlaylist() ?? null;
        if (I != null) {
          p = I.nowPlayingSongId;
          w = RoomWidgetSongUpdateEvent.SONG_PLAYING_CHANGED;
        }
      } else if (r.extraParam.indexOf(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_SONGDISK) === 0) {
        let I = r.extraParam.slice(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_SONGDISK.length);
        p = Number.parseInt(I, 10);
        w = RoomWidgetSongUpdateEvent.SONG_DATA_RECEIVED;
      }
      if (p !== -1) {
        let I = this._musicController?.getSongInfo(p) ?? null;
        if (I != null) {
          m = I.name;
          v = I.creator;
        }
        this._container.events.dispatchEvent?.(new RoomWidgetSongUpdateEvent(w, p, m, v));
      }
    }
  }
  onFigureUpdate = __name((e) => {
    if (this._container == null || e.userId < 0) return;
    let t = this._container.roomSession?.userDataManager.getUserDataByIndex(e.userId) ?? null;
    if (t == null) return;
    let r = t.webID;
    let a = r === (this._container.sessionDataManager?.userId ?? -1);
    this._widget?.updateUserData(r, e.figure, e.achievementScore, e.customInfo, a, e.badgesRank);
  }, "onFigureUpdate");
  onPetInfo = __name((e) => {
    let t = e.petInfo;
    let r = this._container?.roomSession?.userDataManager.getPetUserData(t.petId) ?? null;
    if (this._container?.events == null || r == null) return;
    let a = r.figure;
    let s = this.getPetType(a);
    let o = this.getPetRace(a);
    let d = null;
    if (s === PetTypeEnum.MONSTERPLANT) {
      d = t.level >= t.adultLevel ? "std" : `grw${t.level}`;
    }
    let c = a + (d != null ? `/posture=${d}` : "");
    let f = this._cachedPetImages.get(c) ?? null;
    if (f == null) {
      f = this.getPetImage(a, d);
      this._cachedPetImages.set(c, f);
    }
    let l = t.ownerId === (this._container.sessionDataManager?.userId ?? -1);
    let b = new RoomWidgetPetInfoUpdateEvent(
      s,
      o,
      r.name,
      t.petId,
      f,
      l,
      t.ownerId,
      t.ownerName,
      r.roomObjectId,
      t.breedId,
    );
    b.level = t.level;
    b.levelMax = t.levelMax;
    b.experience = t.experience;
    b.experienceMax = t.experienceMax;
    b.energy = t.energy;
    b.energyMax = t.energyMax;
    b.nutrition = t.nutrition;
    b.nutritionMax = t.nutritionMax;
    b.petRespect = t.respect;
    b.petRespectLeft = this._container.sessionDataManager?.petRespectLeft ?? 0;
    b.age = t.age;
    b.hasFreeSaddle = t.hasFreeSaddle;
    b.isRiding = t.isRiding;
    b.canBreed = t.canBreed;
    b.canHarvest = t.canHarvest;
    b.canRevive = t.canRevive;
    b.rarityLevel = t.rarityLevel;
    b.skillTresholds = t.skillTresholds;
    b.canRemovePet = false;
    b.accessRights = t.accessRights;
    b.maxWellBeingSeconds = t.maxWellBeingSeconds;
    b.remainingWellBeingSeconds = t.remainingWellBeingSeconds;
    b.remainingGrowingSeconds = t.remainingGrowingSeconds;
    b.hasBreedingPermission = t.hasBreedingPermission;
    let _ = this._container.roomSession;
    if (
      l ||
      (_?.isRoomOwner ?? false) ||
      (this._container.sessionDataManager?.isAnyRoomController ?? false) ||
      (_?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER) >= RoomControllerLevelEnum.ROOM_CONTROLLER
    ) {
      b.canRemovePet = true;
    }
    this._container.events.dispatchEvent?.(b);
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
    let t = new BreedPetsResultInfo();
    t.stuffId = e.resultData.stuffId;
    t.classId = e.resultData.classId;
    t.productCode = e.resultData.productCode;
    t.userId = e.resultData.userId;
    t.userName = e.resultData.userName;
    t.rarityLevel = e.resultData.rarityLevel;
    t.hasMutation = e.resultData.hasMutation;
    let r = new BreedPetsResultInfo();
    r.stuffId = e.otherResultData.stuffId;
    r.classId = e.otherResultData.classId;
    r.productCode = e.otherResultData.productCode;
    r.userId = e.otherResultData.userId;
    r.userName = e.otherResultData.userName;
    r.rarityLevel = e.otherResultData.rarityLevel;
    r.hasMutation = e.otherResultData.hasMutation;
    this._container.events.dispatchEvent?.(new RoomWidgetPetBreedingResultEvent(t, r));
  }, "onPetBreedingResult");
  onPetBreedingEvent = __name((e) => {
    if (this._container?.events == null) return;
    let t = new RoomWidgetPetBreedingEvent();
    t.state = e.state;
    t.ownPetId = e.ownPetId;
    t.otherPetId = e.otherPetId;
    this._container.events.dispatchEvent?.(t);
  }, "onPetBreedingEvent");
  onConfirmPetBreedingEvent = __name((e) => {
    if (this._container?.events == null) return;
    let t = new ConfirmPetBreedingPetData();
    t.webId = e.pet1.webId;
    t.name = e.pet1.name;
    t.level = e.pet1.level;
    t.figure = e.pet1.figure;
    t.owner = e.pet1.owner;
    let r = new ConfirmPetBreedingPetData();
    r.webId = e.pet2.webId;
    r.name = e.pet2.name;
    r.level = e.pet2.level;
    r.figure = e.pet2.figure;
    r.owner = e.pet2.owner;
    let a = [];
    for (let s of e.rarityCategories) {
      let o = new BreedingRarityCategoryData();
      o.chance = s.chance;
      o.breeds = s.breeds.slice();
      a.push(o);
    }
    this._container.events.dispatchEvent?.(new RoomWidgetConfirmPetBreedingEvent(e.nestId, t, r, a, e.resultPetTypeId));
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
    let r = new PetFigureData(e);
    return (
      (
        this._container?.roomEngine?.getPetImage(
          r.typeId,
          r.paletteId,
          r.color,
          new Vector3d(90, 0, 0),
          64,
          null,
          true,
          0,
          r.customParts,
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
      let s = this._musicController.getSongInfo(t);
      if (s != null) {
        r = s.name;
        a = s.creator;
      }
    }
    this._container.events.dispatchEvent?.(
      new RoomWidgetSongUpdateEvent(RoomWidgetSongUpdateEvent.SONG_PLAYING_CHANGED, t, r, a),
    );
  }, "onNowPlayingChanged");
  onSongInfoReceivedEvent = __name((e) => {
    if (this._musicController == null || this._container?.events == null) return;
    let t = this._musicController.getSongInfo(e.id);
    if (t != null) {
      this._container.events.dispatchEvent?.(
        new RoomWidgetSongUpdateEvent(RoomWidgetSongUpdateEvent.SONG_DATA_RECEIVED, e.id, t.name, t.creator),
      );
    }
  }, "onSongInfoReceivedEvent");
  onRelationshipStatusEvent = __name((e) => {
    let t = this._widget;
    if (t != null && (t.mainWindow?.visible ?? false) && e.relationshipStatusMap != null) {
      t.setRelationshipStatus(e.userId, e.relationshipStatusMap);
    }
  }, "onRelationshipStatusEvent");
  getContainerRoomEngine() {
    return this._container?.roomEngine;
  }
};
