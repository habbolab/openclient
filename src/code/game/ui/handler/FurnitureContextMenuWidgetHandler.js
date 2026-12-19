var FurnitureContextMenuWidgetHandler = class FurnitureContextMenuWidgetHandler {
  static {
    __name(this, "FurnitureContextMenuWidgetHandler");
  }
  static PENDING_PURCHASABLE_CLOTHING_TIMEOUT_MS = 5e3;
  _disposed = false;
  _container = null;
  _widget = null;
  _r43c33017e0df21 = new WiredFurniContextMenuMessageEvent((e) => {
    if (this.roomSession == null || !(e instanceof WiredFurniContextMenuMessageEvent)) return;
    let t = e.getParser();
    this._widget?._r53d831e96ee6d5(t.id, t.menu ?? []);
  });
  _r02ed271505e6bb(e, t) {
    this._connection?.send(new WiredContextMenuOptionSelectedMessageComposer(false, e, t));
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
  set widget(e) {
    this._widget = e;
    if (this._container?.config?.getBoolean("mysterybox.tracker.active")) {
      this._widget?.createMysteryBoxToolbarExtension();
    }
  }
  set container(e) {
    this.unsetContainer();
    this._container = e;
    let t = e?.roomEngine?.events;
    if (t != null) {
      t.addEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG,
        this.onMonsterPlantSeedPlantConfirmationDialogRequested,
      );
      t.addEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG,
        this.onPurchasableClothingConfirmationDialogRequested,
      );
      t.addEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_MYSTERYBOX_OPEN_DIALOG,
        this.onMysteryBoxOpenDialogRequested,
      );
      t.addEventListener?.(RoomEngineToWidgetEvent.REQUEST_EFFECTBOX_OPEN_DIALOG, this.onEffectBoxOpenDialogRequested);
      t.addEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_MYSTERYTROPHY_OPEN_DIALOG,
        this.onMysteryTrophyOpenDialogRequested,
      );
    }
  }
  set connection(e) {
    if (this._connection !== e) {
      if (this._connection != null && this._guildFurniContextMenuInfoEvent != null) {
        this._connection.removeMessageEvent(this._guildFurniContextMenuInfoEvent);
      }
      if (this._connection != null && this._figureSetIdsEvent != null) {
        this._connection.removeMessageEvent(this._figureSetIdsEvent);
      }
      this._connection?.removeMessageEvent(this._r43c33017e0df21);
      this._connection = e;
      e?.addMessageEvent(this._r43c33017e0df21);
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
      this._connection?.removeMessageEvent(this._r43c33017e0df21);
      this._r43c33017e0df21.dispose();
      this._connection = null;
      this._widget = null;
      this.clearPendingPurchasableClothingRequest();
      this._disposed = true;
    }
  }
  getFurniData(e) {
    let t = this._container?.sessionDataManager;
    let r = e?.getModel() ?? null;
    if (t == null || r == null) return null;
    let a = r.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
    return t.getFloorItemData(a);
  }
  redeemPurchasableClothing(e, t, r, a) {
    if (this._connection != null) {
      this._pendingPurchasableClothingFurniName = t;
      this._pendingPurchasableClothingFigure = r;
      this._pendingPurchasableClothingGender = a;
      this._pendingPurchasableClothingTime = getTimer();
      this._connection.send(new CustomizeAvatarWithFurniMessageComposer(e));
    }
  }
  getWidgetMessages() {
    return [RoomWidgetUseProductMessage.MONSTERPLANT_SEED];
  }
  processWidgetMessage(e) {
    if (e == null) return null;
    switch (e.type) {
      case RoomWidgetUseProductMessage.MONSTERPLANT_SEED:
        if (e instanceof RoomWidgetUseProductMessage) {
          this._container?.roomSession?.plantSeed(e.roomObjectId);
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
  processEvent(e) {
    if (this._widget == null) return;
    let t = e;
    if (t == null) return;
    let r = this.getRoomObject(t.objectId);
    if (r != null)
      switch (e.type) {
        case RoomEngineToWidgetEvent.REQUEST_OPEN_FURNI_CONTEXT_MENU:
          switch (t.contextMenu) {
            case FurnitureContextMenuTypeEnum.FRIEND_FURNITURE:
              this._widget.showFriendFurnitureContextMenu(r);
              break;
            case FurnitureContextMenuTypeEnum.MONSTERPLANT_SEED:
              if (this._container?.isOwnerOfFurniture(r)) {
                this._widget.showMonsterPlantSeedContextMenu(r, t.category);
              }
              break;
            case FurnitureContextMenuTypeEnum.MYSTERY_BOX:
              this._widget.showMysteryBoxContextMenu(r);
              break;
            case FurnitureContextMenuTypeEnum.RANDOM_TELEPORT:
              this._widget.showRandomTeleportContextMenu(r, t.category);
              break;
            case FurnitureContextMenuTypeEnum.PURCHASABLE_CLOTHING:
              this._widget.showUsableFurnitureContextMenu(r, t.category);
              break;
          }
          break;
        case RoomEngineToWidgetEvent.REQUEST_CLOSE_FURNI_CONTEXT_MENU:
          this._widget.hideContextMenu(r);
          break;
      }
  }
  update() {}
  getObjectRectangle(e, t = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
    return (
      this._container?.roomEngine?.getRoomObjectBoundingRectangle(
        this._container.roomSession?.roomId ?? 0,
        e,
        t,
        this._container.getFirstCanvasId(),
      ) ?? null
    );
  }
  getObjectScreenLocation(e, t = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
    return (
      this._container?.roomEngine?.getRoomObjectScreenLocation(
        this._container.roomSession?.roomId ?? 0,
        e,
        t,
        this._container.getFirstCanvasId(),
      ) ?? null
    );
  }
  sendGoToHomeRoomMessage(e) {
    this._container?.navigator?.goToPrivateRoom(e);
  }
  sendJoinToGroupMessage(e) {
    this._connection?.send(new JoinHabboGroupMessageComposer(e));
  }
  unsetContainer() {
    let e = this._container?.roomEngine?.events;
    if (e != null) {
      e.removeEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG,
        this.onMonsterPlantSeedPlantConfirmationDialogRequested,
      );
      e.removeEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG,
        this.onPurchasableClothingConfirmationDialogRequested,
      );
      e.removeEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_MYSTERYBOX_OPEN_DIALOG,
        this.onMysteryBoxOpenDialogRequested,
      );
      e.removeEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_EFFECTBOX_OPEN_DIALOG,
        this.onEffectBoxOpenDialogRequested,
      );
      e.removeEventListener?.(
        RoomEngineToWidgetEvent.REQUEST_MYSTERYTROPHY_OPEN_DIALOG,
        this.onMysteryTrophyOpenDialogRequested,
      );
    }
    this._container = null;
  }
  getRoomObject(e) {
    return this._container?.roomEngine == null || this._container.roomSession == null
      ? null
      : this._container.roomEngine.getRoomObject(
          this._container.roomSession.roomId,
          e,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        );
  }
  onGuildFurniContextMenuInfo = __name((e) => {
    if (this._widget == null) return;
    let t = ClassUtils.getParserAs(e, GuildFurniContextMenuInfoMessageParser);
    if (t == null) return;
    let r = this.getRoomObject(t?.objectId ?? -1);
    if (t != null && r != null) {
      this._widget._r1ddb8d53b0b3e7(
        r,
        t.guildId,
        t.guildName,
        t.guildHomeRoomId,
        t.userIsMember,
        t.guildHasReadableForum,
      );
    }
  }, "onGuildFurniContextMenuInfo");
  onFigureSetIds = __name((e) => {
    let t = this.hasFreshPendingPurchasableClothingRequest();
    if (this._connection == null || !t) {
      if (!t) {
        this.clearPendingPurchasableClothingRequest();
      }
      return;
    }
    let r = e.getParser().boundFurnitureNames;
    if (!(
      r == null ||
      this._pendingPurchasableClothingFurniName == null ||
      r.indexOf(this._pendingPurchasableClothingFurniName) === -1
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
  onMonsterPlantSeedPlantConfirmationDialogRequested = __name((e) => {
    let t = this.getRoomObject(e.objectId);
    if (this._widget != null && t != null && this._container?.isOwnerOfFurniture(t)) {
      this._widget.showPlantSeedConfirmationDialog(t);
    }
  }, "onMonsterPlantSeedPlantConfirmationDialogRequested");
  onPurchasableClothingConfirmationDialogRequested = __name((e) => {
    let t = this.getRoomObject(e.objectId);
    if (this._widget != null && t != null && this._container?.isOwnerOfFurniture(t)) {
      this._widget.showPurchasableClothingConfirmationDialog(t);
    }
  }, "onPurchasableClothingConfirmationDialogRequested");
  onMysteryBoxOpenDialogRequested = __name((e) => {
    let t = this.getRoomObject(e.objectId);
    if (this._widget != null && t != null) {
      this._widget.showMysteryBoxOpenDialog(t);
    }
  }, "onMysteryBoxOpenDialogRequested");
  onEffectBoxOpenDialogRequested = __name((e) => {
    let t = this.getRoomObject(e.objectId);
    if (this._widget != null && t != null && this._container?.isOwnerOfFurniture(t)) {
      this._widget.showEffectBoxOpenDialog(t);
    }
  }, "onEffectBoxOpenDialogRequested");
  onMysteryTrophyOpenDialogRequested = __name((e) => {
    let t = this.getRoomObject(e.objectId);
    if (this._widget != null && t != null && this._container?.isOwnerOfFurniture(t)) {
      this._widget.showMysteryTrophyOpenDialog(t);
    }
  }, "onMysteryTrophyOpenDialogRequested");
};
