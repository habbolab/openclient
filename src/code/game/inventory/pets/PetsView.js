var PetsView = class PetsView {
  constructor(model, windowManager, assetSource, roomEngine) {
    this._model = model;
    this._windowManager = windowManager;
    this._assetSource = assetSource;
    this._roomEngine = roomEngine;
  }
  static {
    __name(this, "PetsView");
  }
  static STATE_NULL = 0;
  static STATE_INITIALIZING = 1;
  static STATE_EMPTY = 2;
  static STATE_CONTENT = 3;
  static TYPE_FILTER_ALL = -1;
  static RARITY_FILTER_ALL = -1;
  _view = null;
  _grid = null;
  _gridItems = new HabboMap();
  _selectedGridItem = null;
  _currentState = PetsView.STATE_NULL;
  _previewImageId = -1;
  _isInitialized = false;
  _disposed = false;
  _holidayConfirmDialog = null;
  _selectedTypeFilter = PetsView.TYPE_FILTER_ALL;
  _typeFilterIds = [PetsView.TYPE_FILTER_ALL];
  _ignoreTypeFilterEvents = false;
  _selectedRarityFilter = PetsView.RARITY_FILTER_ALL;
  _rarityFilterIds = [PetsView.RARITY_FILTER_ALL];
  _ignoreRarityFilterEvents = false;
  _locationFilter = 0;
  get disposed() {
    return this._disposed;
  }
  get isVisible() {
    return this._view?.parent != null && this._view.visible;
  }
  dispose() {
    if (!this._disposed) {
      this._holidayConfirmDialog?.dispose();
      this._holidayConfirmDialog = null;
      this._windowManager = null;
      this._assetSource = null;
      this._roomEngine = null;
      this._model = null;
      this._view = null;
      this._grid = null;
      this._gridItems.dispose();
      this._selectedGridItem = null;
      this._disposed = true;
    }
  }
  update() {
    if (this._isInitialized) {
      this.updateGrid();
      this.updatePreview(this._selectedGridItem);
      this.updateContainerVisibility();
    }
  }
  removePet(e) {
    if (!this._isInitialized) return;
    let t = this._gridItems.remove(e);
    if (t != null) {
      if (t.window != null) {
        this._grid?.removeGridItem(t.window);
      }
      if (this._selectedGridItem === t) {
        this._selectedGridItem = null;
        this.selectFirst();
      }
      t.dispose();
    }
  }
  addPet(petData) {
    if (!this._isInitialized || petData == null || this._gridItems.getValue(petData.id) != null) return;
    let petsGridItem = new PetsGridItem(
      this,
      petData,
      this._assetSource,
      this._windowManager,
      this._model?.isUnseen(petData.id) ?? false,
    );
    if (petsGridItem.window != null) {
      this._grid?.addGridItem(petsGridItem.window);
      this._gridItems.add(petData.id, petsGridItem);
      if (this._selectedGridItem == null) {
        this.selectFirst();
      }
    }
  }
  updatePet(e) {
    this._gridItems.getValue(e.id)?.updatePet(e);
  }
  showHolidayError() {
    this._windowManager?.alert(
      this.text("inventory.pets.sendtoholiday.title", "Send your pet to holiday?"),
      this.text("inventory.pets.sendtoholiday.error", "Your pet could not be sent on holiday."),
      0,
      (e) => {
        if (e != null && typeof e == "object" && "dispose" in e && typeof e.dispose == "function") {
          e.dispose();
        }
      },
    );
  }
  text(e, t) {
    return this._model?.controller.localization?.getLocalization(e, t) ?? t;
  }
  placePetToRoom(e, t = false) {
    this._model?.placePetToRoom(e, t);
  }
  getWindowContainer() {
    if (!this._isInitialized) {
      this.init();
    }
    return this._view?.disposed ? null : this._view;
  }
  setSelectedGridItem(selectedGridItem) {
    if (this._isInitialized) {
      this._selectedGridItem?.setSelected(false);
      this._selectedGridItem = selectedGridItem;
      this._selectedGridItem?.setSelected(true);
      this.updatePreview(selectedGridItem);
    }
  }
  updateState() {
    if (!this._isInitialized) return;
    let pets = this._model?.pets ?? null;
    let t = PetsView.STATE_CONTENT;
    if (this._model?.isListInitialized() ?? false) {
      if (pets == null || pets.length === 0) {
        t = PetsView.STATE_EMPTY;
      }
    } else {
      t = PetsView.STATE_INITIALIZING;
    }
    if (this._currentState !== t) {
      this._currentState = t;
      this.updateContainerVisibility();
      if (this._currentState === PetsView.STATE_CONTENT) {
        this.updateGrid();
        this.updatePreview();
      }
    }
  }
  getPetImage(petData, t, r, petsGridItem = null, s = 64, o = null) {
    let figureData = petData.figureData;
    let c = null;
    let f = Number.parseInt(figureData.color, 16);
    let l = [];
    for (let i = 0; i < figureData.customPartCount * 3; i += 3)
      l.push(
        new PetCustomPart(
          figureData.customParts[i] ?? 0,
          figureData.customParts[i + 1] ?? 0,
          figureData.customParts[i + 2] ?? 0,
        ),
      );
    let petImage =
      this._roomEngine?.getPetImage(
        figureData.typeId,
        figureData.paletteId,
        f,
        new Vector3d(t * 45),
        s,
        this,
        r,
        0,
        l,
        o,
      ) ?? null;
    if (petImage != null) {
      c = petImage.data;
      if (petsGridItem != null) {
        petsGridItem.imageDownloadId = petImage.id;
      } else {
        if (r) {
          this._previewImageId = petImage.id;
        }
      }
    }
    if (c == null) {
      c = new BitmapData(30, 30, false, 4289374890);
    }
    return c;
  }
  imageReady(e, bitmapData) {
    if (e === this._previewImageId) {
      this.updatePreview(this._selectedGridItem);
      return;
    }
    for (let r of this._gridItems.getValues())
      if (r.imageDownloadId === e) {
        r.setPetImage(bitmapData);
        return;
      }
  }
  imageFailed(e) {}
  selectById(e) {
    this.setSelectedGridItem(this._gridItems.getValue(e) ?? null);
  }
  selectFirst() {
    let visiblePetIds = this.getVisiblePetIds();
    if (visiblePetIds.length === 0) {
      this.updatePreview();
      return;
    }
    this.setSelectedGridItem(this._gridItems.getValue(visiblePetIds[0] ?? -1) ?? null);
  }
  updateGrid() {
    if (this._view == null || this._grid == null) return;
    let keys = this._gridItems.getKeys();
    let pets = this._model?.pets ?? new HabboMap();
    let keys2 = pets.getKeys();
    this._grid.lock?.();
    for (let o of keys)
      if (!keys2.includes(o)) {
        this.removePet(o);
      }
    for (let o of keys2) {
      if (!keys.includes(o)) {
        let value = pets.getValue(o);
        if (value != null) {
          this.addPet(value);
        }
      }
      this._gridItems.getValue(o)?.setUnseen(this._model?.isUnseen(o) ?? false);
    }
    this.updateFilterOptions();
    let visiblePetIds = this.getVisiblePetIds(keys2);
    this._grid.removeGridItems();
    for (let o of visiblePetIds) {
      let value = this._gridItems.getValue(o);
      if (value?.window != null) {
        this._grid.addGridItem(value.window);
      }
    }
    this._grid.unlock?.();
    let s = this._selectedGridItem?.pet?.id ?? -1;
    if (s === -1 || !visiblePetIds.includes(s)) {
      if (this._selectedGridItem != null) {
        this._selectedGridItem.setSelected(false);
        this._selectedGridItem = null;
      }
      this.selectFirst();
    }
  }
  startPlacingHandler = __name(() => {
    let pet = this._selectedGridItem?.pet;
    if (pet != null) {
      this.placePetToRoom(pet.id);
    }
  }, "startPlacingHandler");
  updateContainerVisibility() {
    if (this._model?.controller.currentCategoryId !== InventoryCategory.PETS || this._view == null) return;
    let loadingContainer = this._model.controller.view.loadingContainer;
    let emptyContainer = this._model.controller.view.emptyContainer;
    let childByName = this._view.findChildByName("options_container");
    let childByName2 = this._view.findChildByName("filter.rarity");
    let childByName3 = this._view.findChildByName("grid");
    let o = this._view.findChildByName("preview_container");
    switch (this._currentState) {
      case PetsView.STATE_INITIALIZING:
        if (loadingContainer != null) {
          loadingContainer.visible = true;
        }
        if (emptyContainer != null) {
          emptyContainer.visible = false;
        }
        if (childByName != null) {
          childByName.visible = false;
        }
        if (childByName2 != null) {
          childByName2.visible = false;
        }
        if (childByName3 != null) {
          childByName3.visible = false;
        }
        if (o != null) {
          o.visible = false;
        }
        break;
      case PetsView.STATE_EMPTY:
        if (loadingContainer != null) {
          loadingContainer.visible = false;
        }
        if (emptyContainer != null) {
          emptyContainer.visible = true;
        }
        if (childByName != null) {
          childByName.visible = false;
        }
        if (childByName2 != null) {
          childByName2.visible = false;
        }
        if (childByName3 != null) {
          childByName3.visible = false;
        }
        if (o != null) {
          o.visible = false;
        }
        break;
      case PetsView.STATE_CONTENT:
        if (loadingContainer != null) {
          loadingContainer.visible = false;
        }
        if (emptyContainer != null) {
          emptyContainer.visible = false;
        }
        if (childByName != null) {
          childByName.visible = true;
        }
        if (childByName2 != null) {
          childByName2.visible = true;
        }
        if (childByName3 != null) {
          childByName3.visible = true;
        }
        if (o != null) {
          o.visible = true;
        }
        break;
    }
  }
  updatePreview(petsGridItem = null) {
    if (this._view == null) return;
    let t;
    let r;
    let a;
    let pet = petsGridItem?.pet ?? null;
    let o = 64;
    let d = 4;
    let c = true;
    let f = null;
    this._previewImageId = -1;
    if (petsGridItem == null || petsGridItem.pet == null) {
      t = new BitmapData(1, 1);
      r = "";
      a = "";
    } else {
      let pet = petsGridItem.pet;
      r = pet.name;
      a = this.getPetTypeLabel(pet.typeId);
      if (pet.typeId === PetTypeEnum.MONSTERPLANT) {
        d = 2;
        c = true;
        f = pet.level >= 7 ? "std" : `grw${pet.level}`;
      }
      t = this.getPetImage(pet, d, c, null, o, f);
    }
    let childByName = this._view.findChildByName("preview_text");
    let childByName2 = this._view.findChildByName("preview_description");
    if (childByName != null) {
      childByName.caption = r;
    }
    if (childByName2 != null) {
      childByName2.caption = a;
    }
    let arePetsAllowed = this._model?.roomSession?.arePetsAllowed ?? false;
    let isRoomOwner = this._model?.roomSession?.isRoomOwner ?? false;
    let room = pet?.room;
    let childByName3 = this._view.findChildByName("preview_info");
    if (childByName3 != null) {
      let W = this.text("inventory.pets.inroom", "In room");
      childByName3.visible = room != null;
      childByName3.text =
        room == null ? "" : room.name || (room.id === this._model?.roomSession?.roomId ? W : `${W} (#${room.id})`);
    }
    let v = this._view.findChildByName("place_button");
    if (v != null) {
      v.visible = pet != null && (room == null || room.id !== this._model?.roomSession?.roomId);
      v.caption =
        room != null
          ? this.text("inventory.pets.goto.your.pet", "Go to your pet")
          : this.text("inventory.pets.placetoroom", "Place in room");
      if (pet != null && (room != null || isRoomOwner || arePetsAllowed)) {
        v.enable();
      } else {
        v.disable();
      }
    }
    let w = this._view.findChildByName("retire_pet_button");
    if (w != null) {
      w.visible = pet != null && (this._model?.canSendToHoliday(pet.id) ?? false);
      w.caption = this.text("inventory.pets.sendtoholiday.button", "Send to holiday");
    }
    let I = this._view.findChildByName("preview_container");
    let C = this._view.findChildByName("preview_image");
    if (
      I != null &&
      this._grid != null &&
      childByName != null &&
      C != null &&
      childByName2 != null &&
      childByName3 != null &&
      v != null &&
      w != null
    ) {
      let W = I.height - 4;
      w.y = W - w.height;
      v.y = (w.visible ? w.y - 4 : W) - v.height;
      let T = v.visible ? v.y : W;
      childByName3.y = T - 5 - childByName3.height;
      let k = T - 24 - (childByName3.visible ? childByName3.height : 0);
      let S = (childByName3.visible ? childByName3.y : T) - childByName2.height - 1;
      let V = 152;
      let z = Math.min(V, t.height);
      let X = childByName.height + 2;
      childByName.y = Math.max(this._grid.y, Math.min(32, S - z - X));
      C.y = childByName.y + X;
      childByName2.y = Math.max(k, Math.min(C.y + z, S));
      C.height = Math.min(V, Math.max(1, childByName2.y - C.y));
    }
    if (C != null) {
      let bitmapData = new BitmapData(C.width, C.height, true, 0);
      bitmapData.copyPixels(
        t,
        t.rect,
        new FlashPoint((bitmapData.width - t.width) / 2, (bitmapData.height - t.height) / 2),
      );
      C.bitmap?.dispose();
      C.bitmap = bitmapData;
    }
    t.dispose();
  }
  onRetirePetClick = __name(() => {
    let pet = this._selectedGridItem?.pet;
    let holidayCreditValue = this._model?.holidayCreditValue;
    if (
      pet == null ||
      holidayCreditValue == null ||
      !this._model?.canSendToHoliday(pet.id) ||
      this._windowManager == null
    )
      return;
    let content = this._assetSource?.getAssetByName("pet_holiday_confirm_xml")?.content;
    if (!(content instanceof xmlFactory) || this._holidayConfirmDialog != null) return;
    let a = this._windowManager.buildModalDialogFromXML(content);
    let rootWindow = a?.rootWindow;
    let childByName = rootWindow?.findChildByName("message");
    let childByName2 = rootWindow?.findChildByName("holiday_icon");
    let childByName3 = rootWindow?.findChildByName("ok");
    if (a == null || rootWindow == null || childByName == null || childByName2 == null || childByName3 == null) {
      a?.dispose();
      return;
    }
    this._holidayConfirmDialog = a;
    let f = this.text("inventory.pets.sendtoholiday.title", "Send your pet to holiday?");
    let l = this.text("inventory.pets.sendtoholiday.description", "Send this pet on holiday permanently?");
    let raw =
      this._model.controller.localization?.getLocalizationRaw("inventory.trading.info.creditvalue")?.raw ??
      "%value% credits";
    let _ =
      holidayCreditValue > 0
        ? `

${raw.replace("%value%", String(holidayCreditValue))}`
        : "";
    rootWindow.caption = f;
    childByName.text = `${pet.name}

${l}${_}`;
    let content2 = this._assetSource?.getAssetByName("notif_image_pet_holiday_100_png")?.content;
    if (content2 instanceof BitmapData) {
      childByName2.bitmap = content2;
    }
    rootWindow.height += Math.max(childByName.bottom, childByName2.bottom) + 12 - childByName3.y;
    rootWindow.center();
    let p = __name(() => {
      a.dispose();
      this._holidayConfirmDialog = null;
    }, "close");
    rootWindow.findChildByName("cancel")?.addEventListener(WindowMouseEvent.CLICK, p);
    rootWindow.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, p);
    childByName3.addEventListener(WindowMouseEvent.CLICK, () => {
      p();
      this._model?.sendPetToHoliday(pet.id);
    });
  }, "onRetirePetClick");
  onPlaceButtonClick = __name(() => {
    let pet = this._selectedGridItem?.pet;
    if (pet != null) {
      if (pet.room != null) {
        this._model?.goToPetRoom(pet.id);
      } else {
        this.placePetToRoom(pet.id);
      }
    }
  }, "onPlaceButtonClick");
  init() {
    this._view = this._model?.controller.view.getView(InventoryCategory.PETS) ?? null;
    if (this._view == null) return;
    this._view.visible = false;
    this._view.procedure = (...o) => this.windowEventProc(o[0], o[1]);
    this._grid = this._view.findChildByName("grid");
    let childByName = this._view.findChildByName("filter");
    let childByName2 = this._view.findChildByName("clear_filter_button");
    if (childByName != null) {
      childByName.caption = "";
    }
    if (childByName2 != null) {
      childByName2.visible = false;
    }
    this.updateFilterOptions();
    let childByName3 = this._view.findChildByName("filter.location");
    if (childByName3 != null) {
      childByName3.populate([
        this.text("inventory.placement.option.anywhere", "Any location"),
        this.text("inventory.pets.ininventory", "In inventory"),
        this.text("inventory.pets.inroom", "In room"),
      ]);
      childByName3.selection = this._locationFilter;
    }
    this._view.findChildByName("place_button")?.addEventListener(WindowMouseEvent.CLICK, this.onPlaceButtonClick);
    this._view.findChildByName("retire_pet_button")?.addEventListener(WindowMouseEvent.CLICK, this.onRetirePetClick);
    this._view.findChildByName("preview_image")?.addEventListener(WindowMouseEvent.DOWN, this.startPlacingHandler);
    this._view
      .findChildByName("preview_container")
      ?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, () => this.updatePreview(this._selectedGridItem));
    this.updatePreview();
    this.updateState();
    this._isInitialized = true;
  }
  windowEventProc(windowEvent, windowModel) {
    if (this._view != null) {
      if (windowEvent.type === WindowMouseEvent.CLICK) {
        if (windowModel.name === "clear_filter_button") {
          let childByName = this._view.findChildByName("filter");
          if (childByName != null) {
            childByName.caption = "";
          }
          windowModel.visible = false;
          this.update();
        }
        return;
      }
      if (windowEvent.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP) {
        let r = windowEvent;
        if (windowModel.name === "filter") {
          let childByName = this._view.findChildByName("clear_filter_button");
          if (childByName != null) {
            childByName.visible = windowModel.caption.length > 0;
          }
          if (r.keyCode === 27) {
            windowModel.caption = "";
            if (childByName != null) {
              childByName.visible = false;
            }
            this.update();
          } else {
            if (r.keyCode === 13) {
              this.update();
            }
          }
        }
        return;
      }
      if (windowEvent.type === WindowEvent.WINDOW_EVENT_SELECTED)
        switch (windowModel.name) {
          case "filter.location": {
            let { selection: r } = windowModel;
            this._locationFilter = r === 1 || r === 2 ? r : 0;
            this.update();
            break;
          }
          case "filter.options":
            if (!this._ignoreTypeFilterEvents) {
              let selectedTypeFilter = this.getSelectedTypeFilter(windowModel);
              if (selectedTypeFilter !== this._selectedTypeFilter) {
                this._selectedTypeFilter = selectedTypeFilter;
                this.update();
              }
            }
            break;
          case "filter.rarity":
            if (!this._ignoreRarityFilterEvents) {
              let selectedRarityFilter = this.getSelectedRarityFilter(windowModel);
              if (selectedRarityFilter !== this._selectedRarityFilter) {
                this._selectedRarityFilter = selectedRarityFilter;
                this.update();
              }
            }
            break;
        }
    }
  }
  updateFilterOptions() {
    let childByName = this._view?.findChildByName("filter.options");
    if (childByName == null) return;
    this._typeFilterIds = this.getAvailableTypeFilterIds();
    if (!this._typeFilterIds.includes(this._selectedTypeFilter)) {
      this._selectedTypeFilter = PetsView.TYPE_FILTER_ALL;
    }
    let t = [
      this._model?.controller.localization?.getLocalization("inventory.pets.filter.type.all", "All types") ??
        "All types",
      ...this._typeFilterIds.slice(1).map((r) => this.getPetTypeLabel(r)),
    ];
    this._ignoreTypeFilterEvents = true;
    try {
      childByName.populate(t);
      childByName.selection = Math.max(0, this._typeFilterIds.indexOf(this._selectedTypeFilter));
    } finally {
      this._ignoreTypeFilterEvents = false;
    }
    this.updateRarityFilterOptions();
  }
  updateRarityFilterOptions() {
    let childByName = this._view?.findChildByName("filter.rarity");
    if (childByName == null) return;
    this._rarityFilterIds = this.getAvailableRarityFilterIds();
    if (!this._rarityFilterIds.includes(this._selectedRarityFilter)) {
      this._selectedRarityFilter = PetsView.RARITY_FILTER_ALL;
    }
    let t = this._rarityFilterIds.map((r) => this.getRarityFilterLabel(r));
    this._ignoreRarityFilterEvents = true;
    try {
      let r = this.isRarityFilterEnabled() ? this._selectedRarityFilter : PetsView.RARITY_FILTER_ALL;
      childByName.populate(t);
      childByName.selection = Math.max(0, this._rarityFilterIds.indexOf(r));
    } finally {
      this._ignoreRarityFilterEvents = false;
    }
    if (this.isRarityFilterEnabled()) {
      childByName.enable();
    } else {
      childByName.disable();
    }
  }
  getAvailableTypeFilterIds() {
    let e = [];
    let pets = this._model?.pets ?? null;
    if (pets != null)
      for (let r of pets.getValues())
        if (!e.includes(r.typeId)) {
          e.push(r.typeId);
        }
    e.sort((r, a) => r - a);
    e.unshift(PetsView.TYPE_FILTER_ALL);
    return e;
  }
  getAvailableRarityFilterIds() {
    let e = [PetsView.RARITY_FILTER_ALL];
    let pets = this._model?.pets ?? null;
    if (pets != null)
      for (let r of pets.getValues())
        if (!(r.typeId !== PetTypeEnum.MONSTERPLANT || r.rarityLevel < 0 || e.includes(r.rarityLevel))) {
          e.push(r.rarityLevel);
        }
    e.sort((r, a) => r - a);
    if (e.indexOf(PetsView.RARITY_FILTER_ALL) > 0) {
      e.splice(e.indexOf(PetsView.RARITY_FILTER_ALL), 1);
      e.unshift(PetsView.RARITY_FILTER_ALL);
    }
    return e;
  }
  getVisiblePetIds(e = null) {
    let t = [];
    let pets = this._model?.pets ?? null;
    let a = e ?? pets?.getKeys() ?? [];
    if (pets == null) return t;
    for (let s of a) {
      let value = pets.getValue(s);
      if (value != null && this.passesFilter(value)) {
        t.push(s);
      }
    }
    return t;
  }
  passesFilter(petData) {
    if (
      petData == null ||
      (this._locationFilter === 1 && petData.room != null) ||
      (this._locationFilter === 2 && petData.room == null) ||
      (this._selectedTypeFilter !== PetsView.TYPE_FILTER_ALL && petData.typeId !== this._selectedTypeFilter) ||
      (this.isRarityFilterEnabled() &&
        this._selectedRarityFilter !== PetsView.RARITY_FILTER_ALL &&
        petData.rarityLevel !== this._selectedRarityFilter)
    )
      return false;
    let searchTerm = this.getSearchTerm();
    if (searchTerm.length > 0) {
      let r = petData.name != null ? petData.name.toLowerCase() : "";
      let a = this.getPetTypeLabel(petData.typeId).toLowerCase();
      if (!r.includes(searchTerm) && !a.includes(searchTerm)) return false;
    }
    return true;
  }
  getSearchTerm() {
    return this._view?.findChildByName("filter")?.caption.toLowerCase() ?? "";
  }
  getSelectedTypeFilter(e) {
    if (e == null || this._typeFilterIds.length === 0) return PetsView.TYPE_FILTER_ALL;
    let t = e.selection;
    if (t < 0 || t >= this._typeFilterIds.length) {
      t = 0;
    }
    return this._typeFilterIds[t] ?? PetsView.TYPE_FILTER_ALL;
  }
  getSelectedRarityFilter(e) {
    if (e == null || this._rarityFilterIds.length === 0) return PetsView.RARITY_FILTER_ALL;
    let t = e.selection;
    if (t < 0 || t >= this._rarityFilterIds.length) {
      t = 0;
    }
    return this._rarityFilterIds[t] ?? PetsView.RARITY_FILTER_ALL;
  }
  isRarityFilterEnabled() {
    return this._selectedTypeFilter === PetTypeEnum.MONSTERPLANT;
  }
  getRarityFilterLabel(e) {
    return e === PetsView.RARITY_FILTER_ALL
      ? (this._model?.controller.localization?.getLocalization("inventory.pets.filter.rarity.all") ?? "")
      : String(e);
  }
  getPetTypeLabel(e) {
    return this._model?.controller.localization?.getLocalization(`pet.type.${e}`) ?? `pet.type.${e}`;
  }
};
