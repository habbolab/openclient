var AvatarInfoWidget = class AvatarInfoWidget extends RoomWidgetBase {
  constructor(
    roomWidgetHandler,
    windowManagerComponent,
    assetLibraryCollection,
    configuration,
    localizationManager,
    component,
    catalog,
    roomEvents,
  ) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._configuration = configuration;
    this._component = component;
    this._catalog = catalog;
    this._roomEvents = roomEvents;
    this.handler?.roomEngine?.events?.addEventListener?.(RoomEngineObjectEvent.ADDED, this.onRoomObjectAdded);
    this.handler?.roomEngine?.events?.addEventListener?.(RoomEngineObjectEvent.REMOVED, this.onRoomObjectRemoved);
    this.handler?.container?.inventory?.events?.addEventListener?.(
      HabboInventoryEffectsEvent.EFFECTS_CHANGED,
      this.onEffectsChanged,
    );
    this._roomEvents?.events?.addEventListener?.(
      WiredUserClickHandledEvent.WIRED_USER_CLICK_HANDLED,
      this.onUserClickHandledEvent,
    );
    if (this.handler != null) {
      this.handler.widget = this;
    }
  }
  static {
    __name(this, "AvatarInfoWidget");
  }
  static EFFECT_TYPE_RIDE = 77;
  static EFFECT_TYPE_SHALLOW_WATER = 30;
  static EFFECT_TYPE_DEEP_WATER = 29;
  static EFFECT_TYPE_SWIMMING = 185;
  static USE_MINIMIZED_OWN_AVATAR_MENU = "use_minimized_own_avatar_menu";
  static AVATAR_HIGHLIGHT_DURATION_MSEC = 5e3;
  static HINT_WINDOW_AVATAR = "avatar";
  _view = null;
  _decorateModeView = null;
  _isInitialized = false;
  _isAvatarDancing = false;
  _isDancing = true;
  _hideViewsOnRemove = true;
  _ownAvatarHighlighted = false;
  _rollOverObjectId = -1;
  _avatarHighlightTimer = null;
  _avatarInfoData = new AvatarInfoData();
  _petInfoData = new PetInfoData();
  _rentableBotInfoData = null;
  _botSkillConfigurationViews = new HabboMap();
  _cachedContextInfoButtonView = null;
  _cachedOwnAvatarMenu = null;
  _cachedAvatarMenu = null;
  _cachedRentableBotMenu = null;
  _cachedOwnPetMenu = null;
  _cachedPetMenu = null;
  _cachedNewUserHelpView = null;
  _avatarNameBubbles = new HabboMap();
  _useProductBubbles = new HabboMap();
  _breedPetBubbles = new HabboMap();
  _useProductConfirmationView = null;
  _breedMonsterPlantsConfirmationView = null;
  _confirmPetBreedingView = null;
  _breedPetsResultView = null;
  _nestBreedingSuccessView = null;
  _breedingConfirmationAlert = null;
  _waitingBreedRequestRoomObjectId = -1;
  _waitingBreedTargetRoomObjectId = -1;
  _buttonsSetupRoomIndex = -1;
  _r43c33017e0df21 = null;
  _ra92b77b915b24d = null;
  _r37bcc5e93a3469 = null;
  _buttonsSetup = null;
  get mainWindow() {
    return this._view?.window ?? null;
  }
  get component() {
    return this._component;
  }
  get configuration() {
    return this._configuration;
  }
  get localization() {
    return this.localizations;
  }
  get handler() {
    return this._widgetHandler;
  }
  get catalog() {
    return this._catalog;
  }
  get friendList() {
    return this.handler?.friendList ?? null;
  }
  get isAvatarDancing() {
    return this._isAvatarDancing;
  }
  set isAvatarDancing(isAvatarDancing) {
    this._isAvatarDancing = isAvatarDancing;
  }
  set isDancing(isDancing) {
    this._isDancing = isDancing;
  }
  get hasClub() {
    return this.handler?.container?.sessionDataManager?.hasClub ?? false;
  }
  get hasVip() {
    return this.handler?.container?.sessionDataManager?.hasVip ?? false;
  }
  get hasEffectOn() {
    return (this.handler?.container?.inventory?.getActivatedAvatarEffects?.() ?? []).some((r) => r?.isInUse === true);
  }
  get hasFreeSaddle() {
    return this._petInfoData.hasFreeSaddle;
  }
  get isRiding() {
    return this._petInfoData.isRiding;
  }
  get isCurrentUserRiding() {
    return (
      (this.findCurrentUserRoomObject()?.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_EFFECT) ?? 0) ===
      AvatarInfoWidget.EFFECT_TYPE_RIDE
    );
  }
  get ownAvatarPosture() {
    return (
      this.findCurrentUserRoomObject()?.getModel()?.getString(RoomObjectVariableEnum.AVATAR_POSTURE) ??
      AvatarAction.POSTURE_STAND
    );
  }
  get isSwimming() {
    let number = this.findCurrentUserRoomObject()?.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_EFFECT) ?? 0;
    return (
      this.ownAvatarPosture === AvatarAction.POSTURE_SWIM ||
      number === AvatarInfoWidget.EFFECT_TYPE_SHALLOW_WATER ||
      number === AvatarInfoWidget.EFFECT_TYPE_DEEP_WATER ||
      number === AvatarInfoWidget.EFFECT_TYPE_SWIMMING
    );
  }
  get canStandUp() {
    return (
      (this.findCurrentUserRoomObject()?.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_CAN_STAND_UP) ?? 0) !== 0
    );
  }
  get useMinimizedOwnAvatarMenu() {
    return this.handler?.container?.config?.getBoolean(AvatarInfoWidget.USE_MINIMIZED_OWN_AVATAR_MENU) ?? false;
  }
  set useMinimizedOwnAvatarMenu(t) {
    this.handler?.container?.config?.setProperty?.(AvatarInfoWidget.USE_MINIMIZED_OWN_AVATAR_MENU, t ? "1" : "0");
  }
  get isUserDecorating() {
    return this.handler?.roomSession?.isUserDecorating ?? false;
  }
  set isUserDecorating(t) {
    let roomSession = this.handler?.roomSession;
    if (roomSession != null) {
      roomSession.isUserDecorating = t;
      if (t) {
        let userId = this.handler?.container?.sessionDataManager?.userId ?? 0;
        let userName = this.handler?.container?.sessionDataManager?.userName ?? "";
        let ownUserRoomId = roomSession.ownUserRoomId;
        if (this._decorateModeView == null) {
          this._decorateModeView = new DecorateModeView(this, userId, userName, ownUserRoomId);
        }
        this._decorateModeView.show();
        this.updateContextViewLocation(this._decorateModeView, 0);
      } else this._decorateModeView?.hide(false);
      this.checkUpdateNeed();
    }
  }
  dispose() {
    if (!this.disposed) {
      this.removeAvatarHighlightTimer();
      this._r37bcc5e93a3469?.dispose();
      this._r37bcc5e93a3469 = null;
      this._r43c33017e0df21 = this._ra92b77b915b24d = this._buttonsSetup = null;
      this._buttonsSetupRoomIndex = -1;
      this._roomEvents?.events?.removeEventListener?.(
        WiredUserClickHandledEvent.WIRED_USER_CLICK_HANDLED,
        this.onUserClickHandledEvent,
      );
      this._roomEvents = null;
      this.handler?.roomEngine?.events?.removeEventListener?.(RoomEngineObjectEvent.ADDED, this.onRoomObjectAdded);
      this.handler?.roomEngine?.events?.removeEventListener?.(RoomEngineObjectEvent.REMOVED, this.onRoomObjectRemoved);
      this.handler?.container?.inventory?.events?.removeEventListener?.(
        HabboInventoryEffectsEvent.EFFECTS_CHANGED,
        this.onEffectsChanged,
      );
      this._component?.removeUpdateReceiver(this);
      for (let t of this._avatarNameBubbles.getValues()) t.dispose();
      for (let t of this._useProductBubbles.getValues()) t.dispose();
      for (let t of this._breedPetBubbles.getValues()) t.dispose();
      this._avatarNameBubbles.dispose();
      this._useProductBubbles.dispose();
      this._breedPetBubbles.dispose();
      this._view?.dispose();
      this._decorateModeView?.dispose();
      this._cachedContextInfoButtonView?.dispose();
      this._cachedOwnAvatarMenu?.dispose();
      this._cachedAvatarMenu?.dispose();
      this._cachedRentableBotMenu?.dispose();
      this._cachedOwnPetMenu?.dispose();
      this._cachedPetMenu?.dispose();
      this._cachedNewUserHelpView?.dispose();
      this._useProductConfirmationView?.dispose();
      this._breedMonsterPlantsConfirmationView?.dispose();
      this._confirmPetBreedingView?.dispose();
      this._breedPetsResultView?.dispose();
      this._nestBreedingSuccessView?.dispose();
      this._breedingConfirmationAlert?.dispose();
      for (let t of this._botSkillConfigurationViews.getValues()) t.dispose();
      this._botSkillConfigurationViews.dispose();
      this._component = null;
      this._catalog = null;
      this._roomEvents = null;
      this._configuration = null;
      super.dispose();
    }
  }
  registerUpdateEvents(eventDispatcher) {
    super.registerUpdateEvents(eventDispatcher);
    eventDispatcher?.addEventListener?.(RoomWidgetRentableBotForceOpenContextMenuEvent.OPEN, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetRentableBotSkillListUpdateEvent.SKILL_LIST, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetRentableBotInfoUpdateEvent.RENTABLE_BOT, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetAvatarInfoEvent.AVATAR_INFO, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetUserInfoUpdateEvent.OWN_USER, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetUserInfoUpdateEvent.PEER, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetUserInfoUpdateEvent.BOT, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetPetInfoUpdateEvent.PET_INFO, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetFurniInfoUpdateEvent.FURNI, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetUserDataUpdateEvent.USER_DATA_UPDATED, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetRoomObjectNameEvent.OBJECT_NAME, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OVER, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OUT, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetPetStatusUpdateEvent.PET_STATUS_UPDATE, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetPetLevelUpdateEvent.PET_LEVEL_UPDATE, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetPetBreedingEvent.PET_BREEDING, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetPetBreedingResultEvent.PET_BREEDING_RESULT, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(RoomWidgetInventoryUpdatedMessage.INVENTORY_UPDATED, this.updateEventHandler);
    eventDispatcher?.addEventListener?.(
      RoomWidgetConfirmPetBreedingEvent.CONFIRM_PET_BREEDING,
      this.updateEventHandler,
    );
    eventDispatcher?.addEventListener?.(
      RoomWidgetConfirmPetBreedingResultEvent.CONFIRM_PET_BREEDING_RESULT,
      this.updateEventHandler,
    );
  }
  unregisterUpdateEvents(eventDispatcher) {
    eventDispatcher?.removeEventListener?.(
      RoomWidgetRentableBotForceOpenContextMenuEvent.OPEN,
      this.updateEventHandler,
    );
    eventDispatcher?.removeEventListener?.(
      RoomWidgetRentableBotSkillListUpdateEvent.SKILL_LIST,
      this.updateEventHandler,
    );
    eventDispatcher?.removeEventListener?.(RoomWidgetRentableBotInfoUpdateEvent.RENTABLE_BOT, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetAvatarInfoEvent.AVATAR_INFO, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.OWN_USER, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.PEER, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.BOT, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetPetInfoUpdateEvent.PET_INFO, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetFurniInfoUpdateEvent.FURNI, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetUserDataUpdateEvent.USER_DATA_UPDATED, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetRoomObjectNameEvent.OBJECT_NAME, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OVER, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OUT, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetPetStatusUpdateEvent.PET_STATUS_UPDATE, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetPetLevelUpdateEvent.PET_LEVEL_UPDATE, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(RoomWidgetPetBreedingEvent.PET_BREEDING, this.updateEventHandler);
    eventDispatcher?.removeEventListener?.(
      RoomWidgetPetBreedingResultEvent.PET_BREEDING_RESULT,
      this.updateEventHandler,
    );
    eventDispatcher?.removeEventListener?.(
      RoomWidgetInventoryUpdatedMessage.INVENTORY_UPDATED,
      this.updateEventHandler,
    );
    eventDispatcher?.removeEventListener?.(
      RoomWidgetConfirmPetBreedingEvent.CONFIRM_PET_BREEDING,
      this.updateEventHandler,
    );
    eventDispatcher?.removeEventListener?.(
      RoomWidgetConfirmPetBreedingResultEvent.CONFIRM_PET_BREEDING_RESULT,
      this.updateEventHandler,
    );
  }
  updateEventHandler = __name((t) => {
    switch (t.type) {
      case RoomWidgetAvatarInfoEvent.AVATAR_INFO: {
        let r = t;
        this._ownAvatarHighlighted =
          !this._isInitialized &&
          this.handler?.container?.roomSession != null &&
          r.roomIndex === this.handler.container.roomSession.ownUserRoomId;
        if (r.allowNameChange) {
          this.useMinimizedOwnAvatarMenu = true;
          this.selectOwnAvatar();
        } else {
          this.updateUserView(r.userId, r.userName, r.userType, r.roomIndex, r.allowNameChange, null);
        }
        this._isInitialized = true;
        break;
      }
      case RoomWidgetUserInfoUpdateEvent.OWN_USER:
      case RoomWidgetUserInfoUpdateEvent.PEER: {
        let r = t;
        this._avatarInfoData.populate(r);
        this.updateUserView(
          r.webID,
          r.name,
          r.userType,
          r.userRoomId,
          this._avatarInfoData.allowNameChange,
          r.isSpectatorMode ? null : this._avatarInfoData,
        );
        break;
      }
      case RoomWidgetUserInfoUpdateEvent.BOT: {
        let r = t;
        if (
          this._roomEvents?.enabledAchievements() &&
          this.handler?.roomEngine?.getSelectedAvatarId() === r.userRoomId
        ) {
          if (this._view instanceof WiredAvatarMenuView && this._view.roomIndex === r.userRoomId) break;
          this.removeView(this._view, false);
          this._buttonsSetupRoomIndex = r.userRoomId;
          this._cachedContextInfoButtonView ??= new AvatarContextInfoButtonView(this);
          this._buttonsSetup = () => {
            this._view = this._cachedContextInfoButtonView;
            AvatarContextInfoButtonView.setup(this._view, r.webID, r.name, r.userRoomId, r.userType);
          };
          this.maybeSetupMenuView(r.userRoomId);
          break;
        }
        this.updateUserView(r.webID, r.name, r.userType, r.userRoomId, false, null);
        break;
      }
      case RoomWidgetRentableBotInfoUpdateEvent.RENTABLE_BOT: {
        let r = t;
        if (this._rentableBotInfoData == null) {
          this._rentableBotInfoData = new RentableBotInfoData();
        }
        this._rentableBotInfoData.populate(r);
        let activeRoomId = this.handler?.roomEngine?.activeRoomId ?? 0;
        let session = this.handler?.container?.roomSessionManager?.getSession(activeRoomId) ?? null;
        let rentableBotUserData = session?.userDataManager.getRentableBotUserData(r.webID) ?? null;
        if (session == null || rentableBotUserData == null) return;
        if (rentableBotUserData.botSkillData != null) {
          this._rentableBotInfoData.cloneAndSetSkillsWithCommands(rentableBotUserData.botSkillData);
        }
        this.updateRentableBotView(r.webID, r.name, r.userRoomId, this._rentableBotInfoData);
        break;
      }
      case RoomWidgetRentableBotSkillListUpdateEvent.SKILL_LIST: {
        let r = t;
        if (this._rentableBotInfoData != null && this._rentableBotInfoData.id === r.botId) {
          this._rentableBotInfoData.cloneAndSetSkillsWithCommands(r.botSkillsWithCommands);
          this.updateRentableBotView(
            this._rentableBotInfoData.id,
            this._rentableBotInfoData.name,
            this._rentableBotInfoData.roomIndex,
            this._rentableBotInfoData,
            true,
          );
        }
        break;
      }
      case RoomWidgetRentableBotForceOpenContextMenuEvent.OPEN: {
        let r = t;
        if (this._rentableBotInfoData != null && this._rentableBotInfoData.id === r.botId)
          this.updateRentableBotView(
            this._rentableBotInfoData.id,
            this._rentableBotInfoData.name,
            this._rentableBotInfoData.roomIndex,
            this._rentableBotInfoData,
            false,
            true,
          );
        else {
          let activeRoomId = this.handler?.roomEngine?.activeRoomId ?? 0;
          let roomEngine = this.handler?.container?.roomEngine ?? null;
          let userDataByType =
            (
              this.handler?.container?.roomSessionManager?.getSession(activeRoomId) ?? null
            )?.userDataManager.getUserDataByType(r.botId, RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT) ?? null;
          if (roomEngine != null && userDataByType != null) {
            this.messageListener?.processWidgetMessage(
              new RoomWidgetRoomObjectMessage(
                RoomWidgetRoomObjectMessage.GET_OBJECT_INFO,
                userDataByType.roomObjectId,
                RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
              ),
            );
            roomEngine.selectAvatar(activeRoomId, userDataByType.roomObjectId);
          }
        }
        break;
      }
      case RoomWidgetPetInfoUpdateEvent.PET_INFO: {
        if (!this._isDancing) break;
        let r = t;
        this._petInfoData.populate(r);
        this.updatePetView(r.id, r.name, r.roomIndex, this._petInfoData);
        break;
      }
      case RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED:
        if (t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          this._isDancing = true;
        }
        this.removeBreedPetViews();
        break;
      case RoomWidgetPetStatusUpdateEvent.PET_STATUS_UPDATE: {
        let r = t;
        if (this._view instanceof OwnPetMenuView && this._petInfoData.id === r.petId) {
          this.removeView(this._view, true);
        }
        this.removeBreedPetViewsWithId(r.petId);
        break;
      }
      case RoomWidgetPetLevelUpdateEvent.PET_LEVEL_UPDATE: {
        let r = t;
        if (this._view instanceof OwnPetMenuView && this._petInfoData.id === r.petId) {
          this.removeView(this._view, true);
        }
        this.removeBreedPetViewsWithId(r.petId);
        break;
      }
      case RoomWidgetRoomObjectNameEvent.OBJECT_NAME: {
        let r = t;
        if (r.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          this.updateUserView(r.userId, r.userName, r.userType, r.roomIndex, false, null);
        }
        break;
      }
      case RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED:
        if (t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
          this._breedPetsResultView?.roomObjectAdded(t.id);
        }
        break;
      case RoomWidgetFurniInfoUpdateEvent.FURNI:
        if (this._view != null) {
          this.removeView(this._view, false);
        }
        this.removeUseProductViews();
        this.removeBreedPetViews();
        break;
      case RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OVER:
        if (this._ownAvatarHighlighted) {
          this._rollOverObjectId = t.id;
          break;
        }
        if (!(
          this._view instanceof AvatarMenuView ||
          this._view instanceof OwnAvatarMenuView ||
          this._view instanceof PetMenuView ||
          this._view instanceof OwnPetMenuView ||
          this._view instanceof NewUserHelpView ||
          this._view instanceof RentableBotMenuView ||
          this._view instanceof WiredAvatarMenuView
        )) {
          let r = t;
          if (this._view != null && !this._view.allowNameChange && r.id !== this._view.roomIndex) {
            this.removeView(this._view, false);
          }
          this._rollOverObjectId = r.id;
          this.messageListener?.processWidgetMessage(
            new RoomWidgetRoomObjectMessage(RoomWidgetRoomObjectMessage.GET_OBJECT_NAME, r.id, r.category),
          );
        }
        break;
      case RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OUT:
        if (this._ownAvatarHighlighted) {
          if (t.id === this._rollOverObjectId) {
            this._rollOverObjectId = -1;
          }
          break;
        }
        if (!(
          this._view instanceof AvatarMenuView ||
          this._view instanceof OwnAvatarMenuView ||
          this._view instanceof PetMenuView ||
          this._view instanceof OwnPetMenuView ||
          this._view instanceof NewUserHelpView ||
          this._view instanceof RentableBotMenuView ||
          this._view instanceof WiredAvatarMenuView
        )) {
          if (t.id === this._rollOverObjectId && this._view != null && !this._view.allowNameChange) {
            this.removeView(this._view, false);
            this._rollOverObjectId = -1;
          }
        }
        break;
      case RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED:
        this._r43c33017e0df21 = this._buttonsSetup = null;
        this._buttonsSetupRoomIndex = -1;
        if (this._view != null && !(this._view instanceof NewUserHelpView)) {
          this.removeView(this._view, false);
        }
        this.removeUseProductViews();
        this.removeBreedPetViews();
        break;
      case RoomWidgetRoomObjectUpdateEvent.USER_REMOVED:
        if (this._view != null && this._view.roomIndex === t.id) {
          this.removeView(this._view, false);
        }
        for (let r of this._avatarNameBubbles.getValues())
          if (r.objectId === t.id) {
            this.removeView(r, false);
            break;
          }
        this.removeBreedPetViewsWithId(t.id);
        break;
      case RoomWidgetUserDataUpdateEvent.USER_DATA_UPDATED:
        if (!this._isInitialized) {
          this.getOwnCharacterInfo();
        }
        break;
      case RoomWidgetPetBreedingEvent.PET_BREEDING: {
        let r = t;
        let petRoomObjectIdByWebId = this.findPetRoomObjectIdByWebId(r.ownPetId);
        let petRoomObjectIdByWebId2 = this.findPetRoomObjectIdByWebId(r.otherPetId);
        switch (r.state) {
          case RoomWidgetPetBreedingEvent.TYPE_START:
            this.showBreedMonsterPlantsConfirmationView(petRoomObjectIdByWebId, petRoomObjectIdByWebId2, false);
            break;
          case RoomWidgetPetBreedingEvent.TYPE_CANCEL:
            this.cancelBreedingPets(petRoomObjectIdByWebId, petRoomObjectIdByWebId2);
            break;
          case RoomWidgetPetBreedingEvent.TYPE_ACCEPT:
            this.onBreedingPetsAccepted(petRoomObjectIdByWebId, petRoomObjectIdByWebId2);
            break;
          case RoomWidgetPetBreedingEvent.TYPE_REQUEST:
            this.showBreedMonsterPlantsConfirmationView(petRoomObjectIdByWebId, petRoomObjectIdByWebId2, true);
            break;
        }
        break;
      }
      case RoomWidgetConfirmPetBreedingEvent.CONFIRM_PET_BREEDING: {
        let r = t;
        this.showConfirmPetBreedingView(r.pet1, r.pet2, r.nestId, r.rarityCategories, r.resultPetTypeId);
        break;
      }
      case RoomWidgetConfirmPetBreedingResultEvent.CONFIRM_PET_BREEDING_RESULT:
        switch (t.result) {
          case RoomWidgetConfirmPetBreedingResultEvent.SUCCESS:
            this.removeConfirmPetBreedingView();
            break;
          case RoomWidgetConfirmPetBreedingResultEvent.INVALID_NAME:
            this.windowManager?.simpleAlert(
              "${breedpets.confirmation.alert.title}",
              "${breedpets.confirmation.alert.name.invalid.head}",
              "${breedpets.confirmation.alert.name.invalid.desc}",
            );
            this._confirmPetBreedingView?.enable();
            break;
          case RoomWidgetConfirmPetBreedingResultEvent.NO_NEST_FOUND:
            this.windowManager?.simpleAlert(
              "${breedpets.confirmation.alert.title}",
              "${breedpets.confirmation.alert.nonest.head}",
              "${breedpets.confirmation.alert.nonest.desc}",
            );
            this.removeConfirmPetBreedingView();
            break;
          case RoomWidgetConfirmPetBreedingResultEvent.PETS_MISSING:
            this.windowManager?.simpleAlert(
              "${breedpets.confirmation.alert.title}",
              "${breedpets.confirmation.alert.petsmissing.head}",
              "${breedpets.confirmation.alert.petsmissing.desc}",
            );
            this.removeConfirmPetBreedingView();
            break;
        }
        break;
      case RoomWidgetInventoryUpdatedMessage.INVENTORY_UPDATED:
        this._breedPetsResultView?.updatePlacingButtons();
        break;
      case RoomWidgetPetBreedingResultEvent.PET_BREEDING_RESULT: {
        let r = t;
        let breedPetsResultData = new BreedPetsResultData();
        breedPetsResultData.populate(r.resultData);
        let breedPetsResultData2 = new BreedPetsResultData();
        breedPetsResultData2.populate(r.resultData2);
        this.showBreedPetsResultView(breedPetsResultData, breedPetsResultData2);
        break;
      }
    }
    this.checkUpdateNeed();
  }, "updateEventHandler");
  close() {
    this.removeView(this._view, false);
  }
  removeView(contextInfoView, r) {
    if (contextInfoView != null) {
      this._ownAvatarHighlighted = false;
      this.removeAvatarHighlightTimer();
      if (contextInfoView instanceof WiredAvatarMenuView) {
        this._ra92b77b915b24d = null;
      }
      if (this._hideViewsOnRemove || contextInfoView instanceof WiredAvatarMenuView) {
        contextInfoView.hide(r);
      } else {
        contextInfoView.dispose();
      }
      if (contextInfoView === this._view) {
        this._view = null;
      }
      if (contextInfoView instanceof UserNameView) {
        this._avatarNameBubbles.remove(contextInfoView.userName);
        contextInfoView.dispose();
      } else {
        if (contextInfoView instanceof UseProductView) {
          this._useProductBubbles.remove(String(contextInfoView.userId));
          contextInfoView.dispose();
        } else {
          if (contextInfoView instanceof BreedPetView) {
            this._breedPetBubbles.remove(String(contextInfoView.userId));
            contextInfoView.dispose();
          }
        }
      }
      this.checkUpdateNeed();
    }
  }
  update(t) {
    this.updateContextViewLocation(this._view, t);
    if (this._decorateModeView?.isVisible()) {
      this.updateContextViewLocation(this._decorateModeView, t);
    }
    for (let r of [...this._avatarNameBubbles.getValues()].reverse())
      if (this._rb96376ed09d9e7(r.objectId)) {
        this.updateContextViewLocation(r, t, r.isGameRoomMode);
      } else {
        this.removeView(r, false);
      }
    for (let r of this._useProductBubbles.getValues()) this.updateContextViewLocation(r, t);
    for (let r of this._breedPetBubbles.getValues()) this.updateContextViewLocation(r, t);
  }
  openTrainingView() {
    this.handler?.container?.events?.dispatchEvent?.(new RoomWidgetUpdateEvent("RWPCUE_OPEN_PET_TRAINING"));
  }
  closeTrainingView() {
    this.handler?.container?.events?.dispatchEvent?.(new RoomWidgetUpdateEvent("RWPCUE_CLOSE_PET_TRAINING"));
  }
  openAvatarEditor() {
    this.handler?.container?.avatarEditor?.openEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR, null, null, true);
    this.handler?.container?.avatarEditor?.loadOwnAvatarInEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR);
  }
  openBotSkillConfigurationView(t, r, a) {
    let s = this._botSkillConfigurationViews.getValue(r);
    if (s == null) {
      switch (r) {
        case BotSkillsEnum.CHATTER_MARKOV:
          s = new BotChatterMarkovConfiguration(this);
          break;
        case BotSkillsEnum.CHANGE_NAME:
          s = new BotChangeNameConfiguration(this);
          break;
        default:
          return;
      }
      this._botSkillConfigurationViews.add(r, s);
    }
    s.open(t, a);
  }
  sendSignRequest(t) {
    this.handler?.container?.roomSession?.sendSignMessage(t);
  }
  isMonsterPlant() {
    return this._petInfoData.petType === PetTypeEnum.MONSTERPLANT;
  }
  selectOwnAvatar() {
    let userId = this.handler?.container?.sessionDataManager?.userId ?? -1;
    let r = userId >= 0 ? (this.handler?.roomSession?.userDataManager.getUserData(userId) ?? null) : null;
    if (r != null) {
      this.handler?.container?.processWidgetMessage(
        new RoomWidgetRoomObjectMessage(
          RoomWidgetRoomObjectMessage.SELECT_OBJECT,
          r.roomObjectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        ),
      );
    }
  }
  getOwnCharacterInfo() {
    this.messageListener?.processWidgetMessage(
      new RoomWidgetRoomObjectMessage(RoomWidgetRoomObjectMessage.GET_OWN_CHARACTER_INFO, 0, 0),
    );
  }
  showUseProductMenuForItems(t) {
    this.removeUseProductViews();
    this.removeUseProductConfirmationView();
    this.removeBreedMonsterPlantsConfirmationView();
    for (let r of t) {
      let userDataByIndex = this.handler?.roomSession?.userDataManager.getUserDataByIndex(r.id) ?? null;
      if (userDataByIndex != null) {
        this.showUseProductMenu(userDataByIndex, r);
      }
    }
  }
  showBreedPetMenuForItems(t) {
    this.removeBreedPetViews();
    this.removeUseProductConfirmationView();
    this.removeBreedMonsterPlantsConfirmationView();
    for (let r of t) {
      let userDataByIndex = this.handler?.roomSession?.userDataManager.getUserDataByIndex(r.id) ?? null;
      if (userDataByIndex != null) {
        this.showBreedPetMenu(userDataByIndex, r);
      }
    }
  }
  removeUseProductViews() {
    for (let t of this._useProductBubbles.getValues()) t.dispose();
    this._useProductBubbles.reset();
    this.checkUpdateNeed();
  }
  removeBreedPetViews() {
    for (let t of this._breedPetBubbles.getValues()) t.dispose();
    this._breedPetBubbles.reset();
    this.checkUpdateNeed();
  }
  _rb96376ed09d9e7(t) {
    let roomObject = this.handler?.roomEngine?.getRoomObject(
      this.handler.roomSession?.roomId ?? 0,
      t,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
    );
    if (roomObject == null) return false;
    let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY) ?? NaN;
    return Number.isNaN(number) || number < 100;
  }
  showUserName(userData, r) {
    if (!this._avatarNameBubbles.hasKey(userData.name) && this._rb96376ed09d9e7(r)) {
      let userNameView = new UserNameView(this);
      UserNameView.setup(
        userNameView,
        userData.webID,
        userData.name,
        -1,
        RoomObjectTypeEnum.OBJECT_TYPE_USER,
        r,
        UserNameView.DEFAULT_BG_COLOR,
        UserNameView.DEFAULT_FADE_DELAY_MS,
        userData.isBlocked,
      );
      this._avatarNameBubbles.add(userData.name, userNameView);
      this.checkUpdateNeed();
    }
  }
  showUseProductConfirmation(t, r, a) {
    if (this._useProductConfirmationView == null) {
      this._useProductConfirmationView = new UseProductConfirmationView(this);
    }
    this._useProductConfirmationView.open(t, r, a);
  }
  showBreedingPetsWaitingConfirmationAlert(waitingBreedRequestRoomObjectId, waitingBreedTargetRoomObjectId) {
    this.removeBreedingPetsWaitingConfirmationAlert();
    this._breedingConfirmationAlert =
      this.windowManager?.confirm(
        "${breedpets.confirmation.notification.title}",
        "${breedpets.confirmation.notification.text}",
        0,
        this.onWaitingConfirmationAlert,
      ) ?? null;
    this._waitingBreedRequestRoomObjectId = waitingBreedRequestRoomObjectId;
    this._waitingBreedTargetRoomObjectId = waitingBreedTargetRoomObjectId;
  }
  showBreedMonsterPlantsConfirmationView(t, r, a) {
    if (this._breedMonsterPlantsConfirmationView == null) {
      this._breedMonsterPlantsConfirmationView = new BreedMonsterPlantsConfirmationView(this);
    }
    this._breedMonsterPlantsConfirmationView.open(t, r, a);
  }
  showConfirmPetBreedingView(t, r, a, s, o) {
    if (this._confirmPetBreedingView == null) {
      this._confirmPetBreedingView = new ConfirmPetBreedingView(this);
    }
    this._confirmPetBreedingView.open(
      this.findPetRoomObjectIdByWebId(t.webId),
      this.findPetRoomObjectIdByWebId(r.webId),
      a,
      s,
      o,
      t.level,
      r.level,
    );
  }
  cancelPetBreeding(t) {
    this.handler?.container?.connection?.send(new CancelPetBreedingComposer(t));
  }
  confirmPetBreeding(t, r, a, s) {
    this.handler?.container?.connection?.send(new ConfirmPetBreedingComposer(t, r, a, s));
  }
  showBreedPetsResultView(t, r) {
    if (this._breedPetsResultView == null) {
      this._breedPetsResultView = new BreedPetsResultView(this);
    }
    this._breedPetsResultView.open(t, r);
  }
  removeBreedPetsResultView(breedPetsResultView) {
    if (breedPetsResultView === this._breedPetsResultView) {
      breedPetsResultView.dispose();
      this._breedPetsResultView = null;
    }
  }
  showNestBreedingSuccess(t, r) {
    if (this._nestBreedingSuccessView == null) {
      this._nestBreedingSuccessView = new NestBreedingSuccessView(this);
    }
    this._nestBreedingSuccessView.open(this.findPetRoomObjectIdByWebId(t), r);
  }
  favouriteGroupUpdated(t, r, a, s) {
    if (this._view != null && this._view.roomIndex === t) {
      this.updateUserView(
        this._view.userId,
        this._view.userName,
        this._view.userType,
        t,
        this._view.allowNameChange,
        this._avatarInfoData,
      );
    }
  }
  setRelationshipStatus(t, r) {
    if (this._view != null && this._view.userId === t) {
      this.updateUserView(
        this._view.userId,
        this._view.userName,
        this._view.userType,
        this._view.roomIndex,
        this._view.allowNameChange,
        this._avatarInfoData,
      );
    }
  }
  updateUserData(t, r, a, s, o) {
    if (this._view != null && this._view.userId === t) {
      this.updateUserView(
        this._view.userId,
        this._view.userName,
        this._view.userType,
        this._view.roomIndex,
        this._view.allowNameChange,
        this._avatarInfoData,
      );
    }
  }
  onBreedingPetsAccepted(t, r) {
    this.acceptBreedingPets(t, r);
  }
  cancelBreedingPets(t, r) {
    this.acceptBreedingPets(t, r);
    this.removeBreedingPetsWaitingConfirmationAlert();
    this.windowManager?.alert(
      "${breedpets.cancel.notification.title}",
      "${breedpets.cancel.notification.text}",
      0,
      this.onBreedingAlert,
    );
    let userDataByIndex = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(t) ?? null;
    let userDataByIndex2 = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(r) ?? null;
    if (userDataByIndex != null && userDataByIndex2 != null) {
      this.handler?.container?.connection?.send(
        new BreedPetsMessageComposer(
          BreedPetsMessageComposer.STATE_CANCEL,
          userDataByIndex.webID,
          userDataByIndex2.webID,
        ),
      );
    }
  }
  acceptBreedPets(t, r) {
    let userDataByIndex = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(t) ?? null;
    let userDataByIndex2 = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(r) ?? null;
    if (userDataByIndex != null && userDataByIndex2 != null) {
      this.handler?.container?.connection?.send(
        new BreedPetsMessageComposer(
          BreedPetsMessageComposer.STATE_ACCEPT,
          userDataByIndex.webID,
          userDataByIndex2.webID,
        ),
      );
    }
  }
  cancelBreedPets(t, r) {
    let userDataByIndex = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(t) ?? null;
    let userDataByIndex2 = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(r) ?? null;
    if (userDataByIndex != null && userDataByIndex2 != null) {
      this.handler?.container?.connection?.send(
        new BreedPetsMessageComposer(
          BreedPetsMessageComposer.STATE_CANCEL,
          userDataByIndex.webID,
          userDataByIndex2.webID,
        ),
      );
    }
  }
  breedPets(t, r) {
    let userDataByIndex = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(t) ?? null;
    let userDataByIndex2 = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(r) ?? null;
    if (userDataByIndex != null && userDataByIndex2 != null) {
      this.handler?.container?.connection?.send(
        new BreedPetsMessageComposer(
          BreedPetsMessageComposer.STATE_START,
          userDataByIndex.webID,
          userDataByIndex2.webID,
        ),
      );
    }
  }
  updateUserView(t, r, a, buttonsSetupRoomIndex, o, avatarInfoData) {
    let c = avatarInfoData != null;
    if (
      c &&
      this._view != null &&
      !(
        this._view instanceof AvatarMenuView ||
        this._view instanceof OwnAvatarMenuView ||
        this._view instanceof PetMenuView ||
        this._view instanceof OwnPetMenuView ||
        this._view instanceof RentableBotMenuView ||
        this._view instanceof WiredAvatarMenuView
      )
    ) {
      this.removeView(this._view, false);
    }
    if (c) {
      this.removeUseProductViews();
    }
    if (
      this._view == null ||
      this._view.userId !== t ||
      this._view.userName !== r ||
      this._view.roomIndex !== buttonsSetupRoomIndex ||
      this._view.userType !== RoomObjectTypeEnum.OBJECT_TYPE_USER ||
      o
    ) {
      if (this._view != null) {
        this.removeView(this._view, false);
      }
      if (!this.isGameMode()) {
        if (c) {
          this._buttonsSetupRoomIndex = buttonsSetupRoomIndex;
          this._buttonsSetup = null;
          if (avatarInfoData.isOwnUser) {
            if (this.isUserDecorating) return;
            if (RoomEnterEffect.isRunning()) {
              if (this._cachedNewUserHelpView == null) {
                this._cachedNewUserHelpView = new NewUserHelpView(this);
              }
              this._buttonsSetup = () => {
                if (this._cachedNewUserHelpView != null) {
                  this._view = this._cachedNewUserHelpView;
                  NewUserHelpView.setup(
                    this._cachedNewUserHelpView,
                    t,
                    r,
                    buttonsSetupRoomIndex,
                    RoomObjectTypeEnum.OBJECT_TYPE_USER,
                  );
                }
              };
            } else {
              if (this._cachedOwnAvatarMenu == null) {
                this._cachedOwnAvatarMenu = new OwnAvatarMenuView(this);
              }
              this._buttonsSetup = () => {
                if (!(this._cachedOwnAvatarMenu == null || avatarInfoData == null)) {
                  this._view = this._cachedOwnAvatarMenu;
                  OwnAvatarMenuView.setup(
                    this._cachedOwnAvatarMenu,
                    t,
                    r,
                    buttonsSetupRoomIndex,
                    RoomObjectTypeEnum.OBJECT_TYPE_USER,
                    avatarInfoData,
                  );
                }
              };
            }
          } else {
            if (this._cachedAvatarMenu == null) {
              this._cachedAvatarMenu = new AvatarMenuView(this);
            }
            this._buttonsSetup = () => {
              if (!(this._cachedAvatarMenu == null || avatarInfoData == null)) {
                this._view = this._cachedAvatarMenu;
                AvatarMenuView.setup(this._cachedAvatarMenu, t, r, buttonsSetupRoomIndex, a, avatarInfoData);
              }
            };
            for (let f of this._avatarNameBubbles.getValues())
              if (f.userId === t) {
                this.removeView(f, false);
                break;
              }
          }
          this.maybeSetupMenuView(buttonsSetupRoomIndex);
        } else if (!this.handler?.roomEngine?.isDecorateMode) {
          if (this._cachedContextInfoButtonView == null) {
            this._cachedContextInfoButtonView = new AvatarContextInfoButtonView(this);
          }
          this._view = this._cachedContextInfoButtonView;
          let f = this.handler?.container?.sessionDataManager?.isBlocked(t) ?? false;
          if ((this.handler?.container?.sessionDataManager?.userId ?? -1) === t) {
            AvatarContextInfoButtonView.setup(this._view, t, r, buttonsSetupRoomIndex, a, o, false, f);
            if (this._ownAvatarHighlighted) {
              this.windowManager?.registerHintWindow(AvatarInfoWidget.HINT_WINDOW_AVATAR, this._view.window);
              this.windowManager?.showHint(AvatarInfoWidget.HINT_WINDOW_AVATAR);
              if (!(this.handler?.container?.sessionDataManager?.isNoob ?? false)) {
                this.setAvatarHightlightTimer();
              }
            }
          } else {
            AvatarContextInfoButtonView.setup(this._view, t, r, buttonsSetupRoomIndex, a, o, true, f);
          }
        }
      }
    } else if (
      (this._view instanceof AvatarMenuView || this._view instanceof OwnAvatarMenuView) &&
      this._view.userName === r
    ) {
      this.removeView(this._view, false);
    }
  }
  maybeSetupMenuView(t) {
    if (this._roomEvents?.enabledAchievements()) {
      if (this._r43c33017e0df21?.index === t) {
        this._rbbb52067225a82();
      }
      return;
    }
    this.setupMenuView(t);
  }
  setupMenuView(t) {
    if (this._buttonsSetupRoomIndex === t && this._buttonsSetup != null) {
      this._buttonsSetup();
      this._buttonsSetupRoomIndex = -1;
      this._buttonsSetup = null;
    }
  }
  isGameMode() {
    return this.handler?.roomEngine?.getActiveRoomIsPlayingGame() ?? false;
  }
  updatePetView(t, r, a, petInfoData) {
    if (
      this._view != null &&
      !(
        this._view instanceof AvatarMenuView ||
        this._view instanceof OwnAvatarMenuView ||
        this._view instanceof PetMenuView ||
        this._view instanceof OwnPetMenuView ||
        this._view instanceof RentableBotMenuView ||
        this._view instanceof WiredAvatarMenuView
      )
    ) {
      this.removeView(this._view, false);
    }
    this.removeUseProductViews();
    !(
      this._view != null &&
      this._view.userId === t &&
      this._view.userName === r &&
      this._view.roomIndex === a &&
      this._view.userType === RoomObjectTypeEnum.OBJECT_TYPE_PET
    ) &&
      (this._view != null && this.removeView(this._view, false),
      !this.isGameMode() &&
        (petInfoData.isOwnPet
          ? (this._cachedOwnPetMenu == null && (this._cachedOwnPetMenu = new OwnPetMenuView(this)),
            (this._view = this._cachedOwnPetMenu),
            OwnPetMenuView.setup(this._cachedOwnPetMenu, t, r, a, RoomObjectTypeEnum.OBJECT_TYPE_PET, petInfoData))
          : (this._cachedPetMenu == null && (this._cachedPetMenu = new PetMenuView(this)),
            (this._view = this._cachedPetMenu),
            PetMenuView.setup(this._cachedPetMenu, t, r, a, RoomObjectTypeEnum.OBJECT_TYPE_PET, petInfoData)),
        this.checkUpdateNeed()));
  }
  updateRentableBotView(t, r, buttonsSetupRoomIndex, rentableBotInfoData, o = false, d = false) {
    if (
      (this._configuration?.getBoolean("menu.bot.enabled") ?? false) &&
      this._view != null &&
      !(
        this._view instanceof AvatarMenuView ||
        this._view instanceof OwnAvatarMenuView ||
        this._view instanceof PetMenuView ||
        this._view instanceof OwnPetMenuView ||
        this._view instanceof RentableBotMenuView ||
        this._view instanceof WiredAvatarMenuView
      )
    ) {
      this.removeView(this._view, false);
    }
    this.removeUseProductViews();
    let f = o && this._view == null && !d;
    if (
      d ||
      (this._view != null && this._view.userId === t && !o) ||
      this._view == null ||
      this._view.userId !== t ||
      this._view.userName !== r ||
      this._view.roomIndex !== buttonsSetupRoomIndex ||
      this._view.userType !== RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT
    ) {
      if (this._view != null) {
        this.removeView(this._view, false);
      }
      if (!this.isGameMode()) {
        if (this._cachedRentableBotMenu == null) {
          this._cachedRentableBotMenu = new RentableBotMenuView(this);
        }
        if (!f) {
          this._buttonsSetupRoomIndex = buttonsSetupRoomIndex;
          this._buttonsSetup = () => {
            if (this._cachedRentableBotMenu != null) {
              this._view = this._cachedRentableBotMenu;
              RentableBotMenuView.setup(
                this._cachedRentableBotMenu,
                t,
                r,
                buttonsSetupRoomIndex,
                RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT,
                rentableBotInfoData,
              );
            }
          };
          this.maybeSetupMenuView(buttonsSetupRoomIndex);
          this.checkUpdateNeed();
        }
      }
    } else {
      if (this._view instanceof RentableBotMenuView && this._view.userName === r) {
        this.removeView(this._view, false);
      }
    }
  }
  showUseProductMenu(userData, useProductItem) {
    let a = userData.webID.toString();
    if (!this._useProductBubbles.hasKey(a)) {
      let useProductView = new UseProductView(this);
      UseProductView.setup(
        useProductView,
        userData.webID,
        userData.name,
        -1,
        RoomObjectTypeEnum.OBJECT_TYPE_PET,
        useProductItem,
      );
      this._useProductBubbles.add(a, useProductView);
      this.checkUpdateNeed();
    }
  }
  showBreedPetMenu(userData, useProductItem) {
    let a = userData.webID.toString();
    if (!this._breedPetBubbles.hasKey(a)) {
      let breedPetView = new BreedPetView(this);
      BreedPetView.setup(
        breedPetView,
        userData.webID,
        userData.name,
        -1,
        RoomObjectTypeEnum.OBJECT_TYPE_PET,
        useProductItem,
        userData.canBreed,
      );
      this._breedPetBubbles.add(a, breedPetView);
      this.checkUpdateNeed();
    }
  }
  removeUseProductConfirmationView() {
    this._useProductConfirmationView?.dispose();
    this._useProductConfirmationView = null;
  }
  removeBreedMonsterPlantsConfirmationView() {
    this._breedMonsterPlantsConfirmationView?.dispose();
    this._breedMonsterPlantsConfirmationView = null;
  }
  removeConfirmPetBreedingView() {
    this._confirmPetBreedingView?.dispose();
    this._confirmPetBreedingView = null;
  }
  removeBreedingPetsWaitingConfirmationAlert() {
    this._breedingConfirmationAlert?.dispose();
    this._breedingConfirmationAlert = null;
    this._waitingBreedRequestRoomObjectId = -1;
    this._waitingBreedTargetRoomObjectId = -1;
  }
  acceptBreedingPets(t, r) {
    if (
      this._breedMonsterPlantsConfirmationView != null &&
      this._breedMonsterPlantsConfirmationView.requestRoomObjectId === t &&
      this._breedMonsterPlantsConfirmationView.targetRoomObjectId === r
    ) {
      this.removeBreedMonsterPlantsConfirmationView();
    }
  }
  removeBreedPetViewsWithId(t) {
    let r = [];
    for (let a of this._breedPetBubbles.getValues())
      if (a.objectId === t || a.requestRoomObjectId === t) {
        r.push(a);
      }
    for (let a of r) this.removeView(a, false);
  }
  checkUpdateNeed() {
    if (this._component != null) {
      if (
        this._view != null ||
        this._avatarNameBubbles.length > 0 ||
        this._useProductBubbles.length > 0 ||
        this._breedPetBubbles.length > 0 ||
        this._decorateModeView?.window?.visible === true
      ) {
        this._component.registerUpdateReceiver(this, 10);
      } else {
        this._component.removeUpdateReceiver(this);
      }
    }
  }
  updateContextViewLocation(t, r, a = false) {
    if (t == null || t.disposed) return;
    let s = t;
    let o = a
      ? RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_GAME_OBJECT_LOCATION
      : RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_OBJECT_LOCATION;
    let d = this.messageListener?.processWidgetMessage(new RoomWidgetGetObjectLocationMessage(o, s.userId, s.userType));
    if (d != null) {
      t.update(d.rectangle, d.screenLocation, r);
    }
  }
  findPetRoomObjectIdByWebId(t) {
    let activeRoomId = this.handler?.roomEngine?.activeRoomId ?? this.handler?.roomSession?.roomId ?? 0;
    let roomObjectCount =
      this.handler?.roomEngine?.getRoomObjectCount(activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? 0;
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex =
        this.handler?.roomEngine?.getRoomObjectWithIndex(
          activeRoomId,
          i,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        ) ?? null;
      let d =
        roomObjectWithIndex != null
          ? (this.handler?.roomSession?.userDataManager.getUserDataByIndex(roomObjectWithIndex.getId()) ?? null)
          : null;
      if (roomObjectWithIndex != null && d != null && d.type === RoomObjectTypeEnum.OBJECT_TYPE_PET && d.webID === t)
        return roomObjectWithIndex.getId();
    }
    return -1;
  }
  findCurrentUserRoomObject() {
    let userId = this.handler?.container?.sessionDataManager?.userId ?? -1;
    let activeRoomId = this.handler?.roomEngine?.activeRoomId ?? this.handler?.roomSession?.roomId ?? 0;
    let roomObjectCount =
      this.handler?.roomEngine?.getRoomObjectCount(activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? 0;
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex =
        this.handler?.roomEngine?.getRoomObjectWithIndex(
          activeRoomId,
          i,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        ) ?? null;
      let d =
        roomObjectWithIndex != null
          ? (this.handler?.roomSession?.userDataManager.getUserDataByIndex(roomObjectWithIndex.getId()) ?? null)
          : null;
      if (d != null && d.webID === userId) return roomObjectWithIndex;
    }
    return null;
  }
  onEffectsChanged = __name(() => {
    if (this._view instanceof OwnAvatarMenuView) {
      this._view.updateButtons();
    }
  }, "onEffectsChanged");
  onRoomObjectAdded = __name((t) => {
    if (t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER && this.handler?.roomSession != null) {
      let userDataByIndex = this.handler.roomSession.userDataManager.getUserDataByIndex(t.objectId);
      if (userDataByIndex != null && (this.friendList?.getFriendNames().indexOf(userDataByIndex.name) ?? -1) > -1) {
        this.showUserName(userDataByIndex, t.objectId);
      }
    }
  }, "onRoomObjectAdded");
  onRoomObjectRemoved = __name((t) => {
    if (t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
      for (let r of this._avatarNameBubbles.getValues().filter((a) => a.objectId === t.objectId))
        this.removeView(r, false);
      this.removeBreedPetViewsWithId(t.objectId);
      if (
        this._breedMonsterPlantsConfirmationView != null &&
        (t.objectId === this._breedMonsterPlantsConfirmationView.requestRoomObjectId ||
          t.objectId === this._breedMonsterPlantsConfirmationView.targetRoomObjectId)
      ) {
        this.removeBreedMonsterPlantsConfirmationView();
      }
      if (
        this._confirmPetBreedingView != null &&
        (t.objectId === this._confirmPetBreedingView.requestRoomObjectId ||
          t.objectId === this._confirmPetBreedingView.targetRoomObjectId)
      ) {
        this.removeConfirmPetBreedingView();
      }
      if (
        this._useProductConfirmationView != null &&
        (t.objectId === this._useProductConfirmationView.requestObjectId ||
          t.objectId === this._useProductConfirmationView.targetRoomObjectId)
      ) {
        this.removeUseProductConfirmationView();
      }
    }
    if (t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      if (this._useProductConfirmationView != null && this._useProductConfirmationView.requestObjectId === t.objectId) {
        this.removeUseProductConfirmationView();
      }
      this._breedPetsResultView?.roomObjectRemoved(t.objectId);
      for (let r of this._useProductBubbles.getValues().filter((a) => a.requestRoomObjectId === t.objectId))
        this.removeView(r, false);
    }
  }, "onRoomObjectRemoved");
  onUserClickHandledEvent = __name((r43c33017e0df21) => {
    if (!(this.disposed || this.handler?.roomEngine?.getSelectedAvatarId() !== r43c33017e0df21.index)) {
      if (this._view instanceof WiredAvatarMenuView && this._view.roomIndex === r43c33017e0df21.index) {
        this._buttonsSetup = this._ra92b77b915b24d;
        this._buttonsSetupRoomIndex = r43c33017e0df21.index;
        this.removeView(this._view, false);
      }
      this._r43c33017e0df21 = r43c33017e0df21;
      this._rbbb52067225a82();
    }
  }, "onUserClickHandledEvent");
  _rbbb52067225a82() {
    let r43c33017e0df21 = this._r43c33017e0df21;
    let buttonsSetup = this._buttonsSetup;
    if (r43c33017e0df21 == null || buttonsSetup == null || this._buttonsSetupRoomIndex !== r43c33017e0df21.index)
      return;
    this._r43c33017e0df21 = null;
    if (r43c33017e0df21.menu.length === 0) {
      if (r43c33017e0df21.openMenu) {
        this.setupMenuView(r43c33017e0df21.index);
      } else {
        this._buttonsSetup = null;
        this._buttonsSetupRoomIndex = -1;
      }
      this.checkUpdateNeed();
      return;
    }
    this.setupMenuView(r43c33017e0df21.index);
    let view = this._view;
    if (view == null) return;
    let s =
      r43c33017e0df21.openMenu &&
      view !== this._cachedContextInfoButtonView &&
      (!(view instanceof RentableBotMenuView) || view._rc7622869ff6dc1());
    view.hide(false);
    this._view = null;
    this._ra92b77b915b24d = buttonsSetup;
    if (this._r37bcc5e93a3469 == null || this._r37bcc5e93a3469.disposed) {
      this._r37bcc5e93a3469 = new WiredAvatarMenuView(this);
    }
    this._r37bcc5e93a3469.initialize(
      view.userName,
      r43c33017e0df21.menu,
      (o) => {
        this._roomEvents?._r245e8ba13f7abd(true, r43c33017e0df21.index, o);
        this.removeView(this._view, false);
        this.checkUpdateNeed();
      },
      s
        ? () => {
            let ra92b77b915b24d = this._ra92b77b915b24d;
            this.removeView(this._view, false);
            ra92b77b915b24d?.();
            this.checkUpdateNeed();
          }
        : null,
      this.localizations?.getLocalization("wired.context_menu.normal") ?? "",
    );
    this._view = this._r37bcc5e93a3469;
    AvatarContextInfoButtonView.setup(this._view, view.userId, view.userName, r43c33017e0df21.index, view.userType);
    this.checkUpdateNeed();
  }
  onWaitingConfirmationAlert = __name((t, r) => {
    if (
      r.type === WindowEvent.WINDOW_EVENT_CANCEL &&
      this._waitingBreedTargetRoomObjectId !== -1 &&
      this._waitingBreedTargetRoomObjectId !== -1
    ) {
      this.cancelBreedPets(this._waitingBreedRequestRoomObjectId, this._waitingBreedTargetRoomObjectId);
    }
    t.dispose();
    this.removeBreedingPetsWaitingConfirmationAlert();
  }, "onWaitingConfirmationAlert");
  onBreedingAlert = __name((t, r) => {
    if (r.type === WindowEvent.WINDOW_EVENT_OK || r.type === WindowEvent.WINDOW_EVENT_CANCEL) {
      t.dispose();
    }
  }, "onBreedingAlert");
  setAvatarHightlightTimer() {
    this._avatarHighlightTimer?.stop();
    this._avatarHighlightTimer = new Timer(AvatarInfoWidget.AVATAR_HIGHLIGHT_DURATION_MSEC, 1);
    this._avatarHighlightTimer.addEventListener(TimerEvent.TIMER, this.onAvatarHighlightTimerEvent);
    this._avatarHighlightTimer.start();
  }
  removeAvatarHighlightTimer() {
    this._ownAvatarHighlighted = false;
    this.windowManager?.unregisterHintWindow(AvatarInfoWidget.HINT_WINDOW_AVATAR);
    if (this._avatarHighlightTimer != null) {
      this._avatarHighlightTimer.stop();
      this._avatarHighlightTimer = null;
    }
  }
  onAvatarHighlightTimerEvent = __name((t) => {
    if (
      this._view != null &&
      (this.handler?.container?.sessionDataManager?.userId ?? -1) === this._view.userId &&
      !this._view.allowNameChange &&
      this._rollOverObjectId !== this._view.roomIndex
    ) {
      this.removeView(this._view, false);
      return;
    }
    this.removeAvatarHighlightTimer();
  }, "onAvatarHighlightTimerEvent");
};
