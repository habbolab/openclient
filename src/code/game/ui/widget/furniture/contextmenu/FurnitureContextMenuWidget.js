var FurnitureContextMenuWidget = class extends RoomWidgetBase {
  constructor(
    roomWidgetHandler,
    windowManagerComponent,
    assetLibraryCollection,
    s,
    localizationManager,
    component,
    groupsManager,
    catalog,
  ) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._component = component;
    this._catalog = catalog;
    this._guildFurnitureContextMenuView = new GuildFurnitureContextMenuView(
      this,
      groupsManager,
      windowManagerComponent,
    );
    this._randomTeleportContextMenuView = new RandomTeleportContextMenuView(this);
    this._monsterPlantSeedContextMenuView = new MonsterPlantSeedContextMenuView(this);
    this._mysteryBoxContextMenuView = new MysteryBoxContextMenuView(this);
    this._friendFurniContextMenuView = new FriendFurniContextMenuView(this);
    this._genericUsableFurnitureContextMenuView = new GenericUsableFurnitureContextMenuView(this);
    this._monsterPlantSeedConfirmationView = new MonsterPlantSeedConfirmationView(this);
    this._mysteryBoxOpenDialogView = new MysteryBoxOpenDialogView(this);
    this._effectBoxOpenDialogView = new EffectBoxOpenDialogView(this);
    this._mysteryTrophyOpenDialogView = new MysteryTrophyOpenDialogView(this);
    this._purchasableClothingConfirmationView = new PurchasableClothingConfirmationView(this);
    this.handler.widget = this;
    this._roomEvents = this.handler.roomEngine?.events;
    this._roomEvents?.addEventListener?.(RoomEngineObjectEvent.SELECTED, this.showGuildFurnitureContextMenu);
    this._roomEvents?.addEventListener?.(RoomEngineObjectEvent.DESELECTED, this.showGuildFurnitureContextMenu);
    this._roomEvents?.addEventListener?.(RoomEngineObjectEvent.REMOVED, this.onRoomObjectRemoved);
  }
  static {
    __name(this, "FurnitureContextMenuWidget");
  }
  _rf8246d9030ccea = 0;
  _rdf12e3d96173c1 = 0;
  _r37bcc5e93a3469 = null;
  _roomEvents;
  _view = null;
  _selectedObject = null;
  _guildFurnitureContextMenuView = null;
  _randomTeleportContextMenuView = null;
  _monsterPlantSeedContextMenuView = null;
  _monsterPlantSeedConfirmationView = null;
  _effectBoxOpenDialogView = null;
  _mysteryBoxContextMenuView = null;
  _mysteryTrophyOpenDialogView = null;
  _mysteryBoxOpenDialogView = null;
  _friendFurniContextMenuView = null;
  _genericUsableFurnitureContextMenuView = null;
  _purchasableClothingConfirmationView = null;
  _mysteryBoxToolbarExtension = null;
  dispose() {
    if (!this.disposed) {
      this._component?.removeUpdateReceiver(this);
      this.removeView(this._view, false);
      this._guildFurnitureContextMenuView?.dispose();
      this._guildFurnitureContextMenuView = null;
      this._randomTeleportContextMenuView?.dispose();
      this._randomTeleportContextMenuView = null;
      this._monsterPlantSeedContextMenuView?.dispose();
      this._monsterPlantSeedContextMenuView = null;
      this._monsterPlantSeedConfirmationView?.dispose();
      this._monsterPlantSeedConfirmationView = null;
      this._mysteryBoxContextMenuView?.dispose();
      this._mysteryBoxContextMenuView = null;
      this._mysteryBoxOpenDialogView?.dispose();
      this._mysteryBoxOpenDialogView = null;
      this._friendFurniContextMenuView?.dispose();
      this._friendFurniContextMenuView = null;
      this._genericUsableFurnitureContextMenuView?.dispose();
      this._genericUsableFurnitureContextMenuView = null;
      this._effectBoxOpenDialogView?.dispose();
      this._effectBoxOpenDialogView = null;
      this._mysteryTrophyOpenDialogView?.dispose();
      this._mysteryTrophyOpenDialogView = null;
      this._purchasableClothingConfirmationView?.dispose();
      this._purchasableClothingConfirmationView = null;
      this._mysteryBoxToolbarExtension?.dispose();
      this._mysteryBoxToolbarExtension = null;
      this._r37bcc5e93a3469?.dispose();
      this._r37bcc5e93a3469 = null;
      this._roomEvents?.removeEventListener?.(RoomEngineObjectEvent.SELECTED, this.showGuildFurnitureContextMenu);
      this._roomEvents?.removeEventListener?.(RoomEngineObjectEvent.DESELECTED, this.showGuildFurnitureContextMenu);
      this._roomEvents?.removeEventListener?.(RoomEngineObjectEvent.REMOVED, this.onRoomObjectRemoved);
      this._catalog = null;
      this._component = null;
      this._selectedObject = null;
      super.dispose();
    }
  }
  get handler() {
    return this._handler;
  }
  get roomEngine() {
    return this.handler.container?.roomEngine ?? null;
  }
  get catalog() {
    return this._catalog;
  }
  get friendList() {
    return null;
  }
  createMysteryBoxToolbarExtension() {
    if (this._mysteryBoxToolbarExtension == null) {
      this._mysteryBoxToolbarExtension = new MysteryBoxToolbarExtension(this.handler);
      this._mysteryBoxToolbarExtension.createWindow();
    }
  }
  hideContextMenu(roomObject) {
    if (roomObject != null && this._selectedObject?.getId() === roomObject.getId()) {
      this.removeView(this._view, false);
      this._component?.removeUpdateReceiver(this);
      this._selectedObject = null;
    }
  }
  showGuildFurnitureContextMenu = __name((t) => {
    if (t instanceof RoomEngineObjectEvent) {
      this._rf8246d9030ccea = 0;
      if (t.type === RoomEngineObjectEvent.SELECTED) {
        if (t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
          this._rf8246d9030ccea = t.objectId;
        }
        if (t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
          this._rf8246d9030ccea = -t.objectId;
        }
      }
      if (this._view instanceof WiredFurniContextMenuView) {
        this.removeView(this._view, false);
      }
    }
  }, "showGuildFurnitureContextMenu");
  _r53d831e96ee6d5(rdf12e3d96173c1, r) {
    let roomSession = this.handler.roomSession;
    if (this.disposed || roomSession == null || rdf12e3d96173c1 !== this._rf8246d9030ccea || r.length === 0) return;
    let s = rdf12e3d96173c1 < 0;
    let o = s ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let roomObject = this.roomEngine?.getRoomObject(roomSession.roomId, Math.abs(rdf12e3d96173c1), o);
    if (roomObject == null) return;
    let c = roomObject.getType();
    if (s && c.startsWith("poster")) {
      let f = "poster_" + (Number(c.slice(6)) | 0) + "_name";
      c = this.localizations?.getLocalization(f, f) ?? f;
    } else {
      let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
      let sessionDataManager = this.handler.container?.sessionDataManager;
      let b = s ? sessionDataManager?.getWallItemData(number) : sessionDataManager?.getFloorItemData(number);
      if (b != null) {
        c = b.localizedName;
      }
    }
    this.removeView(this._view, false);
    this._selectedObject = roomObject;
    this._rdf12e3d96173c1 = rdf12e3d96173c1;
    this._r37bcc5e93a3469 ??= new WiredFurniContextMenuView(this);
    this._r37bcc5e93a3469.initialize(c, r, (f) => {
      this.handler._r02ed271505e6bb(this._rdf12e3d96173c1, f);
      this.removeView(this._view, false);
    });
    this._view = this._r37bcc5e93a3469;
    FurnitureContextInfoView.setup(this._view, roomObject);
    this._component?.registerUpdateReceiver(this, 10);
  }
  _r1ddb8d53b0b3e7(selectedObject, r, a, s, o, d) {
    if (!(this._view instanceof WiredFurniContextMenuView)) {
      this._selectedObject = selectedObject;
      this._guildFurnitureContextMenuView._guildId = r;
      this._guildFurnitureContextMenuView._guildHomeRoomId = s;
      this._guildFurnitureContextMenuView._userIsMember = o;
      this._guildFurnitureContextMenuView._guildHasReadableForum = d;
      this.removeView(this._view, false);
      this._view = this._guildFurnitureContextMenuView;
      if (this._view != null) {
        FurnitureContextInfoView.setup(this._view, selectedObject, a);
      }
      this._component?.registerUpdateReceiver(this, 10);
    }
  }
  showRandomTeleportContextMenu(selectedObject, r) {
    this._selectedObject = selectedObject;
    this.removeView(this._view, false);
    this._randomTeleportContextMenuView.objectCategory = r;
    this._view = this._randomTeleportContextMenuView;
    if (this._view != null) {
      FurnitureContextInfoView.setup(this._view, selectedObject);
    }
    this._component?.registerUpdateReceiver(this, 10);
  }
  showMonsterPlantSeedContextMenu(selectedObject, r) {
    this._selectedObject = selectedObject;
    this.removeView(this._view, false);
    this._monsterPlantSeedContextMenuView.objectCategory = r;
    this._view = this._monsterPlantSeedContextMenuView;
    if (this._view != null) {
      FurnitureContextInfoView.setup(this._view, selectedObject);
    }
    this._component?.registerUpdateReceiver(this, 10);
  }
  showPlantSeedConfirmationDialog(selectedObject) {
    if (selectedObject != null) {
      this._selectedObject = selectedObject;
      this.removeView(this._view, false);
      this._monsterPlantSeedConfirmationView ??= new MonsterPlantSeedConfirmationView(this);
      this._monsterPlantSeedConfirmationView.open(selectedObject.getId());
    }
  }
  showPurchasableClothingConfirmationDialog(selectedObject) {
    if (selectedObject != null) {
      this._selectedObject = selectedObject;
      this.removeView(this._view, false);
      this._purchasableClothingConfirmationView ??= new PurchasableClothingConfirmationView(this);
      this._purchasableClothingConfirmationView.open(selectedObject.getId());
    }
  }
  showEffectBoxOpenDialog(selectedObject) {
    if (selectedObject != null) {
      this._selectedObject = selectedObject;
      this.removeView(this._view, false);
      this._effectBoxOpenDialogView ??= new EffectBoxOpenDialogView(this);
      this._effectBoxOpenDialogView.open(selectedObject.getId());
    }
  }
  showMysteryTrophyOpenDialog(selectedObject) {
    if (selectedObject != null) {
      this._selectedObject = selectedObject;
      this.removeView(this._view, false);
      this._mysteryTrophyOpenDialogView ??= new MysteryTrophyOpenDialogView(this);
      this._mysteryTrophyOpenDialogView.open(selectedObject.getId());
    }
  }
  showMysteryBoxContextMenu(selectedObject) {
    this._selectedObject = selectedObject;
    this.removeView(this._view, false);
    this._mysteryBoxContextMenuView ??= new MysteryBoxContextMenuView(this);
    this._mysteryBoxContextMenuView.isOwnerMode = this.handler.container?.isOwnerOfFurniture(selectedObject) ?? false;
    this._mysteryBoxContextMenuView.show();
    this._view = this._mysteryBoxContextMenuView;
    if (this._view != null) {
      FurnitureContextInfoView.setup(this._view, selectedObject);
    }
    this._component?.registerUpdateReceiver(this, 10);
  }
  showFriendFurnitureContextMenu(selectedObject) {
    this._selectedObject = selectedObject;
    this.removeView(this._view, false);
    this._friendFurniContextMenuView ??= new FriendFurniContextMenuView(this);
    this._friendFurniContextMenuView.show();
    this._view = this._friendFurniContextMenuView;
    if (this._view != null) {
      FurnitureContextInfoView.setup(this._view, selectedObject);
    }
    this._component?.registerUpdateReceiver(this, 10);
  }
  showUsableFurnitureContextMenu(selectedObject, r) {
    this._selectedObject = selectedObject;
    this.removeView(this._view, false);
    this._genericUsableFurnitureContextMenuView ??= new GenericUsableFurnitureContextMenuView(this);
    this._genericUsableFurnitureContextMenuView.show();
    this._genericUsableFurnitureContextMenuView.objectCategory = r;
    this._view = this._genericUsableFurnitureContextMenuView;
    if (this._view != null) {
      FurnitureContextInfoView.setup(this._view, selectedObject);
    }
    this._component?.registerUpdateReceiver(this, 10);
  }
  showMysteryBoxOpenDialog(selectedObject) {
    if (selectedObject != null) {
      this._selectedObject = selectedObject;
      this.removeView(this._view, false);
      this._mysteryBoxOpenDialogView?.startOpenFlow(selectedObject);
    }
  }
  removeView(contextInfoView, r) {
    if (contextInfoView != null) {
      contextInfoView.hide(false);
      if (contextInfoView === this._view) {
        this._view = null;
      }
    }
  }
  update(t) {
    if (this._view != null && this._selectedObject != null) {
      let r =
        this._view instanceof WiredFurniContextMenuView && this._rdf12e3d96173c1 < 0
          ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
          : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
      let objectRectangle = this.handler.getObjectRectangle(this._selectedObject.getId(), r);
      let objectScreenLocation = this.handler.getObjectScreenLocation(this._selectedObject.getId(), r);
      if (objectRectangle != null && objectScreenLocation != null) {
        this._view.update(objectRectangle, objectScreenLocation, t);
      }
    }
  }
  release() {
    if (this._selectedObject != null) {
      this.hideContextMenu(this._selectedObject);
    }
    if (this._view != null) {
      this.removeView(this._view, false);
    }
    super.release();
  }
  reuse(roomDesktop) {
    super.reuse(roomDesktop);
  }
  removePlantSeedConfirmationView() {
    this._monsterPlantSeedConfirmationView?.close();
  }
  onRoomObjectRemoved = __name((t) => {
    if (t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      let objectId = t.objectId;
      if (this._selectedObject != null && this._selectedObject.getId() === objectId) {
        this.removeView(this._view, false);
        this.removePlantSeedConfirmationView();
        this._component?.removeUpdateReceiver(this);
        this._selectedObject = null;
      }
    }
  }, "onRoomObjectRemoved");
};
