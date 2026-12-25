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
  wiredContextMenuEvent = null;
  buttonsSetupBeforeWiredMenu = null;
  wiredMenuView = null;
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
    return (this.handler?.container?.inventory?.getActivatedAvatarEffects?.() ?? []).some(
      (effect) => effect?.isInUse === true,
    );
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
  set useMinimizedOwnAvatarMenu(enabled) {
    this.handler?.container?.config?.setProperty?.(AvatarInfoWidget.USE_MINIMIZED_OWN_AVATAR_MENU, enabled ? "1" : "0");
  }
  get isUserDecorating() {
    return this.handler?.roomSession?.isUserDecorating ?? false;
  }
  set isUserDecorating(decorating) {
    let roomSession = this.handler?.roomSession;
    if (roomSession != null) {
      roomSession.isUserDecorating = decorating;
      if (decorating) {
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
      this.wiredMenuView?.dispose();
      this.wiredMenuView = null;
      this.wiredContextMenuEvent = this.buttonsSetupBeforeWiredMenu = this._buttonsSetup = null;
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
      for (let bubble of this._avatarNameBubbles.getValues()) bubble.dispose();
      for (let bubble of this._useProductBubbles.getValues()) bubble.dispose();
      for (let bubble of this._breedPetBubbles.getValues()) bubble.dispose();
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
      for (let skillView of this._botSkillConfigurationViews.getValues()) skillView.dispose();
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
  updateEventHandler = __name((event) => {
    switch (event.type) {
      case RoomWidgetAvatarInfoEvent.AVATAR_INFO: {
        let avatarInfoEvent = event;
        this._ownAvatarHighlighted =
          !this._isInitialized &&
          this.handler?.container?.roomSession != null &&
          avatarInfoEvent.roomIndex === this.handler.container.roomSession.ownUserRoomId;
        if (avatarInfoEvent.allowNameChange) {
          this.useMinimizedOwnAvatarMenu = true;
          this.selectOwnAvatar();
        } else {
          this.updateUserView(
            avatarInfoEvent.userId,
            avatarInfoEvent.userName,
            avatarInfoEvent.userType,
            avatarInfoEvent.roomIndex,
            avatarInfoEvent.allowNameChange,
            null,
          );
        }
        this._isInitialized = true;
        break;
      }
      case RoomWidgetUserInfoUpdateEvent.OWN_USER:
      case RoomWidgetUserInfoUpdateEvent.PEER: {
        let userInfoEvent = event;
        this._avatarInfoData.populate(userInfoEvent);
        this.updateUserView(
          userInfoEvent.webID,
          userInfoEvent.name,
          userInfoEvent.userType,
          userInfoEvent.userRoomId,
          this._avatarInfoData.allowNameChange,
          userInfoEvent.isSpectatorMode ? null : this._avatarInfoData,
        );
        break;
      }
      case RoomWidgetUserInfoUpdateEvent.BOT: {
        let botInfoEvent = event;
        if (
          this._roomEvents?.enabledAchievements() &&
          this.handler?.roomEngine?.getSelectedAvatarId() === botInfoEvent.userRoomId
        ) {
          if (this._view instanceof WiredAvatarMenuView && this._view.roomIndex === botInfoEvent.userRoomId) break;
          this.removeView(this._view, false);
          this._buttonsSetupRoomIndex = botInfoEvent.userRoomId;
          this._cachedContextInfoButtonView ??= new AvatarContextInfoButtonView(this);
          this._buttonsSetup = () => {
            this._view = this._cachedContextInfoButtonView;
            AvatarContextInfoButtonView.setup(
              this._view,
              botInfoEvent.webID,
              botInfoEvent.name,
              botInfoEvent.userRoomId,
              botInfoEvent.userType,
            );
          };
          this.maybeSetupMenuView(botInfoEvent.userRoomId);
          break;
        }
        this.updateUserView(
          botInfoEvent.webID,
          botInfoEvent.name,
          botInfoEvent.userType,
          botInfoEvent.userRoomId,
          false,
          null,
        );
        break;
      }
      case RoomWidgetRentableBotInfoUpdateEvent.RENTABLE_BOT: {
        let rentableBotEvent = event;
        if (this._rentableBotInfoData == null) {
          this._rentableBotInfoData = new RentableBotInfoData();
        }
        this._rentableBotInfoData.populate(rentableBotEvent);
        let activeRoomId = this.handler?.roomEngine?.activeRoomId ?? 0;
        let session = this.handler?.container?.roomSessionManager?.getSession(activeRoomId) ?? null;
        let rentableBotUserData = session?.userDataManager.getRentableBotUserData(rentableBotEvent.webID) ?? null;
        if (session == null || rentableBotUserData == null) return;
        if (rentableBotUserData.botSkillData != null) {
          this._rentableBotInfoData.cloneAndSetSkillsWithCommands(rentableBotUserData.botSkillData);
        }
        this.updateRentableBotView(
          rentableBotEvent.webID,
          rentableBotEvent.name,
          rentableBotEvent.userRoomId,
          this._rentableBotInfoData,
        );
        break;
      }
      case RoomWidgetRentableBotSkillListUpdateEvent.SKILL_LIST: {
        let skillListEvent = event;
        if (this._rentableBotInfoData != null && this._rentableBotInfoData.id === skillListEvent.botId) {
          this._rentableBotInfoData.cloneAndSetSkillsWithCommands(skillListEvent.botSkillsWithCommands);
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
        let forceOpenEvent = event;
        if (this._rentableBotInfoData != null && this._rentableBotInfoData.id === forceOpenEvent.botId)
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
            )?.userDataManager.getUserDataByType(forceOpenEvent.botId, RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT) ??
            null;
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
        let petInfoEvent = event;
        this._petInfoData.populate(petInfoEvent);
        this.updatePetView(petInfoEvent.id, petInfoEvent.name, petInfoEvent.roomIndex, this._petInfoData);
        break;
      }
      case RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED:
        if (event.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          this._isDancing = true;
        }
        this.removeBreedPetViews();
        break;
      case RoomWidgetPetStatusUpdateEvent.PET_STATUS_UPDATE: {
        let petStatusEvent = event;
        if (this._view instanceof OwnPetMenuView && this._petInfoData.id === petStatusEvent.petId) {
          this.removeView(this._view, true);
        }
        this.removeBreedPetViewsWithId(petStatusEvent.petId);
        break;
      }
      case RoomWidgetPetLevelUpdateEvent.PET_LEVEL_UPDATE: {
        let petLevelEvent = event;
        if (this._view instanceof OwnPetMenuView && this._petInfoData.id === petLevelEvent.petId) {
          this.removeView(this._view, true);
        }
        this.removeBreedPetViewsWithId(petLevelEvent.petId);
        break;
      }
      case RoomWidgetRoomObjectNameEvent.OBJECT_NAME: {
        let objectNameEvent = event;
        if (objectNameEvent.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          this.updateUserView(
            objectNameEvent.userId,
            objectNameEvent.userName,
            objectNameEvent.userType,
            objectNameEvent.roomIndex,
            false,
            null,
          );
        }
        break;
      }
      case RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED:
        if (event.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
          this._breedPetsResultView?.roomObjectAdded(event.id);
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
          this._rollOverObjectId = event.id;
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
          let rollOverEvent = event;
          if (this._view != null && !this._view.allowNameChange && rollOverEvent.id !== this._view.roomIndex) {
            this.removeView(this._view, false);
          }
          this._rollOverObjectId = rollOverEvent.id;
          this.messageListener?.processWidgetMessage(
            new RoomWidgetRoomObjectMessage(
              RoomWidgetRoomObjectMessage.GET_OBJECT_NAME,
              rollOverEvent.id,
              rollOverEvent.category,
            ),
          );
        }
        break;
      case RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OUT:
        if (this._ownAvatarHighlighted) {
          if (event.id === this._rollOverObjectId) {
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
          if (event.id === this._rollOverObjectId && this._view != null && !this._view.allowNameChange) {
            this.removeView(this._view, false);
            this._rollOverObjectId = -1;
          }
        }
        break;
      case RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED:
        this.wiredContextMenuEvent = this._buttonsSetup = null;
        this._buttonsSetupRoomIndex = -1;
        if (this._view != null && !(this._view instanceof NewUserHelpView)) {
          this.removeView(this._view, false);
        }
        this.removeUseProductViews();
        this.removeBreedPetViews();
        break;
      case RoomWidgetRoomObjectUpdateEvent.USER_REMOVED:
        if (this._view != null && this._view.roomIndex === event.id) {
          this.removeView(this._view, false);
        }
        for (let bubble of this._avatarNameBubbles.getValues())
          if (bubble.objectId === event.id) {
            this.removeView(bubble, false);
            break;
          }
        this.removeBreedPetViewsWithId(event.id);
        break;
      case RoomWidgetUserDataUpdateEvent.USER_DATA_UPDATED:
        if (!this._isInitialized) {
          this.getOwnCharacterInfo();
        }
        break;
      case RoomWidgetPetBreedingEvent.PET_BREEDING: {
        let breedingEvent = event;
        let ownPetRoomObjectId = this.findPetRoomObjectIdByWebId(breedingEvent.ownPetId);
        let otherPetRoomObjectId = this.findPetRoomObjectIdByWebId(breedingEvent.otherPetId);
        switch (breedingEvent.state) {
          case RoomWidgetPetBreedingEvent.TYPE_START:
            this.showBreedMonsterPlantsConfirmationView(ownPetRoomObjectId, otherPetRoomObjectId, false);
            break;
          case RoomWidgetPetBreedingEvent.TYPE_CANCEL:
            this.cancelBreedingPets(ownPetRoomObjectId, otherPetRoomObjectId);
            break;
          case RoomWidgetPetBreedingEvent.TYPE_ACCEPT:
            this.onBreedingPetsAccepted(ownPetRoomObjectId, otherPetRoomObjectId);
            break;
          case RoomWidgetPetBreedingEvent.TYPE_REQUEST:
            this.showBreedMonsterPlantsConfirmationView(ownPetRoomObjectId, otherPetRoomObjectId, true);
            break;
        }
        break;
      }
      case RoomWidgetConfirmPetBreedingEvent.CONFIRM_PET_BREEDING: {
        let confirmBreedingEvent = event;
        this.showConfirmPetBreedingView(
          confirmBreedingEvent.pet1,
          confirmBreedingEvent.pet2,
          confirmBreedingEvent.nestId,
          confirmBreedingEvent.rarityCategories,
          confirmBreedingEvent.resultPetTypeId,
        );
        break;
      }
      case RoomWidgetConfirmPetBreedingResultEvent.CONFIRM_PET_BREEDING_RESULT:
        switch (event.result) {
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
        let breedingResultEvent = event;
        let breedPetsResultData = new BreedPetsResultData();
        breedPetsResultData.populate(breedingResultEvent.resultData);
        let otherBreedPetsResultData = new BreedPetsResultData();
        otherBreedPetsResultData.populate(breedingResultEvent.resultData2);
        this.showBreedPetsResultView(breedPetsResultData, otherBreedPetsResultData);
        break;
      }
    }
    this.checkUpdateNeed();
  }, "updateEventHandler");
  close() {
    this.removeView(this._view, false);
  }
  removeView(contextInfoView, delayed) {
    if (contextInfoView != null) {
      this._ownAvatarHighlighted = false;
      this.removeAvatarHighlightTimer();
      if (contextInfoView instanceof WiredAvatarMenuView) {
        this.buttonsSetupBeforeWiredMenu = null;
      }
      if (this._hideViewsOnRemove || contextInfoView instanceof WiredAvatarMenuView) {
        contextInfoView.hide(delayed);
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
  update(time) {
    this.updateContextViewLocation(this._view, time);
    if (this._decorateModeView?.isVisible()) {
      this.updateContextViewLocation(this._decorateModeView, time);
    }
    for (let bubble of [...this._avatarNameBubbles.getValues()].reverse())
      if (this.isWiredUserVisible(bubble.objectId)) {
        this.updateContextViewLocation(bubble, time, bubble.isGameRoomMode);
      } else {
        this.removeView(bubble, false);
      }
    for (let bubble of this._useProductBubbles.getValues()) this.updateContextViewLocation(bubble, time);
    for (let bubble of this._breedPetBubbles.getValues()) this.updateContextViewLocation(bubble, time);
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
  openBotSkillConfigurationView(botId, skillId, position) {
    let configurationView = this._botSkillConfigurationViews.getValue(skillId);
    if (configurationView == null) {
      switch (skillId) {
        case BotSkillsEnum.CHATTER_MARKOV:
          configurationView = new BotChatterMarkovConfiguration(this);
          break;
        case BotSkillsEnum.CHANGE_NAME:
          configurationView = new BotChangeNameConfiguration(this);
          break;
        default:
          return;
      }
      this._botSkillConfigurationViews.add(skillId, configurationView);
    }
    configurationView.open(botId, position);
  }
  sendSignRequest(signId) {
    this.handler?.container?.roomSession?.sendSignMessage(signId);
  }
  isMonsterPlant() {
    return this._petInfoData.petType === PetTypeEnum.MONSTERPLANT;
  }
  selectOwnAvatar() {
    let userId = this.handler?.container?.sessionDataManager?.userId ?? -1;
    let ownUserData = userId >= 0 ? (this.handler?.roomSession?.userDataManager.getUserData(userId) ?? null) : null;
    if (ownUserData != null) {
      this.handler?.container?.processWidgetMessage(
        new RoomWidgetRoomObjectMessage(
          RoomWidgetRoomObjectMessage.SELECT_OBJECT,
          ownUserData.roomObjectId,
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
  showUseProductMenuForItems(useProductItems) {
    this.removeUseProductViews();
    this.removeUseProductConfirmationView();
    this.removeBreedMonsterPlantsConfirmationView();
    for (let useProductItem of useProductItems) {
      let userDataByIndex = this.handler?.roomSession?.userDataManager.getUserDataByIndex(useProductItem.id) ?? null;
      if (userDataByIndex != null) {
        this.showUseProductMenu(userDataByIndex, useProductItem);
      }
    }
  }
  showBreedPetMenuForItems(breedPetItems) {
    this.removeBreedPetViews();
    this.removeUseProductConfirmationView();
    this.removeBreedMonsterPlantsConfirmationView();
    for (let breedPetItem of breedPetItems) {
      let userDataByIndex = this.handler?.roomSession?.userDataManager.getUserDataByIndex(breedPetItem.id) ?? null;
      if (userDataByIndex != null) {
        this.showBreedPetMenu(userDataByIndex, breedPetItem);
      }
    }
  }
  removeUseProductViews() {
    for (let view of this._useProductBubbles.getValues()) view.dispose();
    this._useProductBubbles.reset();
    this.checkUpdateNeed();
  }
  removeBreedPetViews() {
    for (let view of this._breedPetBubbles.getValues()) view.dispose();
    this._breedPetBubbles.reset();
    this.checkUpdateNeed();
  }
  isWiredUserVisible(roomObjectId) {
    let roomObject = this.handler?.roomEngine?.getRoomObject(
      this.handler.roomSession?.roomId ?? 0,
      roomObjectId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
    );
    if (roomObject == null) return false;
    let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY) ?? NaN;
    return Number.isNaN(number) || number < 100;
  }
  showUserName(userData, roomObjectId) {
    if (!this._avatarNameBubbles.hasKey(userData.name) && this.isWiredUserVisible(roomObjectId)) {
      let userNameView = new UserNameView(this);
      UserNameView.setup(
        userNameView,
        userData.webID,
        userData.name,
        -1,
        RoomObjectTypeEnum.OBJECT_TYPE_USER,
        roomObjectId,
        UserNameView.DEFAULT_BG_COLOR,
        UserNameView.DEFAULT_FADE_DELAY_MS,
        userData.isBlocked,
      );
      this._avatarNameBubbles.add(userData.name, userNameView);
      this.checkUpdateNeed();
    }
  }
  showUseProductConfirmation(furnitureId, targetRoomObjectId, requestObjectId) {
    if (this._useProductConfirmationView == null) {
      this._useProductConfirmationView = new UseProductConfirmationView(this);
    }
    this._useProductConfirmationView.open(furnitureId, targetRoomObjectId, requestObjectId);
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
  showBreedMonsterPlantsConfirmationView(requestRoomObjectId, targetRoomObjectId, isRequested) {
    if (this._breedMonsterPlantsConfirmationView == null) {
      this._breedMonsterPlantsConfirmationView = new BreedMonsterPlantsConfirmationView(this);
    }
    this._breedMonsterPlantsConfirmationView.open(requestRoomObjectId, targetRoomObjectId, isRequested);
  }
  showConfirmPetBreedingView(pet1, pet2, nestId, rarityCategories, resultPetTypeId) {
    if (this._confirmPetBreedingView == null) {
      this._confirmPetBreedingView = new ConfirmPetBreedingView(this);
    }
    this._confirmPetBreedingView.open(
      this.findPetRoomObjectIdByWebId(pet1.webId),
      this.findPetRoomObjectIdByWebId(pet2.webId),
      nestId,
      rarityCategories,
      resultPetTypeId,
      pet1.level,
      pet2.level,
    );
  }
  cancelPetBreeding(stuffId) {
    this.handler?.container?.connection?.send(new CancelPetBreedingComposer(stuffId));
  }
  confirmPetBreeding(stuffId, petName, requestPetWebId, targetPetWebId) {
    this.handler?.container?.connection?.send(
      new ConfirmPetBreedingComposer(stuffId, petName, requestPetWebId, targetPetWebId),
    );
  }
  showBreedPetsResultView(resultData, otherResultData) {
    if (this._breedPetsResultView == null) {
      this._breedPetsResultView = new BreedPetsResultView(this);
    }
    this._breedPetsResultView.open(resultData, otherResultData);
  }
  removeBreedPetsResultView(breedPetsResultView) {
    if (breedPetsResultView === this._breedPetsResultView) {
      breedPetsResultView.dispose();
      this._breedPetsResultView = null;
    }
  }
  showNestBreedingSuccess(petWebId, rarityCategory) {
    if (this._nestBreedingSuccessView == null) {
      this._nestBreedingSuccessView = new NestBreedingSuccessView(this);
    }
    this._nestBreedingSuccessView.open(this.findPetRoomObjectIdByWebId(petWebId), rarityCategory);
  }
  favouriteGroupUpdated(roomIndex, groupId, status, groupName) {
    if (this._view != null && this._view.roomIndex === roomIndex) {
      this.updateUserView(
        this._view.userId,
        this._view.userName,
        this._view.userType,
        roomIndex,
        this._view.allowNameChange,
        this._avatarInfoData,
      );
    }
  }
  setRelationshipStatus(userId, relationshipStatusMap) {
    if (this._view != null && this._view.userId === userId) {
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
  updateUserData(userId, figure, achievementScore, customInfo, isOwnUser) {
    if (this._view != null && this._view.userId === userId) {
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
  onBreedingPetsAccepted(requestRoomObjectId, targetRoomObjectId) {
    this.acceptBreedingPets(requestRoomObjectId, targetRoomObjectId);
  }
  cancelBreedingPets(requestRoomObjectId, targetRoomObjectId) {
    this.acceptBreedingPets(requestRoomObjectId, targetRoomObjectId);
    this.removeBreedingPetsWaitingConfirmationAlert();
    this.windowManager?.alert(
      "${breedpets.cancel.notification.title}",
      "${breedpets.cancel.notification.text}",
      0,
      this.onBreedingAlert,
    );
    let userDataByIndex =
      this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(requestRoomObjectId) ?? null;
    let targetUserData =
      this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(targetRoomObjectId) ?? null;
    if (userDataByIndex != null && targetUserData != null) {
      this.handler?.container?.connection?.send(
        new BreedPetsMessageComposer(
          BreedPetsMessageComposer.STATE_CANCEL,
          userDataByIndex.webID,
          targetUserData.webID,
        ),
      );
    }
  }
  acceptBreedPets(requestRoomObjectId, targetRoomObjectId) {
    let userDataByIndex =
      this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(requestRoomObjectId) ?? null;
    let targetUserData =
      this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(targetRoomObjectId) ?? null;
    if (userDataByIndex != null && targetUserData != null) {
      this.handler?.container?.connection?.send(
        new BreedPetsMessageComposer(
          BreedPetsMessageComposer.STATE_ACCEPT,
          userDataByIndex.webID,
          targetUserData.webID,
        ),
      );
    }
  }
  cancelBreedPets(requestRoomObjectId, targetRoomObjectId) {
    let userDataByIndex =
      this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(requestRoomObjectId) ?? null;
    let targetUserData =
      this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(targetRoomObjectId) ?? null;
    if (userDataByIndex != null && targetUserData != null) {
      this.handler?.container?.connection?.send(
        new BreedPetsMessageComposer(
          BreedPetsMessageComposer.STATE_CANCEL,
          userDataByIndex.webID,
          targetUserData.webID,
        ),
      );
    }
  }
  breedPets(requestRoomObjectId, targetRoomObjectId) {
    let userDataByIndex =
      this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(requestRoomObjectId) ?? null;
    let targetUserData =
      this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(targetRoomObjectId) ?? null;
    if (userDataByIndex != null && targetUserData != null) {
      this.handler?.container?.connection?.send(
        new BreedPetsMessageComposer(BreedPetsMessageComposer.STATE_START, userDataByIndex.webID, targetUserData.webID),
      );
    }
  }
  updateUserView(userId, userName, userType, buttonsSetupRoomIndex, allowNameChange, avatarInfoData) {
    let hasAvatarInfoData = avatarInfoData != null;
    if (
      hasAvatarInfoData &&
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
    if (hasAvatarInfoData) {
      this.removeUseProductViews();
    }
    if (
      this._view == null ||
      this._view.userId !== userId ||
      this._view.userName !== userName ||
      this._view.roomIndex !== buttonsSetupRoomIndex ||
      this._view.userType !== RoomObjectTypeEnum.OBJECT_TYPE_USER ||
      allowNameChange
    ) {
      if (this._view != null) {
        this.removeView(this._view, false);
      }
      if (!this.isGameMode()) {
        if (hasAvatarInfoData) {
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
                    userId,
                    userName,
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
                    userId,
                    userName,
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
                AvatarMenuView.setup(
                  this._cachedAvatarMenu,
                  userId,
                  userName,
                  buttonsSetupRoomIndex,
                  userType,
                  avatarInfoData,
                );
              }
            };
            for (let bubble of this._avatarNameBubbles.getValues())
              if (bubble.userId === userId) {
                this.removeView(bubble, false);
                break;
              }
          }
          this.maybeSetupMenuView(buttonsSetupRoomIndex);
        } else if (!this.handler?.roomEngine?.isDecorateMode) {
          if (this._cachedContextInfoButtonView == null) {
            this._cachedContextInfoButtonView = new AvatarContextInfoButtonView(this);
          }
          this._view = this._cachedContextInfoButtonView;
          let isBlocked = this.handler?.container?.sessionDataManager?.isBlocked(userId) ?? false;
          if ((this.handler?.container?.sessionDataManager?.userId ?? -1) === userId) {
            AvatarContextInfoButtonView.setup(
              this._view,
              userId,
              userName,
              buttonsSetupRoomIndex,
              userType,
              allowNameChange,
              false,
              isBlocked,
            );
            if (this._ownAvatarHighlighted) {
              this.windowManager?.registerHintWindow(AvatarInfoWidget.HINT_WINDOW_AVATAR, this._view.window);
              this.windowManager?.showHint(AvatarInfoWidget.HINT_WINDOW_AVATAR);
              if (!(this.handler?.container?.sessionDataManager?.isNoob ?? false)) {
                this.setAvatarHightlightTimer();
              }
            }
          } else {
            AvatarContextInfoButtonView.setup(
              this._view,
              userId,
              userName,
              buttonsSetupRoomIndex,
              userType,
              allowNameChange,
              true,
              isBlocked,
            );
          }
        }
      }
    } else if (
      (this._view instanceof AvatarMenuView || this._view instanceof OwnAvatarMenuView) &&
      this._view.userName === userName
    ) {
      this.removeView(this._view, false);
    }
  }
  maybeSetupMenuView(roomIndex) {
    if (this._roomEvents?.enabledAchievements()) {
      if (this.wiredContextMenuEvent?.index === roomIndex) {
        this.applyPendingWiredContextMenu();
      }
      return;
    }
    this.setupMenuView(roomIndex);
  }
  setupMenuView(roomIndex) {
    if (this._buttonsSetupRoomIndex === roomIndex && this._buttonsSetup != null) {
      this._buttonsSetup();
      this._buttonsSetupRoomIndex = -1;
      this._buttonsSetup = null;
    }
  }
  isGameMode() {
    return this.handler?.roomEngine?.getActiveRoomIsPlayingGame() ?? false;
  }
  updatePetView(userId, userName, roomIndex, petInfoData) {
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
    if (
      !(
        this._view != null &&
        this._view.userId === userId &&
        this._view.userName === userName &&
        this._view.roomIndex === roomIndex &&
        this._view.userType === RoomObjectTypeEnum.OBJECT_TYPE_PET
      ) &&
      (this._view != null && this.removeView(this._view, false), !this.isGameMode())
    ) {
      this._buttonsSetupRoomIndex = roomIndex;
      if (petInfoData.isOwnPet) {
        let ownPetMenu = (this._cachedOwnPetMenu ??= new OwnPetMenuView(this));
        this._buttonsSetup = () => {
          this._view = ownPetMenu;
          OwnPetMenuView.setup(
            ownPetMenu,
            userId,
            userName,
            roomIndex,
            RoomObjectTypeEnum.OBJECT_TYPE_PET,
            petInfoData,
          );
        };
      } else {
        let petMenu = (this._cachedPetMenu ??= new PetMenuView(this));
        this._buttonsSetup = () => {
          this._view = petMenu;
          PetMenuView.setup(petMenu, userId, userName, roomIndex, RoomObjectTypeEnum.OBJECT_TYPE_PET, petInfoData);
        };
      }
      this.maybeSetupMenuView(roomIndex);
      this.checkUpdateNeed();
    }
  }
  updateRentableBotView(
    userId,
    userName,
    buttonsSetupRoomIndex,
    rentableBotInfoData,
    isSkillListUpdate = false,
    forceOpen = false,
  ) {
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
    let skipMenuSetup = isSkillListUpdate && this._view == null && !forceOpen;
    if (
      forceOpen ||
      (this._view != null && this._view.userId === userId && !isSkillListUpdate) ||
      this._view == null ||
      this._view.userId !== userId ||
      this._view.userName !== userName ||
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
        if (!skipMenuSetup) {
          this._buttonsSetupRoomIndex = buttonsSetupRoomIndex;
          this._buttonsSetup = () => {
            if (this._cachedRentableBotMenu != null) {
              this._view = this._cachedRentableBotMenu;
              RentableBotMenuView.setup(
                this._cachedRentableBotMenu,
                userId,
                userName,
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
      if (this._view instanceof RentableBotMenuView && this._view.userName === userName) {
        this.removeView(this._view, false);
      }
    }
  }
  showUseProductMenu(userData, useProductItem) {
    let bubbleKey = userData.webID.toString();
    if (!this._useProductBubbles.hasKey(bubbleKey)) {
      let useProductView = new UseProductView(this);
      UseProductView.setup(
        useProductView,
        userData.webID,
        userData.name,
        -1,
        RoomObjectTypeEnum.OBJECT_TYPE_PET,
        useProductItem,
      );
      this._useProductBubbles.add(bubbleKey, useProductView);
      this.checkUpdateNeed();
    }
  }
  showBreedPetMenu(userData, useProductItem) {
    let bubbleKey = userData.webID.toString();
    if (!this._breedPetBubbles.hasKey(bubbleKey)) {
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
      this._breedPetBubbles.add(bubbleKey, breedPetView);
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
  acceptBreedingPets(requestRoomObjectId, targetRoomObjectId) {
    if (
      this._breedMonsterPlantsConfirmationView != null &&
      this._breedMonsterPlantsConfirmationView.requestRoomObjectId === requestRoomObjectId &&
      this._breedMonsterPlantsConfirmationView.targetRoomObjectId === targetRoomObjectId
    ) {
      this.removeBreedMonsterPlantsConfirmationView();
    }
  }
  removeBreedPetViewsWithId(objectId) {
    let matchingViews = [];
    for (let view of this._breedPetBubbles.getValues())
      if (view.objectId === objectId || view.requestRoomObjectId === objectId) {
        matchingViews.push(view);
      }
    for (let view of matchingViews) this.removeView(view, false);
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
  updateContextViewLocation(view, time, isGameRoomMode = false) {
    if (view == null || view.disposed) return;
    let contextView = view;
    let messageType = isGameRoomMode
      ? RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_GAME_OBJECT_LOCATION
      : RoomWidgetGetObjectLocationMessage.WIDGET_MESSAGE_GET_OBJECT_LOCATION;
    let objectLocation = this.messageListener?.processWidgetMessage(
      new RoomWidgetGetObjectLocationMessage(messageType, contextView.userId, contextView.userType),
    );
    if (objectLocation != null) {
      view.update(objectLocation.rectangle, objectLocation.screenLocation, time);
    }
  }
  findPetRoomObjectIdByWebId(petWebId) {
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
      let userData =
        roomObjectWithIndex != null
          ? (this.handler?.roomSession?.userDataManager.getUserDataByIndex(roomObjectWithIndex.getId()) ?? null)
          : null;
      if (
        roomObjectWithIndex != null &&
        userData != null &&
        userData.type === RoomObjectTypeEnum.OBJECT_TYPE_PET &&
        userData.webID === petWebId
      )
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
      let userData =
        roomObjectWithIndex != null
          ? (this.handler?.roomSession?.userDataManager.getUserDataByIndex(roomObjectWithIndex.getId()) ?? null)
          : null;
      if (userData != null && userData.webID === userId) return roomObjectWithIndex;
    }
    return null;
  }
  onEffectsChanged = __name(() => {
    if (this._view instanceof OwnAvatarMenuView) {
      this._view.updateButtons();
    }
  }, "onEffectsChanged");
  onRoomObjectAdded = __name((event) => {
    if (event.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER && this.handler?.roomSession != null) {
      let userDataByIndex = this.handler.roomSession.userDataManager.getUserDataByIndex(event.objectId);
      if (userDataByIndex != null && (this.friendList?.getFriendNames().indexOf(userDataByIndex.name) ?? -1) > -1) {
        this.showUserName(userDataByIndex, event.objectId);
      }
    }
  }, "onRoomObjectAdded");
  onRoomObjectRemoved = __name((event) => {
    if (event.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
      for (let bubble of this._avatarNameBubbles.getValues().filter((bubble) => bubble.objectId === event.objectId))
        this.removeView(bubble, false);
      this.removeBreedPetViewsWithId(event.objectId);
      if (
        this._breedMonsterPlantsConfirmationView != null &&
        (event.objectId === this._breedMonsterPlantsConfirmationView.requestRoomObjectId ||
          event.objectId === this._breedMonsterPlantsConfirmationView.targetRoomObjectId)
      ) {
        this.removeBreedMonsterPlantsConfirmationView();
      }
      if (
        this._confirmPetBreedingView != null &&
        (event.objectId === this._confirmPetBreedingView.requestRoomObjectId ||
          event.objectId === this._confirmPetBreedingView.targetRoomObjectId)
      ) {
        this.removeConfirmPetBreedingView();
      }
      if (
        this._useProductConfirmationView != null &&
        (event.objectId === this._useProductConfirmationView.requestObjectId ||
          event.objectId === this._useProductConfirmationView.targetRoomObjectId)
      ) {
        this.removeUseProductConfirmationView();
      }
    }
    if (event.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      if (
        this._useProductConfirmationView != null &&
        this._useProductConfirmationView.requestObjectId === event.objectId
      ) {
        this.removeUseProductConfirmationView();
      }
      this._breedPetsResultView?.roomObjectRemoved(event.objectId);
      for (let bubble of this._useProductBubbles
        .getValues()
        .filter((bubble) => bubble.requestRoomObjectId === event.objectId))
        this.removeView(bubble, false);
    }
  }, "onRoomObjectRemoved");
  onUserClickHandledEvent = __name((wiredContextMenuEvent) => {
    if (!(this.disposed || this.handler?.roomEngine?.getSelectedAvatarId() !== wiredContextMenuEvent.index)) {
      if (this._view instanceof WiredAvatarMenuView && this._view.roomIndex === wiredContextMenuEvent.index) {
        this._buttonsSetup = this.buttonsSetupBeforeWiredMenu;
        this._buttonsSetupRoomIndex = wiredContextMenuEvent.index;
        this.removeView(this._view, false);
      }
      this.wiredContextMenuEvent = wiredContextMenuEvent;
      this.applyPendingWiredContextMenu();
    }
  }, "onUserClickHandledEvent");
  applyPendingWiredContextMenu() {
    let wiredContextMenuEvent = this.wiredContextMenuEvent;
    let buttonsSetup = this._buttonsSetup;
    if (
      wiredContextMenuEvent == null ||
      buttonsSetup == null ||
      this._buttonsSetupRoomIndex !== wiredContextMenuEvent.index
    )
      return;
    this.wiredContextMenuEvent = null;
    if (wiredContextMenuEvent.menu.length === 0) {
      if (wiredContextMenuEvent.openMenu) {
        this.setupMenuView(wiredContextMenuEvent.index);
      } else {
        this._buttonsSetup = null;
        this._buttonsSetupRoomIndex = -1;
      }
      this.checkUpdateNeed();
      return;
    }
    this.setupMenuView(wiredContextMenuEvent.index);
    let view = this._view;
    if (view == null) return;
    let canGoBack =
      wiredContextMenuEvent.openMenu &&
      view !== this._cachedContextInfoButtonView &&
      (!(view instanceof RentableBotMenuView) || view.hasVisibleButtons());
    view.hide(false);
    this._view = null;
    this.buttonsSetupBeforeWiredMenu = buttonsSetup;
    if (this.wiredMenuView == null || this.wiredMenuView.disposed) {
      this.wiredMenuView = new WiredAvatarMenuView(this);
    }
    this.wiredMenuView.initialize(
      view.userName,
      wiredContextMenuEvent.menu,
      (menuItem) => {
        this._roomEvents?.sendContextMenuOptionSelected(true, wiredContextMenuEvent.index, menuItem);
        this.removeView(this._view, false);
        this.checkUpdateNeed();
      },
      canGoBack
        ? () => {
            let buttonsSetupBeforeWiredMenu = this.buttonsSetupBeforeWiredMenu;
            this.removeView(this._view, false);
            buttonsSetupBeforeWiredMenu?.();
            this.checkUpdateNeed();
          }
        : null,
      this.localizations?.getLocalization("wired.context_menu.normal") ?? "",
    );
    this._view = this.wiredMenuView;
    AvatarContextInfoButtonView.setup(
      this._view,
      view.userId,
      view.userName,
      wiredContextMenuEvent.index,
      view.userType,
    );
    this.checkUpdateNeed();
  }
  onWaitingConfirmationAlert = __name((alert, event) => {
    if (
      event.type === WindowEvent.WINDOW_EVENT_CANCEL &&
      this._waitingBreedTargetRoomObjectId !== -1 &&
      this._waitingBreedTargetRoomObjectId !== -1
    ) {
      this.cancelBreedPets(this._waitingBreedRequestRoomObjectId, this._waitingBreedTargetRoomObjectId);
    }
    alert.dispose();
    this.removeBreedingPetsWaitingConfirmationAlert();
  }, "onWaitingConfirmationAlert");
  onBreedingAlert = __name((alert, event) => {
    if (event.type === WindowEvent.WINDOW_EVENT_OK || event.type === WindowEvent.WINDOW_EVENT_CANCEL) {
      alert.dispose();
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
  onAvatarHighlightTimerEvent = __name((event) => {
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
