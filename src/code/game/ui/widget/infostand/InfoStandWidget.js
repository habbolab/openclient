var InfoStandWidget = class InfoStandWidget extends RoomWidgetBase {
  static {
    __name(this, "InfoStandWidget");
  }
  _recolorController = null;
  _placementExtraParam = null;
  _petRenameView = null;
  openRecolor = null;
  showRecolor(furniId, category) {
    this._recolorController ??= new FurnitureRecolorController(this);
    this._recolorController.open(furniId, category);
  }
  static PLACEMENT_PAGE_ID = -1;
  static USER_VIEW = "infostand_user_view";
  static FURNI_VIEW = "infostand_furni_view";
  static PET_VIEW = "infostand_pet_view";
  static BOT_VIEW = "infostand_bot_view";
  static RENTABLE_BOT_VIEW = "infostand_rentable_bot_view";
  static JUKEBOX_VIEW = "infostand_jukebox_view";
  static CRACKABLE_FURNI_VIEW = "infostand_crackable_furni_view";
  static SONGDISK_VIEW = "infostand_songdisk_view";
  static UPDATE_INTERVAL_MS = 3e3;
  _furniView;
  _userView;
  _petView;
  _botView;
  _rentableBotView;
  _jukeboxView;
  _crackableFurniView;
  _songDiskView;
  _userData;
  _furniData;
  _petData;
  _rentableBotData;
  _mainContainer = null;
  _periodicUpdateTimer;
  _config;
  constructor(widgetHandler, windowManager, assets = null, localizations = null, config = null) {
    super(widgetHandler, windowManager, assets, localizations);
    this._config = config;
    this._furniView = new InfoStandFurniView(this, InfoStandWidget.FURNI_VIEW);
    this._userView = new InfoStandUserView(this, InfoStandWidget.USER_VIEW);
    this._petView = new InfoStandPetView(this, InfoStandWidget.PET_VIEW);
    this._botView = new InfoStandBotView(this, InfoStandWidget.BOT_VIEW);
    this._rentableBotView = new InfoStandRentableBotView(this, InfoStandWidget.RENTABLE_BOT_VIEW);
    this._jukeboxView = new InfoStandJukeboxView(this, InfoStandWidget.JUKEBOX_VIEW);
    this._crackableFurniView = new InfoStandCrackableFurniView(this, InfoStandWidget.CRACKABLE_FURNI_VIEW);
    this._songDiskView = new InfoStandSongDiskView(this, InfoStandWidget.SONGDISK_VIEW);
    this._userData = new InfoStandUserData();
    this._furniData = new InfoStandFurniData();
    this._petData = new InfoStandPetData();
    this._rentableBotData = new InfoStandRentableBotData();
    this._periodicUpdateTimer = new Timer(InfoStandWidget.UPDATE_INTERVAL_MS);
    this._periodicUpdateTimer.addEventListener(TimerEvent.TIMER, this.onUpdateTimer);
    this.mainContainer.visible = false;
    let handler = this._handler;
    if (handler != null) {
      handler.widget = this;
    }
  }
  get mainWindow() {
    return this.mainContainer;
  }
  get mainContainer() {
    if (this._mainContainer == null) {
      this._mainContainer = this.windowManager?.createWindow(
        "infostand_main_container",
        "",
        HabboWindowType.CONTAINER,
        HabboWindowStyle.NULL,
        HabboWindowParam.NULL,
        new FlashRectangle(0, 0, 50, 100),
      );
      if (this._mainContainer == null) throw new Error("Failed to construct infostand main container!");
      this._mainContainer.tags.push("room_widget_infostand");
      this._mainContainer.background = true;
      this._mainContainer.color = 0;
    }
    return this._mainContainer;
  }
  get config() {
    return this._config;
  }
  get handlerContainer() {
    return this._handler?.container ?? null;
  }
  get canConfigureSelectedFurniture() {
    return this._handler?.canConfigureSelectedFurniture ?? false;
  }
  get isActivityDisplayEnabled() {
    return this._handler?.isActivityDisplayEnabled ?? false;
  }
  get userData() {
    return this._userData;
  }
  get furniData() {
    return this._furniData;
  }
  get furniView() {
    return this._furniView;
  }
  get petData() {
    return this._petData;
  }
  get rentableBotData() {
    return this._rentableBotData;
  }
  getXmlWindow(assetName) {
    let xmlWindow = null;
    try {
      let asset = this.assets?.getAssetByName(assetName) ?? null;
      xmlWindow = this.windowManager?.buildFromXML(asset?.content);
    } catch (error) {}
    return xmlWindow;
  }
  favouriteGroupUpdated(userRoomId, groupId, status, groupName) {
    if (
      !(
        this.userData.userRoomId !== userRoomId ||
        !this.mainContainer.findChildByName(InfoStandWidget.USER_VIEW)?.visible
      ) &&
      (this._userView?.clearGroupBadge(), groupId !== -1)
    ) {
      let groupBadgeId = this.handlerContainer?.sessionDataManager?.getGroupBadgeId(groupId) ?? "";
      this.userData.groupId = groupId;
      this.userData.groupBadgeId = groupBadgeId;
      this.userData.groupName = groupName;
      this._userView?.setGroupBadge(groupBadgeId);
    }
  }
  setRelationshipStatus(userId, map) {
    if (this._userData.userId === userId) {
      this._userView?.setRelationshipStatuses(map);
    }
  }
  dispose() {
    this.openRecolor?.dispose();
    this.openRecolor = null;
    this._petRenameView?.dispose();
    this._petRenameView = null;
    this._recolorController?.dispose();
    this._recolorController = null;
    this._periodicUpdateTimer?.stop();
    this._periodicUpdateTimer = null;
    this._userView?.dispose();
    this._userView = null;
    this._furniView?.dispose();
    this._furniView = null;
    this._botView?.dispose();
    this._botView = null;
    this._rentableBotView?.dispose();
    this._rentableBotView = null;
    this._petView?.dispose();
    this._petView = null;
    this._jukeboxView?.dispose();
    this._jukeboxView = null;
    this._crackableFurniView?.dispose();
    this._crackableFurniView = null;
    this._songDiskView?.dispose();
    this._songDiskView = null;
    this._mainContainer = null;
    this._config = null;
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED, this.onRoomObjectSelected);
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.onClose);
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.onRoomObjectRemoved);
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onRoomObjectRemoved);
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectPlaceEvent.OBJECT_PLACED, this.onRoomObjectPlaced);
      eventDispatcher.addEventListener?.(RoomWidgetUserInfoUpdateEvent.OWN_USER, this.onUserInfo);
      eventDispatcher.addEventListener?.(RoomWidgetUserInfoUpdateEvent.PEER, this.onUserInfo);
      eventDispatcher.addEventListener?.(RoomWidgetUserInfoUpdateEvent.BOT, this.onBotInfo);
      eventDispatcher.addEventListener?.(RoomWidgetFurniInfoUpdateEvent.FURNI, this.onFurniInfo);
      eventDispatcher.addEventListener?.(RoomWidgetRentableBotInfoUpdateEvent.RENTABLE_BOT, this.onRentableBotInfo);
      eventDispatcher.addEventListener?.(RoomWidgetPetInfoUpdateEvent.PET_INFO, this.onPetInfo);
      eventDispatcher.addEventListener?.(RoomWidgetPetCommandsUpdateEvent.PET_COMMANDS, this.onPetCommands);
      eventDispatcher.addEventListener?.(RoomWidgetPetCommandsUpdateEvent.OPEN_PET_TRAINING, this.onOpenPetTraining);
      eventDispatcher.addEventListener?.(RoomWidgetPetCommandsUpdateEvent.CLOSE_PET_TRAINING, this.onClosePetTraining);
      eventDispatcher.addEventListener?.(RoomWidgetSongUpdateEvent.SONG_PLAYING_CHANGED, this.onSongUpdate);
      eventDispatcher.addEventListener?.(RoomWidgetSongUpdateEvent.SONG_DATA_RECEIVED, this.onSongUpdate);
      eventDispatcher.addEventListener?.(RoomWidgetPetFigureUpdateEvent.PET_FIGURE_UPDATE, this.onPetFigureUpdate);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED, this.onRoomObjectSelected);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.onClose);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.onRoomObjectRemoved);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onRoomObjectRemoved);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectPlaceEvent.OBJECT_PLACED, this.onRoomObjectPlaced);
      eventDispatcher.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.OWN_USER, this.onUserInfo);
      eventDispatcher.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.PEER, this.onUserInfo);
      eventDispatcher.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.BOT, this.onBotInfo);
      eventDispatcher.removeEventListener?.(RoomWidgetFurniInfoUpdateEvent.FURNI, this.onFurniInfo);
      eventDispatcher.removeEventListener?.(RoomWidgetRentableBotInfoUpdateEvent.RENTABLE_BOT, this.onRentableBotInfo);
      eventDispatcher.removeEventListener?.(RoomWidgetPetInfoUpdateEvent.PET_INFO, this.onPetInfo);
      eventDispatcher.removeEventListener?.(RoomWidgetPetCommandsUpdateEvent.PET_COMMANDS, this.onPetCommands);
      eventDispatcher.removeEventListener?.(RoomWidgetPetCommandsUpdateEvent.OPEN_PET_TRAINING, this.onOpenPetTraining);
      eventDispatcher.removeEventListener?.(
        RoomWidgetPetCommandsUpdateEvent.CLOSE_PET_TRAINING,
        this.onClosePetTraining,
      );
      eventDispatcher.removeEventListener?.(RoomWidgetSongUpdateEvent.SONG_PLAYING_CHANGED, this.onSongUpdate);
      eventDispatcher.removeEventListener?.(RoomWidgetSongUpdateEvent.SONG_DATA_RECEIVED, this.onSongUpdate);
      eventDispatcher.removeEventListener?.(RoomWidgetPetFigureUpdateEvent.PET_FIGURE_UPDATE, this.onPetFigureUpdate);
      super.unregisterUpdateEvents(eventDispatcher);
    }
  }
  updateUserData(userId, figure, achievementScore, motto, editable, badgesRank = -1) {
    if (userId === this.userData.userId) {
      this.userData.badgesRank = badgesRank;
      if (this.userData.isBot()) {
        this._botView?.setFigure(figure);
      } else {
        this._userView?.setFigure(figure);
        this._userView?.setMotto(motto, editable);
        this._userView?.updateWornCollectibles(this.userData.userRoomId);
        if (this.isActivityDisplayEnabled && this._userView) {
          this._userView.achievementScore = achievementScore;
        }
        if (this._userView) {
          this._userView.badgesRank = badgesRank;
        }
      }
    }
  }
  refreshBadges(userId, newSelectedBadges = null) {
    if (userId !== this.userData.userId) return;
    let selectedBadges = newSelectedBadges ?? [];
    if (this.areSelectedBadgesEqual(this.userData.selectedBadges, selectedBadges)) return;
    let badgeCodesFromSelectedBadges = this.getBadgeCodesFromSelectedBadges(selectedBadges);
    this.userData.badges = badgeCodesFromSelectedBadges;
    this.userData.selectedBadges = selectedBadges;
    if (this.userData.isBot()) {
      this._botView?.updateBadges(this.userData.badges);
    } else {
      this._userView?.updateBadges(this.userData.badges, this.userData.selectedBadges, true);
    }
  }
  refreshBadge(badgeCode) {
    let badgeSlot = this.userData.getBadgeSlot(badgeCode);
    if (badgeSlot >= 0) {
      let selectedBadge = this.userData.getSelectedBadge(badgeSlot);
      if (this.userData.isBot()) {
        this._botView?.setBadge(badgeSlot, badgeCode);
      } else {
        this._userView?.setBadge(badgeSlot, badgeCode, selectedBadge);
      }
      return;
    }
    if (badgeCode === this.userData.groupBadgeId) {
      this._userView?.setGroupBadge(badgeCode);
    }
  }
  requestItemToMover() {
    let roomEngine = this.handlerContainer?.roomEngine ?? null;
    if (roomEngine == null) return;
    let stuffData = null;
    this._placementExtraParam = this.furniData.extraParam;
    let roomSession = this.handlerContainer.roomSession;
    if (this.furniData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE && roomSession != null) {
      let roomObject = roomEngine.getRoomObject(roomSession.roomId, this.furniData.id, this.furniData.category);
      if (roomObject != null) {
        let number = roomObject.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR);
        if (!isNaN(number)) {
          let color = number >>> 0;
          let red = String((color >> 16) & 255);
          let green = String((color >> 8) & 255);
          let blue = String(color & 255);
          this._placementExtraParam = [red, green, blue].join(",");
          let stringToStringMap = roomObject.getModel().getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
          let stuffMap = stringToStringMap != null ? stringToStringMap.clone() : new HabboMap();
          stuffMap.add("r", red);
          stuffMap.add("g", green);
          stuffMap.add("b", blue);
          stuffData = new MapStuffData(stuffMap);
        }
      }
    }
    roomEngine.initializeRoomObjectInsert(
      RoomObjectPlacementSource.INFO_STAND,
      -this.furniData.bcOfferId,
      this.furniData.category,
      this.furniData.classId,
      this._placementExtraParam,
      stuffData,
      -1,
      -1,
      null,
      true,
    );
  }
  setObjectData(objectData) {
    this._handler?.setObjectData?.(objectData);
  }
  openTeleportRelink(furniId) {
    let handlerContainer = this.handlerContainer;
    let roomId = handlerContainer?.roomSession?.roomId;
    let connection = handlerContainer?.connection;
    if (handlerContainer == null || connection == null || roomId == null || this.openRecolor?.isOpen) return;
    let roomObject =
      handlerContainer.roomEngine?.getRoomObject(roomId, furniId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) ??
      null;
    if (TeleportRelinkView.getRelinkableName(handlerContainer, roomObject) == null) return;
    let teleportRelinkView = new TeleportRelinkView(this, handlerContainer, connection, roomId, furniId);
    this.openRecolor = teleportRelinkView.open() ? teleportRelinkView : null;
  }
  openPetRename() {
    let petData = this.petData;
    let connection = this.handlerContainer?.connection;
    if (
      connection == null ||
      this._petRenameView?.isOpen ||
      !petData.isOwnPet ||
      (petData.type === PetTypeEnum.MONSTERPLANT && petData.canRevive)
    )
      return;
    let petId = petData.id;
    let petRenameView = new PetRenameView(this, connection, petId, petData.name, () => {
      if (this._petView?.window?.visible && this.petData.id === petId) {
        this.messageListener?.processWidgetMessage(
          new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.REQUEST_PET_UPDATE, petId),
        );
      }
    });
    this._petRenameView = petRenameView.open() ? petRenameView : null;
  }
  close() {
    this._petRenameView?.dispose();
    this._petRenameView = null;
    this.hideChildren();
    this._periodicUpdateTimer?.stop();
  }
  isFurniViewVisible() {
    return this._mainContainer?.getChildByName(InfoStandWidget.FURNI_VIEW)?.visible ?? false;
  }
  refreshContainer() {
    let mainContainer = this.mainContainer;
    for (let i = 0; i < mainContainer.numChildren; i++) {
      let child = mainContainer.getChildAt(i);
      if (child?.visible) {
        mainContainer.width = child.width;
        mainContainer.height = child.height;
      }
    }
  }
  release() {
    this.close();
    super.release();
  }
  onUpdateTimer = __name((event) => {
    if (this._petView != null) {
      this.messageListener?.processWidgetMessage(
        new RoomWidgetUserActionMessage(
          RoomWidgetUserActionMessage.REQUEST_PET_UPDATE,
          this._petView.getCurrentPetId(),
        ),
      );
    }
  }, "onUpdateTimer");
  onUserInfo = __name((event) => {
    let isCurrentUser = (this._userView?.window?.visible ?? false) && this._userData.userId === event.webID;
    let badges = this.userData.badges;
    let selectedBadges = this.userData.selectedBadges;
    let preserveBadges = this.shouldPreserveDisplayedBadges(
      isCurrentUser,
      badges,
      selectedBadges,
      event.badges,
      event.selectedBadges,
    );
    let playGlowEffect = this.shouldPlayGlowForUserInfo(
      isCurrentUser,
      badges,
      selectedBadges,
      event.badges,
      event.selectedBadges,
    );
    this.userData.setData(event);
    if (preserveBadges) {
      this.userData.badges = badges;
      this.userData.selectedBadges = selectedBadges;
    }
    !this.handlerContainer?.sessionDataManager?.isBlocked(event.webID) &&
      (this._userView?.update(event, playGlowEffect, preserveBadges),
      this.selectView(InfoStandWidget.USER_VIEW),
      this._periodicUpdateTimer?.stop());
  }, "onUserInfo");
  onBotInfo = __name((event) => {
    this.userData.setData(event);
    this._botView?.update(event);
    this.selectView(InfoStandWidget.BOT_VIEW);
    this._periodicUpdateTimer?.stop();
  }, "onBotInfo");
  onRentableBotInfo = __name((event) => {
    this.rentableBotData.setData(event);
    this._rentableBotView?.update(event);
    this.selectView(InfoStandWidget.RENTABLE_BOT_VIEW);
    this._periodicUpdateTimer?.stop();
  }, "onRentableBotInfo");
  onFurniInfo = __name((event) => {
    this.furniData.setData(event);
    if (event.extraParam === RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_JUKEBOX) {
      this._jukeboxView?.update(event);
      this.selectView(InfoStandWidget.JUKEBOX_VIEW);
    } else {
      if (event.extraParam?.indexOf(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_SONGDISK) !== -1) {
        this._songDiskView?.update(event);
        this.selectView(InfoStandWidget.SONGDISK_VIEW);
      } else {
        if (event.extraParam?.indexOf(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_CRACKABLE_FURNI) !== -1) {
          this._crackableFurniView?.update(event);
          this.selectView(InfoStandWidget.CRACKABLE_FURNI_VIEW);
        } else {
          this._furniView?.update(event);
          this.selectView(InfoStandWidget.FURNI_VIEW);
        }
      }
    }
    this._periodicUpdateTimer?.stop();
  }, "onFurniInfo");
  onPetInfo = __name((event) => {
    this.petData.setData(event);
    this.userData.petRespectLeft = event.petRespectLeft;
    this._petView?.update(this.petData);
    this.selectView(InfoStandWidget.PET_VIEW);
    this._periodicUpdateTimer?.start();
  }, "onPetInfo");
  onPetFigureUpdate = __name((event) => {
    this._petView?.updateImage(event.petId, event.image);
  }, "onPetFigureUpdate");
  onPetCommands = __name((event) => {
    let allCommands = event.allCommands.slice();
    let enabledCommands = event.enabledCommands.slice();
    if (
      (this.petData.type === PetTypeEnum.DOG && !(this._config?.getBoolean("nest.breeding.dog.enabled") ?? false)) ||
      (this.petData.type === PetTypeEnum.CAT && !(this._config?.getBoolean("nest.breeding.cat.enabled") ?? false)) ||
      (this.petData.type === PetTypeEnum.PIG && !(this._config?.getBoolean("nest.breeding.pig.enabled") ?? false))
    ) {
      let index = allCommands.indexOf(46);
      if (index !== -1) {
        allCommands.splice(index, 1);
      }
      let enabledIndex = enabledCommands.indexOf(46);
      if (enabledIndex !== -1) {
        enabledCommands.splice(enabledIndex, 1);
      }
    }
    this._petView?.updateEnabledTrainingCommands(event.id, new CommandConfiguration(allCommands, enabledCommands));
  }, "onPetCommands");
  onOpenPetTraining = __name((event) => {
    this._petView?.openTrainView();
  }, "onOpenPetTraining");
  onClosePetTraining = __name((event) => {
    this._petView?.closeTrainView();
  }, "onClosePetTraining");
  onRoomObjectPlaced = __name((event) => {
    if (!(event.placementSource !== RoomObjectPlacementSource.INFO_STAND || !event.placedInRoom)) {
      switch (event.category) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          if (!event.placedOnFloor) return;
          this.handlerContainer?.connection?.send(
            new BuildersClubPlaceRoomItemMessageComposer(
              InfoStandWidget.PLACEMENT_PAGE_ID,
              this.furniData.bcOfferId,
              this._placementExtraParam,
              event.x,
              event.y,
              event.direction,
            ),
          );
          break;
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          if (!event.placedOnWall) return;
          this.handlerContainer?.connection?.send(
            new BuildersClubPlaceWallItemMessageComposer(
              InfoStandWidget.PLACEMENT_PAGE_ID,
              this.furniData.bcOfferId,
              this._placementExtraParam,
              event.wallLocation,
            ),
          );
          break;
        default:
          return;
      }
      this.requestItemToMover();
    }
  }, "onRoomObjectPlaced");
  onRoomObjectSelected = __name((event) => {
    let roomWidgetRoomObjectMessage = new RoomWidgetRoomObjectMessage(
      RoomWidgetRoomObjectMessage.GET_OBJECT_INFO,
      event.id,
      event.category,
    );
    this.messageListener?.processWidgetMessage(roomWidgetRoomObjectMessage);
  }, "onRoomObjectSelected");
  onRoomObjectRemoved = __name((event) => {
    if (event.type === RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED) {
      this._recolorController?.onFurnitureRemoved(event.id, event.category);
    }
    let shouldClose = false;
    switch (event.type) {
      case RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED:
        shouldClose = event.id === this._furniData.id;
        break;
      case RoomWidgetRoomObjectUpdateEvent.USER_REMOVED:
        if (this._userView?.window?.visible) {
          shouldClose = event.id === this._userData.userRoomId;
          break;
        }
        if (this._petView?.window?.visible) {
          shouldClose = event.id === this._petData.roomIndex;
          break;
        }
        if (this._botView?.window?.visible) {
          shouldClose = event.id === this._userData.userRoomId;
          break;
        }
        if (this._rentableBotView?.window?.visible) {
          shouldClose = event.id === this._rentableBotData.userRoomId;
        }
        break;
    }
    if (shouldClose) {
      this.close();
    }
  }, "onRoomObjectRemoved");
  onSongUpdate = __name((event) => {
    this._jukeboxView?.updateSongInfo(event);
    this._songDiskView?.updateSongInfo(event);
  }, "onSongUpdate");
  onClose = __name((event) => {
    this.close();
    this._periodicUpdateTimer?.stop();
  }, "onClose");
  hideChildren() {
    this._userView?.closeWornCollectibles();
    this._botView?.disposeBotBadgeDetails();
    let mainContainer = this._mainContainer;
    if (mainContainer != null)
      for (let i = 0; i < mainContainer.numChildren; i++) {
        let child = mainContainer.getChildAt(i);
        if (child != null) {
          child.visible = false;
        }
      }
  }
  selectView(viewName) {
    this.hideChildren();
    let view = this.mainContainer.getChildByName(viewName);
    if (view != null) {
      view.visible = true;
      this.mainContainer.visible = true;
      this.mainContainer.width = view.width;
      this.mainContainer.height = view.height;
    }
  }
  getBadgeCodesFromSelectedBadges(selectedBadges) {
    let badgeCodes = [];
    for (let selectedBadge of selectedBadges ?? [])
      if (!(selectedBadge == null || selectedBadge.slotIndex < 0)) {
        badgeCodes[selectedBadge.slotIndex] = selectedBadge.badgeCode;
      }
    return badgeCodes;
  }
  shouldPreserveDisplayedBadges(isCurrentUser, badges, selectedBadges, newBadges, newSelectedBadges) {
    return isCurrentUser
      ? this.hasSelectedBadges(selectedBadges) && !this.hasSelectedBadges(newSelectedBadges)
        ? true
        : this.areDisplayedBadgesEqual(badges, selectedBadges, newBadges, newSelectedBadges)
      : false;
  }
  shouldPlayGlowForUserInfo(isCurrentUser, badges, selectedBadges, newBadges, newSelectedBadges) {
    return isCurrentUser
      ? this.hasSelectedBadges(selectedBadges) && !this.hasSelectedBadges(newSelectedBadges)
        ? false
        : !this.areDisplayedBadgesEqual(badges, selectedBadges, newBadges, newSelectedBadges)
      : true;
  }
  areDisplayedBadgesEqual(badges, selectedBadges, newBadges, newSelectedBadges) {
    let hasSelected = this.hasSelectedBadges(selectedBadges);
    let newHasSelected = this.hasSelectedBadges(newSelectedBadges);
    return hasSelected || newHasSelected
      ? hasSelected && newHasSelected && this.areSelectedBadgesEqual(selectedBadges, newSelectedBadges)
      : this.areBadgeCodesEqual(badges, newBadges);
  }
  hasSelectedBadges(selectedBadges) {
    return selectedBadges != null && selectedBadges.length > 0;
  }
  areBadgeCodesEqual(badgeCodes, otherBadgeCodes) {
    let codes = badgeCodes ?? [];
    let otherCodes = otherBadgeCodes ?? [];
    if (codes.length !== otherCodes.length) return false;
    for (let i = 0; i < codes.length; i++) if (codes[i] !== otherCodes[i]) return false;
    return true;
  }
  areSelectedBadgesEqual(selectedBadges, otherSelectedBadges) {
    let badges = selectedBadges ?? [];
    let otherBadges = otherSelectedBadges ?? [];
    if (badges.length !== otherBadges.length) return false;
    for (let i = 0; i < 5; i++)
      if (
        !this.areSelectedBadgeEntriesEqual(
          this.getSelectedBadgeBySlot(badges, i),
          this.getSelectedBadgeBySlot(otherBadges, i),
        )
      )
        return false;
    return true;
  }
  areSelectedBadgeEntriesEqual(entry, otherEntry) {
    return entry === otherEntry
      ? true
      : entry == null || otherEntry == null
        ? false
        : entry.slotIndex === otherEntry.slotIndex &&
          entry.badgeCode === otherEntry.badgeCode &&
          entry.ownerCount === otherEntry.ownerCount &&
          entry.badgeRarityId === otherEntry.badgeRarityId;
  }
  getSelectedBadgeBySlot(selectedBadges, slotIndex) {
    for (let selectedBadge of selectedBadges ?? [])
      if (selectedBadge instanceof SelectedBadgeData && selectedBadge.slotIndex === slotIndex) return selectedBadge;
    return null;
  }
};
