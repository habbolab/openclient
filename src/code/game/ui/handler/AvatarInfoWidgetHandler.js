var AvatarInfoWidgetHandler = class {
  static {
    __name(this, "AvatarInfoWidgetHandler");
  }
  _disposed = false;
  _container = null;
  _widget = null;
  _furniListUpdateEvent = null;
  _customUserNotificationEvent = null;
  get disposed() {
    return this._disposed;
  }
  set widget(widget) {
    this._widget = widget;
  }
  get type() {
    return RoomWidgetEnum.AVATAR_INFO;
  }
  get container() {
    return this._container;
  }
  _rbaf5374a35a1ec(userId) {
    let roomSession = this.roomSession;
    if (!roomSession?.isGuildRoom) return false;
    let userDataByIndex = roomSession.userDataManager.getUserDataByIndex(roomSession.ownUserRoomId);
    let userData = roomSession.userDataManager.getUserData(userId);
    return (
      userDataByIndex != null &&
      userData != null &&
      userDataByIndex.webID !== userData.webID &&
      !userData.isBlocked &&
      userData._r4bf070f206f77c === UserMessageData._rfab19b1ad74680 &&
      (userDataByIndex._r4bf070f206f77c === UserMessageData._read5a1b42a25bf ||
        userDataByIndex._r4bf070f206f77c === UserMessageData._r094155ca4c5f55)
    );
  }
  get roomEngine() {
    return this._container?.roomEngine ?? null;
  }
  get roomSession() {
    return this._container?.roomSession ?? null;
  }
  get friendList() {
    return this._container?.friendList ?? null;
  }
  dispose() {
    if (!this._disposed) {
      if (this._customUserNotificationEvent != null && this._container?.connection != null) {
        this._container.connection.removeMessageEvent?.(this._customUserNotificationEvent);
      }
      this.container = null;
      this._widget = null;
      this._furniListUpdateEvent?.dispose();
      this._furniListUpdateEvent = null;
      this._customUserNotificationEvent = null;
      this._disposed = true;
    }
  }
  set container(container) {
    if (this._container?.toolbar?.events != null) {
      this._container.toolbar.events.removeEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onToolbarClicked);
    }
    if (this._container?.sessionDataManager?.events != null) {
      this._container.sessionDataManager.events.removeEventListener?.(
        UserNameUpdateEvent.NAME_UPDATE,
        this.onUserNameUpdate,
      );
    }
    if (this._container?.roomSessionManager?.events != null) {
      this._container.roomSessionManager.events.removeEventListener?.(
        RoomSessionPetStatusUpdateEvent.PET_STATUS_UPDATE,
        this.onPetStatusUpdate,
      );
      this._container.roomSessionManager.events.removeEventListener?.(
        RoomSessionPetLevelUpdateEvent.PET_LEVEL_UPDATE,
        this.onPetLevelUpdate,
      );
      this._container.roomSessionManager.events.removeEventListener?.(
        RoomSessionNestBreedingSuccessEvent.NEST_BREEDING_SUCCESS,
        this.onNestBreedingSuccessEvent,
      );
    }
    if (this._container?.connection != null && this._furniListUpdateEvent != null) {
      this._container.connection.removeMessageEvent?.(this._furniListUpdateEvent);
    }
    if (this._container?.connection != null && this._customUserNotificationEvent != null) {
      this._container.connection.removeMessageEvent?.(this._customUserNotificationEvent);
    }
    this._container = container;
    if (container != null) {
      if (this._furniListUpdateEvent == null) {
        this._furniListUpdateEvent = new FurniListAddOrUpdateEvent(this.onFurniListUpdated);
      }
      if (this._customUserNotificationEvent == null) {
        this._customUserNotificationEvent = new CustomUserNotificationMessageEvent(
          this.onCustomUserNotificationMessage,
        );
      }
      container.toolbar?.events?.addEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onToolbarClicked);
      container.sessionDataManager?.events?.addEventListener?.(UserNameUpdateEvent.NAME_UPDATE, this.onUserNameUpdate);
      container.roomSessionManager?.events?.addEventListener?.(
        RoomSessionPetStatusUpdateEvent.PET_STATUS_UPDATE,
        this.onPetStatusUpdate,
      );
      container.roomSessionManager?.events?.addEventListener?.(
        RoomSessionPetLevelUpdateEvent.PET_LEVEL_UPDATE,
        this.onPetLevelUpdate,
      );
      container.roomSessionManager?.events?.addEventListener?.(
        RoomSessionNestBreedingSuccessEvent.NEST_BREEDING_SUCCESS,
        this.onNestBreedingSuccessEvent,
      );
      if (container.connection != null) {
        container.connection.addMessageEvent?.(this._furniListUpdateEvent);
        container.connection.addMessageEvent?.(this._customUserNotificationEvent);
      }
    }
  }
  getWidgetMessages() {
    return [
      RoomWidgetRoomObjectMessage.GET_OWN_CHARACTER_INFO,
      RoomWidgetUserActionMessage.START_NAME_CHANGE,
      RoomWidgetUserActionMessage.REQUEST_PET_UPDATE,
      RoomWidgetUseProductMessage.PET_PRODUCT,
      RoomWidgetUserActionMessage.REQUEST_BREED_PET,
      RoomWidgetUserActionMessage.HARVEST_PET,
      RoomWidgetUserActionMessage.REVIVE_PET,
      RoomWidgetUserActionMessage.COMPOST_PLANT,
    ];
  }
  getProcessedEvents() {
    return [
      RoomSessionUserDataUpdateEvent.USER_DATA_UPDATED,
      RoomSessionDanceEvent.DANCE,
      RoomEngineUseProductEvent.USE_PRODUCT_FROM_INVENTORY,
      RoomEngineUseProductEvent.USE_PRODUCT_FROM_ROOM,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage == null || this._container == null) return null;
    let userId = (roomWidgetMessage instanceof RoomWidgetUserActionMessage ? roomWidgetMessage : null)?.userId ?? 0;
    switch (roomWidgetMessage.type) {
      case RoomWidgetRoomObjectMessage.GET_OWN_CHARACTER_INFO:
        this.dispatchOwnAvatarInfo();
        break;
      case RoomWidgetUserActionMessage.START_NAME_CHANGE:
        this._container.habboHelp?.startNameChange();
        break;
      case RoomWidgetUserActionMessage.REQUEST_PET_UPDATE:
        if (this._widget != null) {
          this._widget.isDancing = false;
        }
        break;
      case RoomWidgetUseProductMessage.PET_PRODUCT: {
        if (!(roomWidgetMessage instanceof RoomWidgetUseProductMessage)) break;
        let useProductMessage = roomWidgetMessage;
        this._container.roomSession?.useProductForPet(useProductMessage.roomObjectId, useProductMessage.petId);
        break;
      }
      case RoomWidgetUserActionMessage.HARVEST_PET:
        this._container.roomSession?.harvestPet(userId);
        break;
      case RoomWidgetUserActionMessage.COMPOST_PLANT: {
        let localization =
          this._container.localization?.getLocalization("monsterplant.confirm.title.compost") ??
          "${monsterplant.confirm.title.compost}";
        let confirmMessage =
          this._container.localization?.getLocalization("monsterplant.confirm.desc.compost") ??
          "${monsterplant.confirm.desc.compost}";
        this._widget?.windowManager?.confirm(localization, confirmMessage, 0, (confirmWindow, windowEvent) => {
          confirmWindow.dispose();
          if (windowEvent.type === WindowEvent.WINDOW_EVENT_OK) {
            this._container?.roomSession?.compostPlant(userId);
          }
        });
        break;
      }
      case RoomWidgetUserActionMessage.REQUEST_BREED_PET:
        this.requestBreedMenu(userId);
        break;
    }
    return null;
  }
  processEvent(event) {
    switch (event.type) {
      case RoomSessionUserDataUpdateEvent.USER_DATA_UPDATED: {
        let dataUpdateEvent = event;
        for (let addedUser of dataUpdateEvent.addedUsers)
          if (this._container?.sessionDataManager?.isBlocked?.(addedUser.webID)) {
            this._container.roomSession?.userDataManager.markAsBlocked(addedUser.roomObjectId);
          }
        this._container?.events?.dispatchEvent?.(new RoomWidgetUserDataUpdateEvent());
        for (let addedUser of dataUpdateEvent.addedUsers)
          if ((this.friendList?.getFriendNames().indexOf(addedUser.name) ?? -1) > -1) {
            this._widget?.showUserName(addedUser, addedUser.roomObjectId);
          }
        break;
      }
      case RoomSessionDanceEvent.DANCE: {
        let danceEvent = event;
        let userData =
          this._container?.roomSession?.userDataManager.getUserData(
            this._container?.sessionDataManager?.userId ?? -1,
          ) ?? null;
        if (userData != null && danceEvent.userId === userData.roomObjectId && this._widget != null) {
          this._widget.isAvatarDancing = danceEvent.danceStyle !== 0;
        }
        break;
      }
      case RoomEngineUseProductEvent.USE_PRODUCT_FROM_INVENTORY: {
        let useProductEvent = event;
        this.handleUseProductMenuRequestInventoryItem(
          useProductEvent.inventoryStripId,
          useProductEvent.furnitureTypeId,
        );
        break;
      }
      case RoomEngineUseProductEvent.USE_PRODUCT_FROM_ROOM:
        this.handleUseProductMenuRequestRoomObject(event.objectId);
        break;
    }
  }
  update() {}
  getFurniData(roomObject) {
    if (roomObject == null) return null;
    let furnitureTypeId = Math.trunc(roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? -1);
    return this._container?.sessionDataManager?.getFloorItemData(furnitureTypeId) ?? null;
  }
  dispatchOwnAvatarInfo() {
    let userId = this._container?.sessionDataManager?.userId ?? -1;
    let userName = this._container?.sessionDataManager?.userName ?? "";
    let nameChangeAllowed = this._container?.sessionDataManager?.nameChangeAllowed ?? false;
    let ownUserData = userId >= 0 ? (this._container?.roomSession?.userDataManager.getUserData(userId) ?? null) : null;
    if (ownUserData != null) {
      this._container?.events?.dispatchEvent?.(
        new RoomWidgetAvatarInfoEvent(userId, userName, ownUserData.type, ownUserData.roomObjectId, nameChangeAllowed),
      );
    }
  }
  requestBreedMenu(petWebId) {
    if (this._container?.roomSession == null || this._container.roomEngine == null) return;
    let userDataByType = this._container.roomSession.userDataManager.getUserDataByType(
      petWebId,
      RoomObjectTypeEnum.OBJECT_TYPE_PET,
    );
    if (userDataByType == null) return;
    let figureParts = userDataByType.figure.split(" ");
    let petType = Number.parseInt(figureParts[0] ?? "-1", 10);
    this.activateBreedMenuForPets(
      this._container.roomSession.roomId,
      petWebId,
      petType,
      userDataByType.roomObjectId,
      this._container.sessionDataManager?.userId ?? -1,
    );
  }
  handleUseProductMenuRequestInventoryItem(inventoryStripId, furnitureTypeId) {
    if (this._container?.roomSession == null || this._container.roomEngine == null) return;
    let floorItemData = this._container.sessionDataManager?.getFloorItemData(furnitureTypeId) ?? null;
    if (floorItemData == null) return;
    let customParamParts = floorItemData.customParams.split(" ");
    let petType = Number.parseInt(customParamParts[0] ?? "-1", 10);
    if (petType !== -1) {
      this.activateUseProductMenuForPets(
        this._container.roomSession.roomId,
        furnitureTypeId,
        petType,
        floorItemData.category,
        this._container.sessionDataManager?.userId ?? -1,
        inventoryStripId,
      );
    }
  }
  handleUseProductMenuRequestRoomObject(event) {
    if (this._container?.roomSession == null || this._container.roomEngine == null) return;
    let roomId = this._container.roomSession.roomId;
    let roomObject = this._container.roomEngine.getRoomObject(
      roomId,
      event,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
    );
    if (roomObject == null || !this._container.isOwnerOfFurniture(roomObject)) return;
    let furniData = this.getFurniData(roomObject);
    if (furniData == null) return;
    let customParamParts = furniData.customParams.split(" ");
    let petType = Number.parseInt(customParamParts[0] ?? "-1", 10);
    if (petType !== -1) {
      this.activateUseProductMenuForPets(
        roomId,
        event,
        petType,
        furniData.category,
        this._container.getFurnitureOwnerId(roomObject),
      );
    }
  }
  activateUseProductMenuForPets(
    roomId,
    requestRoomObjectId,
    petType,
    furniCategory,
    ownerId,
    requestInventoryStripId = -1,
  ) {
    let useProductItems = [];
    let roomObjectCount =
      this._container?.roomEngine?.getRoomObjectCount(roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? 0;
    let petLevelThreshold = 7;
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex =
        this._container?.roomEngine?.getRoomObjectWithIndex(roomId, i, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ??
        null;
      let petUserData =
        roomObjectWithIndex != null
          ? (this._container?.roomSession?.userDataManager.getUserDataByIndex(roomObjectWithIndex.getId()) ?? null)
          : null;
      if (petUserData == null || petUserData.type !== RoomObjectTypeEnum.OBJECT_TYPE_PET) continue;
      let replace = false;
      if (petUserData.ownerId !== ownerId) continue;
      if (petUserData.hasSaddle && furniCategory === FurniCategory.PET_SADDLE) {
        replace = true;
      }
      let figureParts = petUserData.figure.split(" ");
      if (Number.parseInt(figureParts[0] ?? "-1", 10) === petType) {
        if (!(
          (furniCategory === FurniCategory.MONSTERPLANT_REVIVAL && !petUserData.canRevive) ||
          (furniCategory === FurniCategory.MONSTERPLANT_REBREED &&
            (petUserData.petLevel < petLevelThreshold || petUserData.canRevive || petUserData.canBreed)) ||
          (furniCategory === FurniCategory.MONSTERPLANT_FERTILIZE &&
            (petUserData.petLevel >= petLevelThreshold || petUserData.canRevive))
        )) {
          useProductItems.push(
            new UseProductItem(
              petUserData.roomObjectId,
              RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
              petUserData.name,
              requestRoomObjectId,
              roomObjectWithIndex.getId(),
              requestInventoryStripId,
              replace,
            ),
          );
        }
      }
    }
    this._widget?.showUseProductMenuForItems(useProductItems);
  }
  activateBreedMenuForPets(roomId, petWebId, petType, excludedRoomObjectId, ownUserId) {
    let breedItems = [];
    let roomObjectCount =
      this._container?.roomEngine?.getRoomObjectCount(roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? 0;
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex =
        this._container?.roomEngine?.getRoomObjectWithIndex(roomId, i, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ??
        null;
      let petUserData =
        roomObjectWithIndex != null
          ? (this._container?.roomSession?.userDataManager.getUserDataByIndex(roomObjectWithIndex.getId()) ?? null)
          : null;
      if (
        petUserData == null ||
        petUserData.type !== RoomObjectTypeEnum.OBJECT_TYPE_PET ||
        !petUserData.canBreed ||
        (!petUserData.hasBreedingPermission && petUserData.ownerId !== ownUserId) ||
        (this._container?.roomSession?.userDataManager.getUserData(petUserData.ownerId) ?? null) == null
      )
        continue;
      let figureParts = petUserData.figure.split(" ");
      if (
        Number.parseInt(figureParts[0] ?? "-1", 10) === petType &&
        petUserData.roomObjectId !== excludedRoomObjectId
      ) {
        breedItems.push(
          new UseProductItem(
            petUserData.roomObjectId,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
            petUserData.name,
            excludedRoomObjectId,
            roomObjectWithIndex.getId(),
          ),
        );
      }
    }
    this._widget?.showBreedPetMenuForItems(breedItems);
  }
  findPetWithWebId(webId) {
    let roomId = this._container?.roomSession?.roomId ?? 0;
    let roomObjectCount =
      this._container?.roomEngine?.getRoomObjectCount(roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? 0;
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex =
        this._container?.roomEngine?.getRoomObjectWithIndex(roomId, i, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ??
        null;
      let petUserData =
        roomObjectWithIndex != null
          ? (this._container?.roomSession?.userDataManager.getUserDataByIndex(roomObjectWithIndex.getId()) ?? null)
          : null;
      if (petUserData != null && petUserData.type === RoomObjectTypeEnum.OBJECT_TYPE_PET && petUserData.webID === webId)
        return petUserData;
    }
    return null;
  }
  onFurniListUpdated = __name((event) => {
    this._container?.events?.dispatchEvent?.(
      new RoomWidgetInventoryUpdatedMessage(RoomWidgetInventoryUpdatedMessage.INVENTORY_UPDATED),
    );
  }, "onFurniListUpdated");
  onToolbarClicked = __name((event) => {
    if (event.iconId === HabboToolbarIconEnum.MEMENU) {
      if (this._container?.config?.getBoolean("simple.memenu.enabled")) {
        this._widget?.selectOwnAvatar();
      } else {
        this.dispatchOwnAvatarInfo();
      }
    }
  }, "onToolbarClicked");
  onUserNameUpdate = __name((event) => {
    this._widget?.close();
  }, "onUserNameUpdate");
  onPetStatusUpdate = __name((event) => {
    let petWithWebId = this.findPetWithWebId(event.petId);
    if (petWithWebId != null) {
      this._container?.events?.dispatchEvent?.(
        new RoomWidgetPetStatusUpdateEvent(
          petWithWebId.roomObjectId,
          event.canBreed,
          event.canHarvest,
          event.canRevive,
          event.hasBreedingPermission,
        ),
      );
    }
  }, "onPetStatusUpdate");
  onPetLevelUpdate = __name((event) => {
    let petWithWebId = this.findPetWithWebId(event.petId);
    if (petWithWebId != null) {
      this._container?.events?.dispatchEvent?.(
        new RoomWidgetPetLevelUpdateEvent(petWithWebId.roomObjectId, event.level),
      );
    }
  }, "onPetLevelUpdate");
  onNestBreedingSuccessEvent = __name((event) => {
    this._widget?.showNestBreedingSuccess(event.petId, event.rarityCategory);
  }, "onNestBreedingSuccessEvent");
  onCustomUserNotificationMessage = __name((event) => {
    let code = event.getParser().code;
    if (code === 4 || code === 5) {
      this._container?.sessionDataManager?.giveRespectFailed();
    }
  }, "onCustomUserNotificationMessage");
};
