var FurnitureContextMenuWidgetHandler = class FurnitureContextMenuWidgetHandler {
  static {
    __name(this, "FurnitureContextMenuWidgetHandler");
  }
  static PENDING_PURCHASABLE_CLOTHING_TIMEOUT_MS = 5e3;
  _disposed = false;
  _container = null;
  _widget = null;
  wiredContextMenuEvent = new WiredFurniContextMenuMessageEvent((event) => {
    if (this.roomSession == null || !(event instanceof WiredFurniContextMenuMessageEvent)) return;
    let parser = event.getParser();
    this._widget?.showWiredContextMenu(parser.id, parser.menu ?? []);
  });
  selectWiredContextMenuOption(targetId, optionId) {
    this._connection?.send(new WiredContextMenuOptionSelectedMessageComposer(false, targetId, optionId));
  }
  _connection = null;
  _guildFurniContextMenuInfoEvent = null;
  _figureSetIdsEvent = null;
  _pendingPurchasableClothingFurniName = null;
  _pendingPurchasableClothingFigure = null;
  _pendingPurchasableClothingGender = null;
  _pendingPurchasableClothingTime = -1;
  get disposed() {
    return this._disposed;
  }
  get type() {
    return RoomWidgetEnum.FURNITURE_CONTEXT_MENU;
  }
  get container() {
    return this._container;
  }
  get widget() {
    return this._widget;
  }
  set widget(widget) {
    this._widget = widget;
    if (this._container?.config?.getBoolean("mysterybox.tracker.active")) {
      this._widget?.createMysteryBoxToolbarExtension();
    }
  }
  set container(container) {
    this.unsetContainer();
    this._container = container;
    let events = container?.roomEngine?.events;
    if (events != null) {
      events.addEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG,
        this.onMonsterPlantSeedPlantConfirmationDialogRequested,
      );
      events.addEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG,
        this.onPurchasableClothingConfirmationDialogRequested,
      );
      events.addEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_MYSTERYBOX_OPEN_DIALOG,
        this.onMysteryBoxOpenDialogRequested,
      );
      events.addEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_EFFECTBOX_OPEN_DIALOG,
        this.onEffectBoxOpenDialogRequested,
      );
      events.addEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_MYSTERYTROPHY_OPEN_DIALOG,
        this.onMysteryTrophyOpenDialogRequested,
      );
    }
  }
  set connection(connection) {
    if (this._connection !== connection) {
      if (this._connection != null && this._guildFurniContextMenuInfoEvent != null) {
        this._connection.removeMessageEvent(this._guildFurniContextMenuInfoEvent);
      }
      if (this._connection != null && this._figureSetIdsEvent != null) {
        this._connection.removeMessageEvent(this._figureSetIdsEvent);
      }
      this._connection?.removeMessageEvent(this.wiredContextMenuEvent);
      this._connection = connection;
      connection?.addMessageEvent(this.wiredContextMenuEvent);
      if (this._connection != null && this._guildFurniContextMenuInfoEvent == null) {
        this._guildFurniContextMenuInfoEvent = new GuildFurniContextMenuInfoMessageEvent(
          this.onGuildFurniContextMenuInfo,
        );
      }
      if (this._connection != null && this._figureSetIdsEvent == null) {
        this._figureSetIdsEvent = new FigureSetIdsEvent(this.onFigureSetIds);
      }
      if (this._connection != null && this._guildFurniContextMenuInfoEvent != null) {
        this._connection.addMessageEvent(this._guildFurniContextMenuInfoEvent);
      }
      if (this._connection != null && this._figureSetIdsEvent != null) {
        this._connection.addMessageEvent(this._figureSetIdsEvent);
      }
    }
  }
  get roomEngine() {
    return this._container?.roomEngine ?? null;
  }
  get roomSession() {
    return this._container?.roomSession ?? null;
  }
  dispose() {
    if (!this._disposed) {
      this.unsetContainer();
      if (this._connection != null && this._guildFurniContextMenuInfoEvent != null) {
        this._connection.removeMessageEvent(this._guildFurniContextMenuInfoEvent);
      }
      if (this._connection != null && this._figureSetIdsEvent != null) {
        this._connection.removeMessageEvent(this._figureSetIdsEvent);
      }
      this._guildFurniContextMenuInfoEvent = null;
      this._figureSetIdsEvent = null;
      this._connection?.removeMessageEvent(this.wiredContextMenuEvent);
      this.wiredContextMenuEvent.dispose();
      this._connection = null;
      this._widget = null;
      this.clearPendingPurchasableClothingRequest();
      this._disposed = true;
    }
  }
  getFurniData(roomObject) {
    let sessionDataManager = this._container?.sessionDataManager;
    let model = roomObject?.getModel() ?? null;
    if (sessionDataManager == null || model == null) return null;
    let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
    return sessionDataManager.getFloorItemData(number);
  }
  redeemPurchasableClothing(
    objectId,
    pendingPurchasableClothingFurniName,
    pendingPurchasableClothingFigure,
    pendingPurchasableClothingGender,
  ) {
    if (this._connection != null) {
      this._pendingPurchasableClothingFurniName = pendingPurchasableClothingFurniName;
      this._pendingPurchasableClothingFigure = pendingPurchasableClothingFigure;
      this._pendingPurchasableClothingGender = pendingPurchasableClothingGender;
      this._pendingPurchasableClothingTime = getTimer();
      this._connection.send(new CustomizeAvatarWithFurniMessageComposer(objectId));
    }
  }
  getWidgetMessages() {
    return [RoomWidgetUseProductMessage.MONSTERPLANT_SEED];
  }
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetUseProductMessage.MONSTERPLANT_SEED:
        if (roomWidgetMessage instanceof RoomWidgetUseProductMessage) {
          this._container?.roomSession?.plantSeed(roomWidgetMessage.roomObjectId);
        }
        break;
    }
    return null;
  }
  getProcessedEvents() {
    return [
      RoomEngineToWidgetEvent.REQUEST_OPEN_FURNI_CONTEXT_MENU,
      RoomEngineToWidgetEvent.REQUEST_CLOSE_FURNI_CONTEXT_MENU,
    ];
  }
  processEvent(event) {
    if (this._widget == null) return;
    let widgetEvent = event;
    if (widgetEvent == null) return;
    let roomObject = this.getRoomObject(widgetEvent.objectId);
    if (roomObject != null)
      switch (event.type) {
        case RoomEngineToWidgetEvent.REQUEST_OPEN_FURNI_CONTEXT_MENU:
          switch (widgetEvent.contextMenu) {
            case FurnitureContextMenuTypeEnum.FRIEND_FURNITURE:
              this._widget.showFriendFurnitureContextMenu(roomObject);
              break;
            case FurnitureContextMenuTypeEnum.MONSTERPLANT_SEED:
              if (this._container?.isOwnerOfFurniture(roomObject)) {
                this._widget.showMonsterPlantSeedContextMenu(roomObject, widgetEvent.category);
              }
              break;
            case FurnitureContextMenuTypeEnum.MYSTERY_BOX:
              this._widget.showMysteryBoxContextMenu(roomObject);
              break;
            case FurnitureContextMenuTypeEnum.RANDOM_TELEPORT:
              this._widget.showRandomTeleportContextMenu(roomObject, widgetEvent.category);
              break;
            case FurnitureContextMenuTypeEnum.PURCHASABLE_CLOTHING:
              this._widget.showUsableFurnitureContextMenu(roomObject, widgetEvent.category);
              break;
          }
          break;
        case RoomEngineToWidgetEvent.REQUEST_CLOSE_FURNI_CONTEXT_MENU:
          this._widget.hideContextMenu(roomObject);
          break;
      }
  }
  update() {}
  getObjectRectangle(objectId, category = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
    return (
      this._container?.roomEngine?.getRoomObjectBoundingRectangle(
        this._container.roomSession?.roomId ?? 0,
        objectId,
        category,
        this._container.getFirstCanvasId(),
      ) ?? null
    );
  }
  getObjectScreenLocation(objectId, category = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
    return (
      this._container?.roomEngine?.getRoomObjectScreenLocation(
        this._container.roomSession?.roomId ?? 0,
        objectId,
        category,
        this._container.getFirstCanvasId(),
      ) ?? null
    );
  }
  sendGoToHomeRoomMessage(homeRoomId) {
    this._container?.navigator?.goToPrivateRoom(homeRoomId);
  }
  sendJoinToGroupMessage(groupId) {
    this._connection?.send(new JoinHabboGroupMessageComposer(groupId));
  }
  unsetContainer() {
    let events = this._container?.roomEngine?.events;
    if (events != null) {
      events.removeEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG,
        this.onMonsterPlantSeedPlantConfirmationDialogRequested,
      );
      events.removeEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG,
        this.onPurchasableClothingConfirmationDialogRequested,
      );
      events.removeEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_MYSTERYBOX_OPEN_DIALOG,
        this.onMysteryBoxOpenDialogRequested,
      );
      events.removeEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_EFFECTBOX_OPEN_DIALOG,
        this.onEffectBoxOpenDialogRequested,
      );
      events.removeEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_MYSTERYTROPHY_OPEN_DIALOG,
        this.onMysteryTrophyOpenDialogRequested,
      );
    }
    this._container = null;
  }
  getRoomObject(objectId) {
    return this._container?.roomEngine == null || this._container.roomSession == null
      ? null
      : this._container.roomEngine.getRoomObject(
          this._container.roomSession.roomId,
          objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        );
  }
  onGuildFurniContextMenuInfo = __name((event) => {
    if (this._widget == null) return;
    let parser = ClassUtils.getParserAs(event, GuildFurniContextMenuInfoMessageParser);
    if (parser == null) return;
    let roomObject = this.getRoomObject(parser?.objectId ?? -1);
    if (parser != null && roomObject != null) {
      this._widget.showGuildContextMenu(
        roomObject,
        parser.guildId,
        parser.guildName,
        parser.guildHomeRoomId,
        parser.userIsMember,
        parser.guildHasReadableForum,
      );
    }
  }, "onGuildFurniContextMenuInfo");
  onFigureSetIds = __name((event) => {
    let isRequestFresh = this.hasFreshPendingPurchasableClothingRequest();
    if (this._connection == null || !isRequestFresh) {
      if (!isRequestFresh) {
        this.clearPendingPurchasableClothingRequest();
      }
      return;
    }
    let boundFurnitureNames = event.getParser().boundFurnitureNames;
    if (!(
      boundFurnitureNames == null ||
      this._pendingPurchasableClothingFurniName == null ||
      boundFurnitureNames.indexOf(this._pendingPurchasableClothingFurniName) === -1
    )) {
      if (this._pendingPurchasableClothingFigure != null && this._pendingPurchasableClothingGender != null) {
        this._connection.send(
          new UpdateFigureDataMessageComposer(
            this._pendingPurchasableClothingFigure,
            this._pendingPurchasableClothingGender,
          ),
        );
      }
      this.clearPendingPurchasableClothingRequest();
    }
  }, "onFigureSetIds");
  hasFreshPendingPurchasableClothingRequest() {
    return this._pendingPurchasableClothingTime < 0 ||
      this._pendingPurchasableClothingFigure == null ||
      this._pendingPurchasableClothingGender == null ||
      this._pendingPurchasableClothingFurniName == null
      ? false
      : getTimer() - this._pendingPurchasableClothingTime <=
          FurnitureContextMenuWidgetHandler.PENDING_PURCHASABLE_CLOTHING_TIMEOUT_MS;
  }
  clearPendingPurchasableClothingRequest() {
    this._pendingPurchasableClothingFurniName = null;
    this._pendingPurchasableClothingFigure = null;
    this._pendingPurchasableClothingGender = null;
    this._pendingPurchasableClothingTime = -1;
  }
  onMonsterPlantSeedPlantConfirmationDialogRequested = __name((event) => {
    let roomObject = this.getRoomObject(event.objectId);
    if (this._widget != null && roomObject != null && this._container?.isOwnerOfFurniture(roomObject)) {
      this._widget.showPlantSeedConfirmationDialog(roomObject);
    }
  }, "onMonsterPlantSeedPlantConfirmationDialogRequested");
  onPurchasableClothingConfirmationDialogRequested = __name((event) => {
    let roomObject = this.getRoomObject(event.objectId);
    if (this._widget != null && roomObject != null && this._container?.isOwnerOfFurniture(roomObject)) {
      this._widget.showPurchasableClothingConfirmationDialog(roomObject);
    }
  }, "onPurchasableClothingConfirmationDialogRequested");
  onMysteryBoxOpenDialogRequested = __name((event) => {
    let roomObject = this.getRoomObject(event.objectId);
    if (this._widget != null && roomObject != null) {
      this._widget.showMysteryBoxOpenDialog(roomObject);
    }
  }, "onMysteryBoxOpenDialogRequested");
  onEffectBoxOpenDialogRequested = __name((event) => {
    let roomObject = this.getRoomObject(event.objectId);
    if (this._widget != null && roomObject != null && this._container?.isOwnerOfFurniture(roomObject)) {
      this._widget.showEffectBoxOpenDialog(roomObject);
    }
  }, "onEffectBoxOpenDialogRequested");
  onMysteryTrophyOpenDialogRequested = __name((event) => {
    let roomObject = this.getRoomObject(event.objectId);
    if (this._widget != null && roomObject != null && this._container?.isOwnerOfFurniture(roomObject)) {
      this._widget.showMysteryTrophyOpenDialog(roomObject);
    }
  }, "onMysteryTrophyOpenDialogRequested");
};
