var InfoStandWidget = class InfoStandWidget extends RoomWidgetBase {
  static {
    __name(this, "InfoStandWidget");
  }
  _recolorController = null;
  _placementExtraParam = null;
  _petRenameView = null;
  openRecolor = null;
  showRecolor(e, t) {
    this._recolorController ??= new FurnitureRecolorController(this);
    this._recolorController.open(e, t);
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
  constructor(e, t, r = null, a = null, config = null) {
    super(e, t, r, a);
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
  getXmlWindow(e) {
    let t = null;
    try {
      let assetByName = this.assets?.getAssetByName(e) ?? null;
      t = this.windowManager?.buildFromXML(assetByName?.content);
    } catch (error) {}
    return t;
  }
  favouriteGroupUpdated(e, t, r, a) {
    if (
      !(this.userData.userRoomId !== e || !this.mainContainer.findChildByName(InfoStandWidget.USER_VIEW)?.visible) &&
      (this._userView?.clearGroupBadge(), t !== -1)
    ) {
      let groupBadgeId = this.handlerContainer?.sessionDataManager?.getGroupBadgeId(t) ?? "";
      this.userData.groupId = t;
      this.userData.groupBadgeId = groupBadgeId;
      this.userData.groupName = a;
      this._userView?.setGroupBadge(groupBadgeId);
    }
  }
  setRelationshipStatus(e, map) {
    if (this._userData.userId === e) {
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
  updateUserData(e, t, r, a, s, o = -1) {
    if (e === this.userData.userId) {
      this.userData.badgesRank = o;
      if (this.userData.isBot()) {
        this._botView?.setFigure(t);
      } else {
        this._userView?.setFigure(t);
        this._userView?.setMotto(a, s);
        this._userView?.updateWornCollectibles(this.userData.userRoomId);
        if (this.isActivityDisplayEnabled && this._userView) {
          this._userView.achievementScore = r;
        }
        if (this._userView) {
          this._userView.badgesRank = o;
        }
      }
    }
  }
  refreshBadges(e, t = null) {
    if (e !== this.userData.userId) return;
    let r = t ?? [];
    if (this.areSelectedBadgesEqual(this.userData.selectedBadges, r)) return;
    let badgeCodesFromSelectedBadges = this.getBadgeCodesFromSelectedBadges(r);
    this.userData.badges = badgeCodesFromSelectedBadges;
    this.userData.selectedBadges = r;
    if (this.userData.isBot()) {
      this._botView?.updateBadges(this.userData.badges);
    } else {
      this._userView?.updateBadges(this.userData.badges, this.userData.selectedBadges, true);
    }
  }
  refreshBadge(e) {
    let badgeSlot = this.userData.getBadgeSlot(e);
    if (badgeSlot >= 0) {
      let selectedBadge = this.userData.getSelectedBadge(badgeSlot);
      if (this.userData.isBot()) {
        this._botView?.setBadge(badgeSlot, e);
      } else {
        this._userView?.setBadge(badgeSlot, e, selectedBadge);
      }
      return;
    }
    if (e === this.userData.groupBadgeId) {
      this._userView?.setGroupBadge(e);
    }
  }
  requestItemToMover() {
    let roomEngine = this.handlerContainer?.roomEngine ?? null;
    if (roomEngine == null) return;
    let t = null;
    this._placementExtraParam = this.furniData.extraParam;
    let roomSession = this.handlerContainer.roomSession;
    if (this.furniData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE && roomSession != null) {
      let roomObject = roomEngine.getRoomObject(roomSession.roomId, this.furniData.id, this.furniData.category);
      if (roomObject != null) {
        let number = roomObject.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR);
        if (!isNaN(number)) {
          let o = number >>> 0;
          let d = String((o >> 16) & 255);
          let c = String((o >> 8) & 255);
          let f = String(o & 255);
          this._placementExtraParam = [d, c, f].join(",");
          let stringToStringMap = roomObject.getModel().getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
          let b = stringToStringMap != null ? stringToStringMap.clone() : new HabboMap();
          b.add("r", d);
          b.add("g", c);
          b.add("b", f);
          t = new MapStuffData(b);
        }
      }
    }
    roomEngine.initializeRoomObjectInsert(
      RoomObjectPlacementSource.INFO_STAND,
      -this.furniData.bcOfferId,
      this.furniData.category,
      this.furniData.classId,
      this._placementExtraParam,
      t,
      -1,
      -1,
      null,
      true,
    );
  }
  setObjectData(e) {
    this._handler?.setObjectData?.(e);
  }
  openTeleportRelink(e) {
    let handlerContainer = this.handlerContainer;
    let roomId = handlerContainer?.roomSession?.roomId;
    let connection = handlerContainer?.connection;
    if (handlerContainer == null || connection == null || roomId == null || this.openRecolor?.isOpen) return;
    let roomObject =
      handlerContainer.roomEngine?.getRoomObject(roomId, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) ?? null;
    if (TeleportRelinkView.getRelinkableName(handlerContainer, roomObject) == null) return;
    let teleportRelinkView = new TeleportRelinkView(this, handlerContainer, connection, roomId, e);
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
    let r = petData.id;
    let petRenameView = new PetRenameView(this, connection, r, petData.name, () => {
      if (this._petView?.window?.visible && this.petData.id === r) {
        this.messageListener?.processWidgetMessage(
          new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.REQUEST_PET_UPDATE, r),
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
      let r = mainContainer.getChildAt(i);
      if (r?.visible) {
        mainContainer.width = r.width;
        mainContainer.height = r.height;
      }
    }
  }
  release() {
    this.close();
    super.release();
  }
  onUpdateTimer = __name((e) => {
    if (this._petView != null) {
      this.messageListener?.processWidgetMessage(
        new RoomWidgetUserActionMessage(
          RoomWidgetUserActionMessage.REQUEST_PET_UPDATE,
          this._petView.getCurrentPetId(),
        ),
      );
    }
  }, "onUpdateTimer");
  onUserInfo = __name((e) => {
    let t = (this._userView?.window?.visible ?? false) && this._userData.userId === e.webID;
    let badges = this.userData.badges;
    let selectedBadges = this.userData.selectedBadges;
    let s = this.shouldPreserveDisplayedBadges(t, badges, selectedBadges, e.badges, e.selectedBadges);
    let o = this.shouldPlayGlowForUserInfo(t, badges, selectedBadges, e.badges, e.selectedBadges);
    this.userData.setData(e);
    if (s) {
      this.userData.badges = badges;
      this.userData.selectedBadges = selectedBadges;
    }
    !this.handlerContainer?.sessionDataManager?.isBlocked(e.webID) &&
      (this._userView?.update(e, o, s), this.selectView(InfoStandWidget.USER_VIEW), this._periodicUpdateTimer?.stop());
  }, "onUserInfo");
  onBotInfo = __name((e) => {
    this.userData.setData(e);
    this._botView?.update(e);
    this.selectView(InfoStandWidget.BOT_VIEW);
    this._periodicUpdateTimer?.stop();
  }, "onBotInfo");
  onRentableBotInfo = __name((e) => {
    this.rentableBotData.setData(e);
    this._rentableBotView?.update(e);
    this.selectView(InfoStandWidget.RENTABLE_BOT_VIEW);
    this._periodicUpdateTimer?.stop();
  }, "onRentableBotInfo");
  onFurniInfo = __name((e) => {
    this.furniData.setData(e);
    if (e.extraParam === RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_JUKEBOX) {
      this._jukeboxView?.update(e);
      this.selectView(InfoStandWidget.JUKEBOX_VIEW);
    } else {
      if (e.extraParam?.indexOf(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_SONGDISK) !== -1) {
        this._songDiskView?.update(e);
        this.selectView(InfoStandWidget.SONGDISK_VIEW);
      } else {
        if (e.extraParam?.indexOf(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_CRACKABLE_FURNI) !== -1) {
          this._crackableFurniView?.update(e);
          this.selectView(InfoStandWidget.CRACKABLE_FURNI_VIEW);
        } else {
          this._furniView?.update(e);
          this.selectView(InfoStandWidget.FURNI_VIEW);
        }
      }
    }
    this._periodicUpdateTimer?.stop();
  }, "onFurniInfo");
  onPetInfo = __name((e) => {
    this.petData.setData(e);
    this.userData.petRespectLeft = e.petRespectLeft;
    this._petView?.update(this.petData);
    this.selectView(InfoStandWidget.PET_VIEW);
    this._periodicUpdateTimer?.start();
  }, "onPetInfo");
  onPetFigureUpdate = __name((e) => {
    this._petView?.updateImage(e.petId, e.image);
  }, "onPetFigureUpdate");
  onPetCommands = __name((e) => {
    let t = e.allCommands.slice();
    let r = e.enabledCommands.slice();
    if (
      (this.petData.type === PetTypeEnum.DOG && !(this._config?.getBoolean("nest.breeding.dog.enabled") ?? false)) ||
      (this.petData.type === PetTypeEnum.CAT && !(this._config?.getBoolean("nest.breeding.cat.enabled") ?? false)) ||
      (this.petData.type === PetTypeEnum.PIG && !(this._config?.getBoolean("nest.breeding.pig.enabled") ?? false))
    ) {
      let index = t.indexOf(46);
      if (index !== -1) {
        t.splice(index, 1);
      }
      let index2 = r.indexOf(46);
      if (index2 !== -1) {
        r.splice(index2, 1);
      }
    }
    this._petView?.updateEnabledTrainingCommands(e.id, new CommandConfiguration(t, r));
  }, "onPetCommands");
  onOpenPetTraining = __name((e) => {
    this._petView?.openTrainView();
  }, "onOpenPetTraining");
  onClosePetTraining = __name((e) => {
    this._petView?.closeTrainView();
  }, "onClosePetTraining");
  onRoomObjectPlaced = __name((e) => {
    if (!(e.placementSource !== RoomObjectPlacementSource.INFO_STAND || !e.placedInRoom)) {
      switch (e.category) {
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
          if (!e.placedOnFloor) return;
          this.handlerContainer?.connection?.send(
            new BuildersClubPlaceRoomItemMessageComposer(
              InfoStandWidget.PLACEMENT_PAGE_ID,
              this.furniData.bcOfferId,
              this._placementExtraParam,
              e.x,
              e.y,
              e.direction,
            ),
          );
          break;
        case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
          if (!e.placedOnWall) return;
          this.handlerContainer?.connection?.send(
            new BuildersClubPlaceWallItemMessageComposer(
              InfoStandWidget.PLACEMENT_PAGE_ID,
              this.furniData.bcOfferId,
              this._placementExtraParam,
              e.wallLocation,
            ),
          );
          break;
        default:
          return;
      }
      this.requestItemToMover();
    }
  }, "onRoomObjectPlaced");
  onRoomObjectSelected = __name((e) => {
    let roomWidgetRoomObjectMessage = new RoomWidgetRoomObjectMessage(
      RoomWidgetRoomObjectMessage.GET_OBJECT_INFO,
      e.id,
      e.category,
    );
    this.messageListener?.processWidgetMessage(roomWidgetRoomObjectMessage);
  }, "onRoomObjectSelected");
  onRoomObjectRemoved = __name((e) => {
    if (e.type === RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED) {
      this._recolorController?.onFurnitureRemoved(e.id, e.category);
    }
    let t = false;
    switch (e.type) {
      case RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED:
        t = e.id === this._furniData.id;
        break;
      case RoomWidgetRoomObjectUpdateEvent.USER_REMOVED:
        if (this._userView?.window?.visible) {
          t = e.id === this._userData.userRoomId;
          break;
        }
        if (this._petView?.window?.visible) {
          t = e.id === this._petData.roomIndex;
          break;
        }
        if (this._botView?.window?.visible) {
          t = e.id === this._userData.userRoomId;
          break;
        }
        if (this._rentableBotView?.window?.visible) {
          t = e.id === this._rentableBotData.userRoomId;
        }
        break;
    }
    if (t) {
      this.close();
    }
  }, "onRoomObjectRemoved");
  onSongUpdate = __name((e) => {
    this._jukeboxView?.updateSongInfo(e);
    this._songDiskView?.updateSongInfo(e);
  }, "onSongUpdate");
  onClose = __name((e) => {
    this.close();
    this._periodicUpdateTimer?.stop();
  }, "onClose");
  hideChildren() {
    this._userView?.closeWornCollectibles();
    this._botView?._re3c3095a67286b();
    let mainContainer = this._mainContainer;
    if (mainContainer != null)
      for (let i = 0; i < mainContainer.numChildren; i++) {
        let r = mainContainer.getChildAt(i);
        if (r != null) {
          r.visible = false;
        }
      }
  }
  selectView(e) {
    this.hideChildren();
    let childByName = this.mainContainer.getChildByName(e);
    if (childByName != null) {
      childByName.visible = true;
      this.mainContainer.visible = true;
      this.mainContainer.width = childByName.width;
      this.mainContainer.height = childByName.height;
    }
  }
  getBadgeCodesFromSelectedBadges(e) {
    let t = [];
    for (let r of e ?? [])
      if (!(r == null || r.slotIndex < 0)) {
        t[r.slotIndex] = r.badgeCode;
      }
    return t;
  }
  shouldPreserveDisplayedBadges(e, t, r, a, s) {
    return e
      ? this.hasSelectedBadges(r) && !this.hasSelectedBadges(s)
        ? true
        : this.areDisplayedBadgesEqual(t, r, a, s)
      : false;
  }
  shouldPlayGlowForUserInfo(e, t, r, a, s) {
    return e
      ? this.hasSelectedBadges(r) && !this.hasSelectedBadges(s)
        ? false
        : !this.areDisplayedBadgesEqual(t, r, a, s)
      : true;
  }
  areDisplayedBadgesEqual(e, t, r, a) {
    let s = this.hasSelectedBadges(t);
    let o = this.hasSelectedBadges(a);
    return s || o ? s && o && this.areSelectedBadgesEqual(t, a) : this.areBadgeCodesEqual(e, r);
  }
  hasSelectedBadges(e) {
    return e != null && e.length > 0;
  }
  areBadgeCodesEqual(e, t) {
    let r = e ?? [];
    let a = t ?? [];
    if (r.length !== a.length) return false;
    for (let i = 0; i < r.length; i++) if (r[i] !== a[i]) return false;
    return true;
  }
  areSelectedBadgesEqual(e, t) {
    let r = e ?? [];
    let a = t ?? [];
    if (r.length !== a.length) return false;
    for (let i = 0; i < 5; i++)
      if (!this.areSelectedBadgeEntriesEqual(this.getSelectedBadgeBySlot(r, i), this.getSelectedBadgeBySlot(a, i)))
        return false;
    return true;
  }
  areSelectedBadgeEntriesEqual(e, t) {
    return e === t
      ? true
      : e == null || t == null
        ? false
        : e.slotIndex === t.slotIndex &&
          e.badgeCode === t.badgeCode &&
          e.ownerCount === t.ownerCount &&
          e.badgeRarityId === t.badgeRarityId;
  }
  getSelectedBadgeBySlot(e, t) {
    for (let r of e ?? []) if (r instanceof SelectedBadgeData && r.slotIndex === t) return r;
    return null;
  }
};
