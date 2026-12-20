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
  removePet(petId) {
    if (!this._isInitialized) return;
    let gridItem = this._gridItems.remove(petId);
    if (gridItem != null) {
      if (gridItem.window != null) {
        this._grid?.removeGridItem(gridItem.window);
      }
      if (this._selectedGridItem === gridItem) {
        this._selectedGridItem = null;
        this.selectFirst();
      }
      gridItem.dispose();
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
  updatePet(petData) {
    this._gridItems.getValue(petData.id)?.updatePet(petData);
  }
  showHolidayError() {
    this._windowManager?.alert(
      this.text("inventory.pets.sendtoholiday.title", "Send your pet to holiday?"),
      this.text("inventory.pets.sendtoholiday.error", "Your pet could not be sent on holiday."),
      0,
      (dialog) => {
        if (dialog != null && typeof dialog == "object" && "dispose" in dialog && typeof dialog.dispose == "function") {
          dialog.dispose();
        }
      },
    );
  }
  text(key, defaultText) {
    return this._model?.controller.localization?.getLocalization(key, defaultText) ?? defaultText;
  }
  placePetToRoom(petId, fromDrag = false) {
    this._model?.placePetToRoom(petId, fromDrag);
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
    let state = PetsView.STATE_CONTENT;
    if (this._model?.isListInitialized() ?? false) {
      if (pets == null || pets.length === 0) {
        state = PetsView.STATE_EMPTY;
      }
    } else {
      state = PetsView.STATE_INITIALIZING;
    }
    if (this._currentState !== state) {
      this._currentState = state;
      this.updateContainerVisibility();
      if (this._currentState === PetsView.STATE_CONTENT) {
        this.updateGrid();
        this.updatePreview();
      }
    }
  }
  getPetImage(petData, direction, fullImage, petsGridItem = null, size = 64, posture = null) {
    let figureData = petData.figureData;
    let imageData = null;
    let color = Number.parseInt(figureData.color, 16);
    let customParts = [];
    for (let i = 0; i < figureData.customPartCount * 3; i += 3)
      customParts.push(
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
        color,
        new Vector3d(direction * 45),
        size,
        this,
        fullImage,
        0,
        customParts,
        posture,
      ) ?? null;
    if (petImage != null) {
      imageData = petImage.data;
      if (petsGridItem != null) {
        petsGridItem.imageDownloadId = petImage.id;
      } else {
        if (fullImage) {
          this._previewImageId = petImage.id;
        }
      }
    }
    if (imageData == null) {
      imageData = new BitmapData(30, 30, false, 4289374890);
    }
    return imageData;
  }
  imageReady(callbackId, bitmapData) {
    if (callbackId === this._previewImageId) {
      this.updatePreview(this._selectedGridItem);
      return;
    }
    for (let gridItem of this._gridItems.getValues())
      if (gridItem.imageDownloadId === callbackId) {
        gridItem.setPetImage(bitmapData);
        return;
      }
  }
  imageFailed(callbackId) {}
  selectById(petId) {
    this.setSelectedGridItem(this._gridItems.getValue(petId) ?? null);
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
    let selectedPetId = this._selectedGridItem?.pet?.id ?? -1;
    if (selectedPetId === -1 || !visiblePetIds.includes(selectedPetId)) {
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
    let previewContainer = this._view.findChildByName("preview_container");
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
        if (previewContainer != null) {
          previewContainer.visible = false;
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
        if (previewContainer != null) {
          previewContainer.visible = false;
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
        if (previewContainer != null) {
          previewContainer.visible = true;
        }
        break;
    }
  }
  updatePreview(petsGridItem = null) {
    if (this._view == null) return;
    let previewImage;
    let petName;
    let typeLabel;
    let pet = petsGridItem?.pet ?? null;
    let imageSize = 64;
    let direction = 4;
    let fullImage = true;
    let posture = null;
    this._previewImageId = -1;
    if (petsGridItem == null || petsGridItem.pet == null) {
      previewImage = new BitmapData(1, 1);
      petName = "";
      typeLabel = "";
    } else {
      let pet = petsGridItem.pet;
      petName = pet.name;
      typeLabel = this.getPetTypeLabel(pet.typeId);
      if (pet.typeId === PetTypeEnum.MONSTERPLANT) {
        direction = 2;
        fullImage = true;
        posture = pet.level >= 7 ? "std" : `grw${pet.level}`;
      }
      previewImage = this.getPetImage(pet, direction, fullImage, null, imageSize, posture);
    }
    let childByName = this._view.findChildByName("preview_text");
    let childByName2 = this._view.findChildByName("preview_description");
    if (childByName != null) {
      childByName.caption = petName;
    }
    if (childByName2 != null) {
      childByName2.caption = typeLabel;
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
    let placeButton = this._view.findChildByName("place_button");
    if (placeButton != null) {
      placeButton.visible = pet != null && (room == null || room.id !== this._model?.roomSession?.roomId);
      placeButton.caption =
        room != null
          ? this.text("inventory.pets.goto.your.pet", "Go to your pet")
          : this.text("inventory.pets.placetoroom", "Place in room");
      if (pet != null && (room != null || isRoomOwner || arePetsAllowed)) {
        placeButton.enable();
      } else {
        placeButton.disable();
      }
    }
    let retireButton = this._view.findChildByName("retire_pet_button");
    if (retireButton != null) {
      retireButton.visible = pet != null && (this._model?.canSendToHoliday(pet.id) ?? false);
      retireButton.caption = this.text("inventory.pets.sendtoholiday.button", "Send to holiday");
    }
    let previewContainer = this._view.findChildByName("preview_container");
    let previewImageWindow = this._view.findChildByName("preview_image");
    if (
      previewContainer != null &&
      this._grid != null &&
      childByName != null &&
      previewImageWindow != null &&
      childByName2 != null &&
      childByName3 != null &&
      placeButton != null &&
      retireButton != null
    ) {
      let W = previewContainer.height - 4;
      retireButton.y = W - retireButton.height;
      placeButton.y = (retireButton.visible ? retireButton.y - 4 : W) - placeButton.height;
      let buttonsTop = placeButton.visible ? placeButton.y : W;
      childByName3.y = buttonsTop - 5 - childByName3.height;
      let k = buttonsTop - 24 - (childByName3.visible ? childByName3.height : 0);
      let descriptionMaxY = (childByName3.visible ? childByName3.y : buttonsTop) - childByName2.height - 1;
      let maxImageHeight = 152;
      let imageHeight = Math.min(maxImageHeight, previewImage.height);
      let nameHeight = childByName.height + 2;
      childByName.y = Math.max(this._grid.y, Math.min(32, descriptionMaxY - imageHeight - nameHeight));
      previewImageWindow.y = childByName.y + nameHeight;
      childByName2.y = Math.max(k, Math.min(previewImageWindow.y + imageHeight, descriptionMaxY));
      previewImageWindow.height = Math.min(maxImageHeight, Math.max(1, childByName2.y - previewImageWindow.y));
    }
    if (previewImageWindow != null) {
      let bitmapData = new BitmapData(previewImageWindow.width, previewImageWindow.height, true, 0);
      bitmapData.copyPixels(
        previewImage,
        previewImage.rect,
        new FlashPoint((bitmapData.width - previewImage.width) / 2, (bitmapData.height - previewImage.height) / 2),
      );
      previewImageWindow.bitmap?.dispose();
      previewImageWindow.bitmap = bitmapData;
    }
    previewImage.dispose();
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
    let dialog = this._windowManager.buildModalDialogFromXML(content);
    let rootWindow = dialog?.rootWindow;
    let childByName = rootWindow?.findChildByName("message");
    let childByName2 = rootWindow?.findChildByName("holiday_icon");
    let childByName3 = rootWindow?.findChildByName("ok");
    if (dialog == null || rootWindow == null || childByName == null || childByName2 == null || childByName3 == null) {
      dialog?.dispose();
      return;
    }
    this._holidayConfirmDialog = dialog;
    let title = this.text("inventory.pets.sendtoholiday.title", "Send your pet to holiday?");
    let description = this.text("inventory.pets.sendtoholiday.description", "Send this pet on holiday permanently?");
    let raw =
      this._model.controller.localization?.getLocalizationRaw("inventory.trading.info.creditvalue")?.raw ??
      "%value% credits";
    let creditText =
      holidayCreditValue > 0
        ? `

${raw.replace("%value%", String(holidayCreditValue))}`
        : "";
    rootWindow.caption = title;
    childByName.text = `${pet.name}

${description}${creditText}`;
    let content2 = this._assetSource?.getAssetByName("notif_image_pet_holiday_100_png")?.content;
    if (content2 instanceof BitmapData) {
      childByName2.bitmap = content2;
    }
    rootWindow.height += Math.max(childByName.bottom, childByName2.bottom) + 12 - childByName3.y;
    rootWindow.center();
    let closeDialog = __name(() => {
      dialog.dispose();
      this._holidayConfirmDialog = null;
    }, "close");
    rootWindow.findChildByName("cancel")?.addEventListener(WindowMouseEvent.CLICK, closeDialog);
    rootWindow.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, closeDialog);
    childByName3.addEventListener(WindowMouseEvent.CLICK, () => {
      closeDialog();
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
    this._view.procedure = (...args) => this.windowEventProc(args[0], args[1]);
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
    let labels = [
      this._model?.controller.localization?.getLocalization("inventory.pets.filter.type.all", "All types") ??
        "All types",
      ...this._typeFilterIds.slice(1).map((petType) => this.getPetTypeLabel(petType)),
    ];
    this._ignoreTypeFilterEvents = true;
    try {
      childByName.populate(labels);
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
    let labels = this._rarityFilterIds.map((rarityLevel) => this.getRarityFilterLabel(rarityLevel));
    this._ignoreRarityFilterEvents = true;
    try {
      let activeRarityFilter = this.isRarityFilterEnabled() ? this._selectedRarityFilter : PetsView.RARITY_FILTER_ALL;
      childByName.populate(labels);
      childByName.selection = Math.max(0, this._rarityFilterIds.indexOf(activeRarityFilter));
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
    let typeIds = [];
    let pets = this._model?.pets ?? null;
    if (pets != null)
      for (let pet of pets.getValues())
        if (!typeIds.includes(pet.typeId)) {
          typeIds.push(pet.typeId);
        }
    typeIds.sort((typeA, typeB) => typeA - typeB);
    typeIds.unshift(PetsView.TYPE_FILTER_ALL);
    return typeIds;
  }
  getAvailableRarityFilterIds() {
    let rarityIds = [PetsView.RARITY_FILTER_ALL];
    let pets = this._model?.pets ?? null;
    if (pets != null)
      for (let pet of pets.getValues())
        if (!(pet.typeId !== PetTypeEnum.MONSTERPLANT || pet.rarityLevel < 0 || rarityIds.includes(pet.rarityLevel))) {
          rarityIds.push(pet.rarityLevel);
        }
    rarityIds.sort((rarityA, rarityB) => rarityA - rarityB);
    if (rarityIds.indexOf(PetsView.RARITY_FILTER_ALL) > 0) {
      rarityIds.splice(rarityIds.indexOf(PetsView.RARITY_FILTER_ALL), 1);
      rarityIds.unshift(PetsView.RARITY_FILTER_ALL);
    }
    return rarityIds;
  }
  getVisiblePetIds(petIds = null) {
    let visibleIds = [];
    let pets = this._model?.pets ?? null;
    let candidateIds = petIds ?? pets?.getKeys() ?? [];
    if (pets == null) return visibleIds;
    for (let petId of candidateIds) {
      let value = pets.getValue(petId);
      if (value != null && this.passesFilter(value)) {
        visibleIds.push(petId);
      }
    }
    return visibleIds;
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
      let petName = petData.name != null ? petData.name.toLowerCase() : "";
      let typeLabel = this.getPetTypeLabel(petData.typeId).toLowerCase();
      if (!petName.includes(searchTerm) && !typeLabel.includes(searchTerm)) return false;
    }
    return true;
  }
  getSearchTerm() {
    return this._view?.findChildByName("filter")?.caption.toLowerCase() ?? "";
  }
  getSelectedTypeFilter(dropMenu) {
    if (dropMenu == null || this._typeFilterIds.length === 0) return PetsView.TYPE_FILTER_ALL;
    let selection = dropMenu.selection;
    if (selection < 0 || selection >= this._typeFilterIds.length) {
      selection = 0;
    }
    return this._typeFilterIds[selection] ?? PetsView.TYPE_FILTER_ALL;
  }
  getSelectedRarityFilter(dropMenu) {
    if (dropMenu == null || this._rarityFilterIds.length === 0) return PetsView.RARITY_FILTER_ALL;
    let selection = dropMenu.selection;
    if (selection < 0 || selection >= this._rarityFilterIds.length) {
      selection = 0;
    }
    return this._rarityFilterIds[selection] ?? PetsView.RARITY_FILTER_ALL;
  }
  isRarityFilterEnabled() {
    return this._selectedTypeFilter === PetTypeEnum.MONSTERPLANT;
  }
  getRarityFilterLabel(rarityLevel) {
    return rarityLevel === PetsView.RARITY_FILTER_ALL
      ? (this._model?.controller.localization?.getLocalization("inventory.pets.filter.rarity.all") ?? "")
      : String(rarityLevel);
  }
  getPetTypeLabel(typeId) {
    return this._model?.controller.localization?.getLocalization(`pet.type.${typeId}`) ?? `pet.type.${typeId}`;
  }
};
