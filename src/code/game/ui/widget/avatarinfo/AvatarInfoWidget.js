var AvatarInfoWidget = class AvatarInfoWidget extends RoomWidgetBase {
  constructor(t, r, a, s, o, d, c, f) {
    super(t, r, a, o);
    this._configuration = s;
    this._component = d;
    this._catalog = c;
    this._roomEvents = f;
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
  set isAvatarDancing(t) {
    this._isAvatarDancing = t;
  }
  set isDancing(t) {
    this._isDancing = t;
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
    let t = this.findCurrentUserRoomObject()?.getModel()?.getNumber(RoomObjectVariableEnum.AVATAR_EFFECT) ?? 0;
    return (
      this.ownAvatarPosture === AvatarAction.POSTURE_SWIM ||
      t === AvatarInfoWidget.EFFECT_TYPE_SHALLOW_WATER ||
      t === AvatarInfoWidget.EFFECT_TYPE_DEEP_WATER ||
      t === AvatarInfoWidget.EFFECT_TYPE_SWIMMING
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
    let r = this.handler?.roomSession;
    if (r != null) {
      r.isUserDecorating = t;
      if (t) {
        let a = this.handler?.container?.sessionDataManager?.userId ?? 0;
        let s = this.handler?.container?.sessionDataManager?.userName ?? "";
        let o = r.ownUserRoomId;
        if (this._decorateModeView == null) {
          this._decorateModeView = new DecorateModeView(this, a, s, o);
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
  registerUpdateEvents(t) {
    super.registerUpdateEvents(t);
    t?.addEventListener?.(RoomWidgetRentableBotForceOpenContextMenuEvent.OPEN, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetRentableBotSkillListUpdateEvent.SKILL_LIST, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetRentableBotInfoUpdateEvent.RENTABLE_BOT, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetAvatarInfoEvent.AVATAR_INFO, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetUserInfoUpdateEvent.OWN_USER, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetUserInfoUpdateEvent.PEER, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetUserInfoUpdateEvent.BOT, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetPetInfoUpdateEvent.PET_INFO, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetFurniInfoUpdateEvent.FURNI, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetUserDataUpdateEvent.USER_DATA_UPDATED, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetRoomObjectNameEvent.OBJECT_NAME, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OVER, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OUT, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetPetStatusUpdateEvent.PET_STATUS_UPDATE, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetPetLevelUpdateEvent.PET_LEVEL_UPDATE, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetPetBreedingEvent.PET_BREEDING, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetPetBreedingResultEvent.PET_BREEDING_RESULT, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetInventoryUpdatedMessage.INVENTORY_UPDATED, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetConfirmPetBreedingEvent.CONFIRM_PET_BREEDING, this.updateEventHandler);
    t?.addEventListener?.(RoomWidgetConfirmPetBreedingResultEvent.CONFIRM_PET_BREEDING_RESULT, this.updateEventHandler);
  }
  unregisterUpdateEvents(t) {
    t?.removeEventListener?.(RoomWidgetRentableBotForceOpenContextMenuEvent.OPEN, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetRentableBotSkillListUpdateEvent.SKILL_LIST, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetRentableBotInfoUpdateEvent.RENTABLE_BOT, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetAvatarInfoEvent.AVATAR_INFO, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.OWN_USER, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.PEER, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetUserInfoUpdateEvent.BOT, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetPetInfoUpdateEvent.PET_INFO, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetFurniInfoUpdateEvent.FURNI, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetUserDataUpdateEvent.USER_DATA_UPDATED, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetRoomObjectNameEvent.OBJECT_NAME, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OVER, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_ROLL_OUT, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetPetStatusUpdateEvent.PET_STATUS_UPDATE, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetPetLevelUpdateEvent.PET_LEVEL_UPDATE, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetPetBreedingEvent.PET_BREEDING, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetPetBreedingResultEvent.PET_BREEDING_RESULT, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetInventoryUpdatedMessage.INVENTORY_UPDATED, this.updateEventHandler);
    t?.removeEventListener?.(RoomWidgetConfirmPetBreedingEvent.CONFIRM_PET_BREEDING, this.updateEventHandler);
    t?.removeEventListener?.(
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
        let a = this.handler?.roomEngine?.activeRoomId ?? 0;
        let s = this.handler?.container?.roomSessionManager?.getSession(a) ?? null;
        let o = s?.userDataManager.getRentableBotUserData(r.webID) ?? null;
        if (s == null || o == null) return;
        if (o.botSkillData != null) {
          this._rentableBotInfoData.cloneAndSetSkillsWithCommands(o.botSkillData);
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
          let a = this.handler?.roomEngine?.activeRoomId ?? 0;
          let s = this.handler?.container?.roomEngine ?? null;
          let d =
            (this.handler?.container?.roomSessionManager?.getSession(a) ?? null)?.userDataManager.getUserDataByType(
              r.botId,
              RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT,
            ) ?? null;
          if (s != null && d != null) {
            this.messageListener?.processWidgetMessage(
              new RoomWidgetRoomObjectMessage(
                RoomWidgetRoomObjectMessage.GET_OBJECT_INFO,
                d.roomObjectId,
                RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
              ),
            );
            s.selectAvatar(a, d.roomObjectId);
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
        let a = this.findPetRoomObjectIdByWebId(r.ownPetId);
        let s = this.findPetRoomObjectIdByWebId(r.otherPetId);
        switch (r.state) {
          case RoomWidgetPetBreedingEvent.TYPE_START:
            this.showBreedMonsterPlantsConfirmationView(a, s, false);
            break;
          case RoomWidgetPetBreedingEvent.TYPE_CANCEL:
            this.cancelBreedingPets(a, s);
            break;
          case RoomWidgetPetBreedingEvent.TYPE_ACCEPT:
            this.onBreedingPetsAccepted(a, s);
            break;
          case RoomWidgetPetBreedingEvent.TYPE_REQUEST:
            this.showBreedMonsterPlantsConfirmationView(a, s, true);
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
        let a = new BreedPetsResultData();
        a.populate(r.resultData);
        let s = new BreedPetsResultData();
        s.populate(r.resultData2);
        this.showBreedPetsResultView(a, s);
        break;
      }
    }
    this.checkUpdateNeed();
  }, "updateEventHandler");
  close() {
    this.removeView(this._view, false);
  }
  removeView(t, r) {
    if (t != null) {
      this._ownAvatarHighlighted = false;
      this.removeAvatarHighlightTimer();
      if (t instanceof WiredAvatarMenuView) {
        this._ra92b77b915b24d = null;
      }
      if (this._hideViewsOnRemove || t instanceof WiredAvatarMenuView) {
        t.hide(r);
      } else {
        t.dispose();
      }
      if (t === this._view) {
        this._view = null;
      }
      if (t instanceof UserNameView) {
        this._avatarNameBubbles.remove(t.userName);
        t.dispose();
      } else {
        if (t instanceof UseProductView) {
          this._useProductBubbles.remove(String(t.userId));
          t.dispose();
        } else {
          if (t instanceof BreedPetView) {
            this._breedPetBubbles.remove(String(t.userId));
            t.dispose();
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
    let t = this.handler?.container?.sessionDataManager?.userId ?? -1;
    let r = t >= 0 ? (this.handler?.roomSession?.userDataManager.getUserData(t) ?? null) : null;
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
      let a = this.handler?.roomSession?.userDataManager.getUserDataByIndex(r.id) ?? null;
      if (a != null) {
        this.showUseProductMenu(a, r);
      }
    }
  }
  showBreedPetMenuForItems(t) {
    this.removeBreedPetViews();
    this.removeUseProductConfirmationView();
    this.removeBreedMonsterPlantsConfirmationView();
    for (let r of t) {
      let a = this.handler?.roomSession?.userDataManager.getUserDataByIndex(r.id) ?? null;
      if (a != null) {
        this.showBreedPetMenu(a, r);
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
    let r = this.handler?.roomEngine?.getRoomObject(
      this.handler.roomSession?.roomId ?? 0,
      t,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
    );
    if (r == null) return false;
    let a = r.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_WIRED_TRANSPARENCY) ?? NaN;
    return Number.isNaN(a) || a < 100;
  }
  showUserName(t, r) {
    if (!this._avatarNameBubbles.hasKey(t.name) && this._rb96376ed09d9e7(r)) {
      let a = new UserNameView(this);
      UserNameView.setup(
        a,
        t.webID,
        t.name,
        -1,
        RoomObjectTypeEnum.OBJECT_TYPE_USER,
        r,
        UserNameView.DEFAULT_BG_COLOR,
        UserNameView.DEFAULT_FADE_DELAY_MS,
        t.isBlocked,
      );
      this._avatarNameBubbles.add(t.name, a);
      this.checkUpdateNeed();
    }
  }
  showUseProductConfirmation(t, r, a) {
    if (this._useProductConfirmationView == null) {
      this._useProductConfirmationView = new UseProductConfirmationView(this);
    }
    this._useProductConfirmationView.open(t, r, a);
  }
  showBreedingPetsWaitingConfirmationAlert(t, r) {
    this.removeBreedingPetsWaitingConfirmationAlert();
    this._breedingConfirmationAlert =
      this.windowManager?.confirm(
        "${breedpets.confirmation.notification.title}",
        "${breedpets.confirmation.notification.text}",
        0,
        this.onWaitingConfirmationAlert,
      ) ?? null;
    this._waitingBreedRequestRoomObjectId = t;
    this._waitingBreedTargetRoomObjectId = r;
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
  removeBreedPetsResultView(t) {
    if (t === this._breedPetsResultView) {
      t.dispose();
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
    let a = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(t) ?? null;
    let s = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(r) ?? null;
    if (a != null && s != null) {
      this.handler?.container?.connection?.send(
        new BreedPetsMessageComposer(BreedPetsMessageComposer.STATE_CANCEL, a.webID, s.webID),
      );
    }
  }
  acceptBreedPets(t, r) {
    let a = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(t) ?? null;
    let s = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(r) ?? null;
    if (a != null && s != null) {
      this.handler?.container?.connection?.send(
        new BreedPetsMessageComposer(BreedPetsMessageComposer.STATE_ACCEPT, a.webID, s.webID),
      );
    }
  }
  cancelBreedPets(t, r) {
    let a = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(t) ?? null;
    let s = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(r) ?? null;
    if (a != null && s != null) {
      this.handler?.container?.connection?.send(
        new BreedPetsMessageComposer(BreedPetsMessageComposer.STATE_CANCEL, a.webID, s.webID),
      );
    }
  }
  breedPets(t, r) {
    let a = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(t) ?? null;
    let s = this.handler?.container?.roomSession?.userDataManager.getUserDataByIndex(r) ?? null;
    if (a != null && s != null) {
      this.handler?.container?.connection?.send(
        new BreedPetsMessageComposer(BreedPetsMessageComposer.STATE_START, a.webID, s.webID),
      );
    }
  }
  updateUserView(t, r, a, s, o, d) {
    let c = d != null;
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
      this._view.roomIndex !== s ||
      this._view.userType !== RoomObjectTypeEnum.OBJECT_TYPE_USER ||
      o
    ) {
      if (this._view != null) {
        this.removeView(this._view, false);
      }
      if (!this.isGameMode()) {
        if (c) {
          this._buttonsSetupRoomIndex = s;
          this._buttonsSetup = null;
          if (d.isOwnUser) {
            if (this.isUserDecorating) return;
            if (RoomEnterEffect.isRunning()) {
              if (this._cachedNewUserHelpView == null) {
                this._cachedNewUserHelpView = new NewUserHelpView(this);
              }
              this._buttonsSetup = () => {
                if (this._cachedNewUserHelpView != null) {
                  this._view = this._cachedNewUserHelpView;
                  NewUserHelpView.setup(this._cachedNewUserHelpView, t, r, s, RoomObjectTypeEnum.OBJECT_TYPE_USER);
                }
              };
            } else {
              if (this._cachedOwnAvatarMenu == null) {
                this._cachedOwnAvatarMenu = new OwnAvatarMenuView(this);
              }
              this._buttonsSetup = () => {
                if (!(this._cachedOwnAvatarMenu == null || d == null)) {
                  this._view = this._cachedOwnAvatarMenu;
                  OwnAvatarMenuView.setup(this._cachedOwnAvatarMenu, t, r, s, RoomObjectTypeEnum.OBJECT_TYPE_USER, d);
                }
              };
            }
          } else {
            if (this._cachedAvatarMenu == null) {
              this._cachedAvatarMenu = new AvatarMenuView(this);
            }
            this._buttonsSetup = () => {
              if (!(this._cachedAvatarMenu == null || d == null)) {
                this._view = this._cachedAvatarMenu;
                AvatarMenuView.setup(this._cachedAvatarMenu, t, r, s, a, d);
              }
            };
            for (let f of this._avatarNameBubbles.getValues())
              if (f.userId === t) {
                this.removeView(f, false);
                break;
              }
          }
          this.maybeSetupMenuView(s);
        } else if (!this.handler?.roomEngine?.isDecorateMode) {
          if (this._cachedContextInfoButtonView == null) {
            this._cachedContextInfoButtonView = new AvatarContextInfoButtonView(this);
          }
          this._view = this._cachedContextInfoButtonView;
          let f = this.handler?.container?.sessionDataManager?.isBlocked(t) ?? false;
          if ((this.handler?.container?.sessionDataManager?.userId ?? -1) === t) {
            AvatarContextInfoButtonView.setup(this._view, t, r, s, a, o, false, f);
            if (this._ownAvatarHighlighted) {
              this.windowManager?.registerHintWindow(AvatarInfoWidget.HINT_WINDOW_AVATAR, this._view.window);
              this.windowManager?.showHint(AvatarInfoWidget.HINT_WINDOW_AVATAR);
              if (!(this.handler?.container?.sessionDataManager?.isNoob ?? false)) {
                this.setAvatarHightlightTimer();
              }
            }
          } else {
            AvatarContextInfoButtonView.setup(this._view, t, r, s, a, o, true, f);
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
  updatePetView(t, r, a, s) {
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
        (s.isOwnPet
          ? (this._cachedOwnPetMenu == null && (this._cachedOwnPetMenu = new OwnPetMenuView(this)),
            (this._view = this._cachedOwnPetMenu),
            OwnPetMenuView.setup(this._cachedOwnPetMenu, t, r, a, RoomObjectTypeEnum.OBJECT_TYPE_PET, s))
          : (this._cachedPetMenu == null && (this._cachedPetMenu = new PetMenuView(this)),
            (this._view = this._cachedPetMenu),
            PetMenuView.setup(this._cachedPetMenu, t, r, a, RoomObjectTypeEnum.OBJECT_TYPE_PET, s)),
        this.checkUpdateNeed()));
  }
  updateRentableBotView(t, r, a, s, o = false, d = false) {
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
      this._view.roomIndex !== a ||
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
          this._buttonsSetupRoomIndex = a;
          this._buttonsSetup = () => {
            if (this._cachedRentableBotMenu != null) {
              this._view = this._cachedRentableBotMenu;
              RentableBotMenuView.setup(
                this._cachedRentableBotMenu,
                t,
                r,
                a,
                RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT,
                s,
              );
            }
          };
          this.maybeSetupMenuView(a);
          this.checkUpdateNeed();
        }
      }
    } else {
      if (this._view instanceof RentableBotMenuView && this._view.userName === r) {
        this.removeView(this._view, false);
      }
    }
  }
  showUseProductMenu(t, r) {
    let a = t.webID.toString();
    if (!this._useProductBubbles.hasKey(a)) {
      let s = new UseProductView(this);
      UseProductView.setup(s, t.webID, t.name, -1, RoomObjectTypeEnum.OBJECT_TYPE_PET, r);
      this._useProductBubbles.add(a, s);
      this.checkUpdateNeed();
    }
  }
  showBreedPetMenu(t, r) {
    let a = t.webID.toString();
    if (!this._breedPetBubbles.hasKey(a)) {
      let s = new BreedPetView(this);
      BreedPetView.setup(s, t.webID, t.name, -1, RoomObjectTypeEnum.OBJECT_TYPE_PET, r, t.canBreed);
      this._breedPetBubbles.add(a, s);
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
    let r = this.handler?.roomEngine?.activeRoomId ?? this.handler?.roomSession?.roomId ?? 0;
    let a = this.handler?.roomEngine?.getRoomObjectCount(r, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? 0;
    for (let s = 0; s < a; s++) {
      let o =
        this.handler?.roomEngine?.getRoomObjectWithIndex(r, s, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null;
      let d = o != null ? (this.handler?.roomSession?.userDataManager.getUserDataByIndex(o.getId()) ?? null) : null;
      if (o != null && d != null && d.type === RoomObjectTypeEnum.OBJECT_TYPE_PET && d.webID === t) return o.getId();
    }
    return -1;
  }
  findCurrentUserRoomObject() {
    let t = this.handler?.container?.sessionDataManager?.userId ?? -1;
    let r = this.handler?.roomEngine?.activeRoomId ?? this.handler?.roomSession?.roomId ?? 0;
    let a = this.handler?.roomEngine?.getRoomObjectCount(r, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? 0;
    for (let s = 0; s < a; s++) {
      let o =
        this.handler?.roomEngine?.getRoomObjectWithIndex(r, s, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null;
      let d = o != null ? (this.handler?.roomSession?.userDataManager.getUserDataByIndex(o.getId()) ?? null) : null;
      if (d != null && d.webID === t) return o;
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
      let r = this.handler.roomSession.userDataManager.getUserDataByIndex(t.objectId);
      if (r != null && (this.friendList?.getFriendNames().indexOf(r.name) ?? -1) > -1) {
        this.showUserName(r, t.objectId);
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
  onUserClickHandledEvent = __name((t) => {
    if (!(this.disposed || this.handler?.roomEngine?.getSelectedAvatarId() !== t.index)) {
      if (this._view instanceof WiredAvatarMenuView && this._view.roomIndex === t.index) {
        this._buttonsSetup = this._ra92b77b915b24d;
        this._buttonsSetupRoomIndex = t.index;
        this.removeView(this._view, false);
      }
      this._r43c33017e0df21 = t;
      this._rbbb52067225a82();
    }
  }, "onUserClickHandledEvent");
  _rbbb52067225a82() {
    let t = this._r43c33017e0df21;
    let r = this._buttonsSetup;
    if (t == null || r == null || this._buttonsSetupRoomIndex !== t.index) return;
    this._r43c33017e0df21 = null;
    if (t.menu.length === 0) {
      if (t.openMenu) {
        this.setupMenuView(t.index);
      } else {
        this._buttonsSetup = null;
        this._buttonsSetupRoomIndex = -1;
      }
      this.checkUpdateNeed();
      return;
    }
    this.setupMenuView(t.index);
    let a = this._view;
    if (a == null) return;
    let s =
      t.openMenu &&
      a !== this._cachedContextInfoButtonView &&
      (!(a instanceof RentableBotMenuView) || a._rc7622869ff6dc1());
    a.hide(false);
    this._view = null;
    this._ra92b77b915b24d = r;
    if (this._r37bcc5e93a3469 == null || this._r37bcc5e93a3469.disposed) {
      this._r37bcc5e93a3469 = new WiredAvatarMenuView(this);
    }
    this._r37bcc5e93a3469.initialize(
      a.userName,
      t.menu,
      (o) => {
        this._roomEvents?._r245e8ba13f7abd(true, t.index, o);
        this.removeView(this._view, false);
        this.checkUpdateNeed();
      },
      s
        ? () => {
            let o = this._ra92b77b915b24d;
            this.removeView(this._view, false);
            o?.();
            this.checkUpdateNeed();
          }
        : null,
      this.localizations?.getLocalization("wired.context_menu.normal") ?? "",
    );
    this._view = this._r37bcc5e93a3469;
    AvatarContextInfoButtonView.setup(this._view, a.userId, a.userName, t.index, a.userType);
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
