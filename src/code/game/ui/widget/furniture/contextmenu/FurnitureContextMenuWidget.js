var FurnitureContextMenuWidget = class extends RoomWidgetBase {
  constructor(t, r, a, s, o, d, c, f) {
    super(t, r, a, o);
    this._component = d;
    this._catalog = f;
    this._guildFurnitureContextMenuView = new GuildFurnitureContextMenuView(this, c, r);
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
  hideContextMenu(t) {
    if (t != null && this._selectedObject?.getId() === t.getId()) {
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
  _r53d831e96ee6d5(t, r) {
    let a = this.handler.roomSession;
    if (this.disposed || a == null || t !== this._rf8246d9030ccea || r.length === 0) return;
    let s = t < 0;
    let o = s ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let d = this.roomEngine?.getRoomObject(a.roomId, Math.abs(t), o);
    if (d == null) return;
    let c = d.getType();
    if (s && c.startsWith("poster")) {
      let f = "poster_" + (Number(c.slice(6)) | 0) + "_name";
      c = this.localizations?.getLocalization(f, f) ?? f;
    } else {
      let f = d.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
      let l = this.handler.container?.sessionDataManager;
      let b = s ? l?.getWallItemData(f) : l?.getFloorItemData(f);
      if (b != null) {
        c = b.localizedName;
      }
    }
    this.removeView(this._view, false);
    this._selectedObject = d;
    this._rdf12e3d96173c1 = t;
    this._r37bcc5e93a3469 ??= new WiredFurniContextMenuView(this);
    this._r37bcc5e93a3469.initialize(c, r, (f) => {
      this.handler._r02ed271505e6bb(this._rdf12e3d96173c1, f);
      this.removeView(this._view, false);
    });
    this._view = this._r37bcc5e93a3469;
    FurnitureContextInfoView.setup(this._view, d);
    this._component?.registerUpdateReceiver(this, 10);
  }
  _r1ddb8d53b0b3e7(t, r, a, s, o, d) {
    if (!(this._view instanceof WiredFurniContextMenuView)) {
      this._selectedObject = t;
      this._guildFurnitureContextMenuView._guildId = r;
      this._guildFurnitureContextMenuView._guildHomeRoomId = s;
      this._guildFurnitureContextMenuView._userIsMember = o;
      this._guildFurnitureContextMenuView._guildHasReadableForum = d;
      this.removeView(this._view, false);
      this._view = this._guildFurnitureContextMenuView;
      if (this._view != null) {
        FurnitureContextInfoView.setup(this._view, t, a);
      }
      this._component?.registerUpdateReceiver(this, 10);
    }
  }
  showRandomTeleportContextMenu(t, r) {
    this._selectedObject = t;
    this.removeView(this._view, false);
    this._randomTeleportContextMenuView.objectCategory = r;
    this._view = this._randomTeleportContextMenuView;
    if (this._view != null) {
      FurnitureContextInfoView.setup(this._view, t);
    }
    this._component?.registerUpdateReceiver(this, 10);
  }
  showMonsterPlantSeedContextMenu(t, r) {
    this._selectedObject = t;
    this.removeView(this._view, false);
    this._monsterPlantSeedContextMenuView.objectCategory = r;
    this._view = this._monsterPlantSeedContextMenuView;
    if (this._view != null) {
      FurnitureContextInfoView.setup(this._view, t);
    }
    this._component?.registerUpdateReceiver(this, 10);
  }
  showPlantSeedConfirmationDialog(t) {
    if (t != null) {
      this._selectedObject = t;
      this.removeView(this._view, false);
      this._monsterPlantSeedConfirmationView ??= new MonsterPlantSeedConfirmationView(this);
      this._monsterPlantSeedConfirmationView.open(t.getId());
    }
  }
  showPurchasableClothingConfirmationDialog(t) {
    if (t != null) {
      this._selectedObject = t;
      this.removeView(this._view, false);
      this._purchasableClothingConfirmationView ??= new PurchasableClothingConfirmationView(this);
      this._purchasableClothingConfirmationView.open(t.getId());
    }
  }
  showEffectBoxOpenDialog(t) {
    if (t != null) {
      this._selectedObject = t;
      this.removeView(this._view, false);
      this._effectBoxOpenDialogView ??= new EffectBoxOpenDialogView(this);
      this._effectBoxOpenDialogView.open(t.getId());
    }
  }
  showMysteryTrophyOpenDialog(t) {
    if (t != null) {
      this._selectedObject = t;
      this.removeView(this._view, false);
      this._mysteryTrophyOpenDialogView ??= new MysteryTrophyOpenDialogView(this);
      this._mysteryTrophyOpenDialogView.open(t.getId());
    }
  }
  showMysteryBoxContextMenu(t) {
    this._selectedObject = t;
    this.removeView(this._view, false);
    this._mysteryBoxContextMenuView ??= new MysteryBoxContextMenuView(this);
    this._mysteryBoxContextMenuView.isOwnerMode = this.handler.container?.isOwnerOfFurniture(t) ?? false;
    this._mysteryBoxContextMenuView.show();
    this._view = this._mysteryBoxContextMenuView;
    if (this._view != null) {
      FurnitureContextInfoView.setup(this._view, t);
    }
    this._component?.registerUpdateReceiver(this, 10);
  }
  showFriendFurnitureContextMenu(t) {
    this._selectedObject = t;
    this.removeView(this._view, false);
    this._friendFurniContextMenuView ??= new FriendFurniContextMenuView(this);
    this._friendFurniContextMenuView.show();
    this._view = this._friendFurniContextMenuView;
    if (this._view != null) {
      FurnitureContextInfoView.setup(this._view, t);
    }
    this._component?.registerUpdateReceiver(this, 10);
  }
  showUsableFurnitureContextMenu(t, r) {
    this._selectedObject = t;
    this.removeView(this._view, false);
    this._genericUsableFurnitureContextMenuView ??= new GenericUsableFurnitureContextMenuView(this);
    this._genericUsableFurnitureContextMenuView.show();
    this._genericUsableFurnitureContextMenuView.objectCategory = r;
    this._view = this._genericUsableFurnitureContextMenuView;
    if (this._view != null) {
      FurnitureContextInfoView.setup(this._view, t);
    }
    this._component?.registerUpdateReceiver(this, 10);
  }
  showMysteryBoxOpenDialog(t) {
    if (t != null) {
      this._selectedObject = t;
      this.removeView(this._view, false);
      this._mysteryBoxOpenDialogView?.startOpenFlow(t);
    }
  }
  removeView(t, r) {
    if (t != null) {
      t.hide(false);
      if (t === this._view) {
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
      let a = this.handler.getObjectRectangle(this._selectedObject.getId(), r);
      let s = this.handler.getObjectScreenLocation(this._selectedObject.getId(), r);
      if (a != null && s != null) {
        this._view.update(a, s, t);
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
  reuse(t) {
    super.reuse(t);
  }
  removePlantSeedConfirmationView() {
    this._monsterPlantSeedConfirmationView?.close();
  }
  onRoomObjectRemoved = __name((t) => {
    if (t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      let r = t.objectId;
      if (this._selectedObject != null && this._selectedObject.getId() === r) {
        this.removeView(this._view, false);
        this.removePlantSeedConfirmationView();
        this._component?.removeUpdateReceiver(this);
        this._selectedObject = null;
      }
    }
  }, "onRoomObjectRemoved");
};
