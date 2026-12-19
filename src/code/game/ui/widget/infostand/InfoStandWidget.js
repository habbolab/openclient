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
  constructor(e, t, r = null, a = null, s = null) {
    super(e, t, r, a);
    this._config = s;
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
    let o = this._handler;
    if (o != null) {
      o.widget = this;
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
      let a = this.assets?.getAssetByName(e) ?? null;
      t = this.windowManager?.buildFromXML(a?.content);
    } catch (r) {}
    return t;
  }
  favouriteGroupUpdated(e, t, r, a) {
    if (
      !(this.userData.userRoomId !== e || !this.mainContainer.findChildByName(InfoStandWidget.USER_VIEW)?.visible) &&
      (this._userView?.clearGroupBadge(), t !== -1)
    ) {
      let o = this.handlerContainer?.sessionDataManager?.getGroupBadgeId(t) ?? "";
      this.userData.groupId = t;
      this.userData.groupBadgeId = o;
      this.userData.groupName = a;
      this._userView?.setGroupBadge(o);
    }
  }
  setRelationshipStatus(e, t) {
    if (this._userData.userId === e) {
      this._userView?.setRelationshipStatuses(t);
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
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED, this.onRoomObjectSelected);
      e.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.onClose);
      e.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.onRoomObjectRemoved);
      e.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onRoomObjectRemoved);
      e.addEventListener?.(RoomWidgetRoomObjectPlaceEvent.OBJECT_PLACED, this.onRoomObjectPlaced);
      e.addEventListener?.(RoomWidgetUserInfoUpdateEvent.OWN_USER, this.onUserInfo);
      e.addEventListener?.(RoomWidgetUserInfoUpdateEvent.PEER, this.onUserInfo);
      e.addEventListener?.(RoomWidgetUserInfoUpdateEvent.BOT, this.onBotInfo);
      e.addEventListener?.(RoomWidgetFurniInfoUpdateEvent.FURNI, this.onFurniInfo);
      e.addEventListener?.(RoomWidgetRentableBotInfoUpdateEvent.RENTABLE_BOT, this.onRentableBotInfo);
      e.addEventListener?.(RoomWidgetPetInfoUpdateEvent.PET_INFO, this.onPetInfo);
      e.addEventListener?.(RoomWidgetPetCommandsUpdateEvent.PET_COMMANDS, this.onPetCommands);
      e.addEventListener?.(RoomWidgetPetCommandsUpdateEvent.OPEN_PET_TRAINING, this.onOpenPetTraining);
      e.addEventListener?.(RoomWidgetPetCommandsUpdateEvent.CLOSE_PET_TRAINING, this.onClosePetTraining);
      e.addEventListener?.(RoomWidgetSongUpdateEvent.SONG_PLAYING_CHANGED, this.onSongUpdate);
      e.addEventListener?.(RoomWidgetSongUpdateEvent.SONG_DATA_RECEIVED, this.onSongUpdate);
      e.addEventListener?.(RoomWidgetPetFigureUpdateEvent.PET_FIGURE_UPDATE, this.onPetFigureUpdate);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      e.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED, this.onRoomObjectSelected);
      e.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.onClose);
      e.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.onRoomObjectRemoved);
      e.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onRoomObjectRemoved);
      e.removeEventListener?.(RoomWidgetRoomObjectPlaceEvent.OBJECT_PLACED, this.onRoomObjectPlaced);
      e.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.OWN_USER, this.onUserInfo);
      e.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.PEER, this.onUserInfo);
      e.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.BOT, this.onBotInfo);
      e.removeEventListener?.(RoomWidgetFurniInfoUpdateEvent.FURNI, this.onFurniInfo);
      e.removeEventListener?.(RoomWidgetRentableBotInfoUpdateEvent.RENTABLE_BOT, this.onRentableBotInfo);
      e.removeEventListener?.(RoomWidgetPetInfoUpdateEvent.PET_INFO, this.onPetInfo);
      e.removeEventListener?.(RoomWidgetPetCommandsUpdateEvent.PET_COMMANDS, this.onPetCommands);
      e.removeEventListener?.(RoomWidgetPetCommandsUpdateEvent.OPEN_PET_TRAINING, this.onOpenPetTraining);
      e.removeEventListener?.(RoomWidgetPetCommandsUpdateEvent.CLOSE_PET_TRAINING, this.onClosePetTraining);
      e.removeEventListener?.(RoomWidgetSongUpdateEvent.SONG_PLAYING_CHANGED, this.onSongUpdate);
      e.removeEventListener?.(RoomWidgetSongUpdateEvent.SONG_DATA_RECEIVED, this.onSongUpdate);
      e.removeEventListener?.(RoomWidgetPetFigureUpdateEvent.PET_FIGURE_UPDATE, this.onPetFigureUpdate);
      super.unregisterUpdateEvents(e);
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
    let a = this.getBadgeCodesFromSelectedBadges(r);
    this.userData.badges = a;
    this.userData.selectedBadges = r;
    if (this.userData.isBot()) {
      this._botView?.updateBadges(this.userData.badges);
    } else {
      this._userView?.updateBadges(this.userData.badges, this.userData.selectedBadges, true);
    }
  }
  refreshBadge(e) {
    let t = this.userData.getBadgeSlot(e);
    if (t >= 0) {
      let r = this.userData.getSelectedBadge(t);
      if (this.userData.isBot()) {
        this._botView?.setBadge(t, e);
      } else {
        this._userView?.setBadge(t, e, r);
      }
      return;
    }
    if (e === this.userData.groupBadgeId) {
      this._userView?.setGroupBadge(e);
    }
  }
  requestItemToMover() {
    let e = this.handlerContainer?.roomEngine ?? null;
    if (e == null) return;
    let t = null;
    this._placementExtraParam = this.furniData.extraParam;
    let r = this.handlerContainer.roomSession;
    if (this.furniData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE && r != null) {
      let a = e.getRoomObject(r.roomId, this.furniData.id, this.furniData.category);
      if (a != null) {
        let s = a.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR);
        if (!isNaN(s)) {
          let o = s >>> 0;
          let d = String((o >> 16) & 255);
          let c = String((o >> 8) & 255);
          let f = String(o & 255);
          this._placementExtraParam = [d, c, f].join(",");
          let l = a.getModel().getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
          let b = l != null ? l.clone() : new HabboMap();
          b.add("r", d);
          b.add("g", c);
          b.add("b", f);
          t = new MapStuffData(b);
        }
      }
    }
    e.initializeRoomObjectInsert(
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
    let t = this.handlerContainer;
    let r = t?.roomSession?.roomId;
    let a = t?.connection;
    if (t == null || a == null || r == null || this.openRecolor?.isOpen) return;
    let s = t.roomEngine?.getRoomObject(r, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) ?? null;
    if (TeleportRelinkView.getRelinkableName(t, s) == null) return;
    let o = new TeleportRelinkView(this, t, a, r, e);
    this.openRecolor = o.open() ? o : null;
  }
  openPetRename() {
    let e = this.petData;
    let t = this.handlerContainer?.connection;
    if (t == null || this._petRenameView?.isOpen || !e.isOwnPet || (e.type === PetTypeEnum.MONSTERPLANT && e.canRevive))
      return;
    let r = e.id;
    let a = new PetRenameView(this, t, r, e.name, () => {
      if (this._petView?.window?.visible && this.petData.id === r) {
        this.messageListener?.processWidgetMessage(
          new RoomWidgetUserActionMessage(RoomWidgetUserActionMessage.REQUEST_PET_UPDATE, r),
        );
      }
    });
    this._petRenameView = a.open() ? a : null;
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
    let e = this.mainContainer;
    for (let t = 0; t < e.numChildren; t++) {
      let r = e.getChildAt(t);
      if (r?.visible) {
        e.width = r.width;
        e.height = r.height;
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
    let r = this.userData.badges;
    let a = this.userData.selectedBadges;
    let s = this.shouldPreserveDisplayedBadges(t, r, a, e.badges, e.selectedBadges);
    let o = this.shouldPlayGlowForUserInfo(t, r, a, e.badges, e.selectedBadges);
    this.userData.setData(e);
    if (s) {
      this.userData.badges = r;
      this.userData.selectedBadges = a;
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
      let a = t.indexOf(46);
      if (a !== -1) {
        t.splice(a, 1);
      }
      let s = r.indexOf(46);
      if (s !== -1) {
        r.splice(s, 1);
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
    let t = new RoomWidgetRoomObjectMessage(RoomWidgetRoomObjectMessage.GET_OBJECT_INFO, e.id, e.category);
    this.messageListener?.processWidgetMessage(t);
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
    let e = this._mainContainer;
    if (e != null)
      for (let t = 0; t < e.numChildren; t++) {
        let r = e.getChildAt(t);
        if (r != null) {
          r.visible = false;
        }
      }
  }
  selectView(e) {
    this.hideChildren();
    let t = this.mainContainer.getChildByName(e);
    if (t != null) {
      t.visible = true;
      this.mainContainer.visible = true;
      this.mainContainer.width = t.width;
      this.mainContainer.height = t.height;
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
    for (let s = 0; s < r.length; s++) if (r[s] !== a[s]) return false;
    return true;
  }
  areSelectedBadgesEqual(e, t) {
    let r = e ?? [];
    let a = t ?? [];
    if (r.length !== a.length) return false;
    for (let s = 0; s < 5; s++)
      if (!this.areSelectedBadgeEntriesEqual(this.getSelectedBadgeBySlot(r, s), this.getSelectedBadgeBySlot(a, s)))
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
