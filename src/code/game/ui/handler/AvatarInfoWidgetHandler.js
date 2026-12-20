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
  _rbaf5374a35a1ec(e) {
    let roomSession = this.roomSession;
    if (!roomSession?.isGuildRoom) return false;
    let userDataByIndex = roomSession.userDataManager.getUserDataByIndex(roomSession.ownUserRoomId);
    let userData = roomSession.userDataManager.getUserData(e);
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
        let a = roomWidgetMessage;
        this._container.roomSession?.useProductForPet(a.roomObjectId, a.petId);
        break;
      }
      case RoomWidgetUserActionMessage.HARVEST_PET:
        this._container.roomSession?.harvestPet(userId);
        break;
      case RoomWidgetUserActionMessage.COMPOST_PLANT: {
        let localization =
          this._container.localization?.getLocalization("monsterplant.confirm.title.compost") ??
          "${monsterplant.confirm.title.compost}";
        let localization2 =
          this._container.localization?.getLocalization("monsterplant.confirm.desc.compost") ??
          "${monsterplant.confirm.desc.compost}";
        this._widget?.windowManager?.confirm(localization, localization2, 0, (o, d) => {
          o.dispose();
          if (d.type === WindowEvent.WINDOW_EVENT_OK) {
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
        let t = event;
        for (let r of t.addedUsers)
          if (this._container?.sessionDataManager?.isBlocked?.(r.webID)) {
            this._container.roomSession?.userDataManager.markAsBlocked(r.roomObjectId);
          }
        this._container?.events?.dispatchEvent?.(new RoomWidgetUserDataUpdateEvent());
        for (let r of t.addedUsers)
          if ((this.friendList?.getFriendNames().indexOf(r.name) ?? -1) > -1) {
            this._widget?.showUserName(r, r.roomObjectId);
          }
        break;
      }
      case RoomSessionDanceEvent.DANCE: {
        let t = event;
        let userData =
          this._container?.roomSession?.userDataManager.getUserData(
            this._container?.sessionDataManager?.userId ?? -1,
          ) ?? null;
        if (userData != null && t.userId === userData.roomObjectId && this._widget != null) {
          this._widget.isAvatarDancing = t.danceStyle !== 0;
        }
        break;
      }
      case RoomEngineUseProductEvent.USE_PRODUCT_FROM_INVENTORY: {
        let t = event;
        this.handleUseProductMenuRequestInventoryItem(t.inventoryStripId, t.furnitureTypeId);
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
    let t = Math.trunc(roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? -1);
    return this._container?.sessionDataManager?.getFloorItemData(t) ?? null;
  }
  dispatchOwnAvatarInfo() {
    let userId = this._container?.sessionDataManager?.userId ?? -1;
    let userName = this._container?.sessionDataManager?.userName ?? "";
    let nameChangeAllowed = this._container?.sessionDataManager?.nameChangeAllowed ?? false;
    let a = userId >= 0 ? (this._container?.roomSession?.userDataManager.getUserData(userId) ?? null) : null;
    if (a != null) {
      this._container?.events?.dispatchEvent?.(
        new RoomWidgetAvatarInfoEvent(userId, userName, a.type, a.roomObjectId, nameChangeAllowed),
      );
    }
  }
  requestBreedMenu(e) {
    if (this._container?.roomSession == null || this._container.roomEngine == null) return;
    let userDataByType = this._container.roomSession.userDataManager.getUserDataByType(
      e,
      RoomObjectTypeEnum.OBJECT_TYPE_PET,
    );
    if (userDataByType == null) return;
    let r = userDataByType.figure.split(" ");
    let a = Number.parseInt(r[0] ?? "-1", 10);
    this.activateBreedMenuForPets(
      this._container.roomSession.roomId,
      e,
      a,
      userDataByType.roomObjectId,
      this._container.sessionDataManager?.userId ?? -1,
    );
  }
  handleUseProductMenuRequestInventoryItem(e, t) {
    if (this._container?.roomSession == null || this._container.roomEngine == null) return;
    let floorItemData = this._container.sessionDataManager?.getFloorItemData(t) ?? null;
    if (floorItemData == null) return;
    let a = floorItemData.customParams.split(" ");
    let s = Number.parseInt(a[0] ?? "-1", 10);
    if (s !== -1) {
      this.activateUseProductMenuForPets(
        this._container.roomSession.roomId,
        t,
        s,
        floorItemData.category,
        this._container.sessionDataManager?.userId ?? -1,
        e,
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
    let s = furniData.customParams.split(" ");
    let o = Number.parseInt(s[0] ?? "-1", 10);
    if (o !== -1) {
      this.activateUseProductMenuForPets(
        roomId,
        event,
        o,
        furniData.category,
        this._container.getFurnitureOwnerId(roomObject),
      );
    }
  }
  activateUseProductMenuForPets(e, t, r, a, s, o = -1) {
    let d = [];
    let roomObjectCount =
      this._container?.roomEngine?.getRoomObjectCount(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? 0;
    let f = 7;
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex =
        this._container?.roomEngine?.getRoomObjectWithIndex(e, i, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null;
      let _ =
        roomObjectWithIndex != null
          ? (this._container?.roomSession?.userDataManager.getUserDataByIndex(roomObjectWithIndex.getId()) ?? null)
          : null;
      if (_ == null || _.type !== RoomObjectTypeEnum.OBJECT_TYPE_PET) continue;
      let u = false;
      if (_.ownerId !== s) continue;
      if (_.hasSaddle && a === FurniCategory.PET_SADDLE) {
        u = true;
      }
      let p = _.figure.split(" ");
      if (Number.parseInt(p[0] ?? "-1", 10) === r) {
        if (!(
          (a === FurniCategory.MONSTERPLANT_REVIVAL && !_.canRevive) ||
          (a === FurniCategory.MONSTERPLANT_REBREED && (_.petLevel < f || _.canRevive || _.canBreed)) ||
          (a === FurniCategory.MONSTERPLANT_FERTILIZE && (_.petLevel >= f || _.canRevive))
        )) {
          d.push(
            new UseProductItem(
              _.roomObjectId,
              RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
              _.name,
              t,
              roomObjectWithIndex.getId(),
              o,
              u,
            ),
          );
        }
      }
    }
    this._widget?.showUseProductMenuForItems(d);
  }
  activateBreedMenuForPets(e, t, r, a, s) {
    let o = [];
    let roomObjectCount =
      this._container?.roomEngine?.getRoomObjectCount(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? 0;
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex =
        this._container?.roomEngine?.getRoomObjectWithIndex(e, i, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? null;
      let l =
        roomObjectWithIndex != null
          ? (this._container?.roomSession?.userDataManager.getUserDataByIndex(roomObjectWithIndex.getId()) ?? null)
          : null;
      if (
        l == null ||
        l.type !== RoomObjectTypeEnum.OBJECT_TYPE_PET ||
        !l.canBreed ||
        (!l.hasBreedingPermission && l.ownerId !== s) ||
        (this._container?.roomSession?.userDataManager.getUserData(l.ownerId) ?? null) == null
      )
        continue;
      let _ = l.figure.split(" ");
      if (Number.parseInt(_[0] ?? "-1", 10) === r && l.roomObjectId !== a) {
        o.push(
          new UseProductItem(
            l.roomObjectId,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
            l.name,
            a,
            roomObjectWithIndex.getId(),
          ),
        );
      }
    }
    this._widget?.showBreedPetMenuForItems(o);
  }
  findPetWithWebId(e) {
    let roomId = this._container?.roomSession?.roomId ?? 0;
    let roomObjectCount =
      this._container?.roomEngine?.getRoomObjectCount(roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? 0;
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex =
        this._container?.roomEngine?.getRoomObjectWithIndex(roomId, i, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ??
        null;
      let o =
        roomObjectWithIndex != null
          ? (this._container?.roomSession?.userDataManager.getUserDataByIndex(roomObjectWithIndex.getId()) ?? null)
          : null;
      if (o != null && o.type === RoomObjectTypeEnum.OBJECT_TYPE_PET && o.webID === e) return o;
    }
    return null;
  }
  onFurniListUpdated = __name((e) => {
    this._container?.events?.dispatchEvent?.(
      new RoomWidgetInventoryUpdatedMessage(RoomWidgetInventoryUpdatedMessage.INVENTORY_UPDATED),
    );
  }, "onFurniListUpdated");
  onToolbarClicked = __name((e) => {
    if (e.iconId === HabboToolbarIconEnum.MEMENU) {
      if (this._container?.config?.getBoolean("simple.memenu.enabled")) {
        this._widget?.selectOwnAvatar();
      } else {
        this.dispatchOwnAvatarInfo();
      }
    }
  }, "onToolbarClicked");
  onUserNameUpdate = __name((e) => {
    this._widget?.close();
  }, "onUserNameUpdate");
  onPetStatusUpdate = __name((e) => {
    let petWithWebId = this.findPetWithWebId(e.petId);
    if (petWithWebId != null) {
      this._container?.events?.dispatchEvent?.(
        new RoomWidgetPetStatusUpdateEvent(
          petWithWebId.roomObjectId,
          e.canBreed,
          e.canHarvest,
          e.canRevive,
          e.hasBreedingPermission,
        ),
      );
    }
  }, "onPetStatusUpdate");
  onPetLevelUpdate = __name((e) => {
    let petWithWebId = this.findPetWithWebId(e.petId);
    if (petWithWebId != null) {
      this._container?.events?.dispatchEvent?.(new RoomWidgetPetLevelUpdateEvent(petWithWebId.roomObjectId, e.level));
    }
  }, "onPetLevelUpdate");
  onNestBreedingSuccessEvent = __name((e) => {
    this._widget?.showNestBreedingSuccess(e.petId, e.rarityCategory);
  }, "onNestBreedingSuccessEvent");
  onCustomUserNotificationMessage = __name((e) => {
    let code = e.getParser().code;
    if (code === 4 || code === 5) {
      this._container?.sessionDataManager?.giveRespectFailed();
    }
  }, "onCustomUserNotificationMessage");
};
