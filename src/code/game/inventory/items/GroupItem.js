var GroupItem = class GroupItem {
  constructor(
    model,
    type,
    category,
    roomEngine,
    showRecyclable,
    stuffData,
    extra = Number.NaN,
    icon = null,
    holdImageInit = false,
    alignment = "center",
  ) {
    this._model = model;
    this._type = type;
    this._category = category;
    this._roomEngine = roomEngine;
    this._showRecyclable = showRecyclable;
    this._stuffData = stuffData;
    this._extra = extra;
    this._icon = icon;
    this._holdImageInit = holdImageInit;
    this._alignment = alignment;
    this._model.soundManager?.events?.addEventListener?.(
      SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED,
      this.onSongInfoReceivedEvent,
    );
  }
  static {
    __name(this, "GroupItem");
  }
  static THUMB_WINDOW_LAYOUT = 0;
  _creationIndex = GroupItem.THUMB_WINDOW_LAYOUT++;
  static THUMB_XML = "inventory_thumb_xml";
  static THUMB_COLOR_NORMAL = 13421772;
  static THUMB_COLOR_UNSEEN = 10275685;
  static THUMB_BLEND_ITEMS_AVAILABLE = 1;
  static THUMB_BLEND_ITEMS_NOT_AVAILABLE = 0.2;
  _items = new HabboMap();
  _window = null;
  _locked = false;
  _selected = false;
  _iconCallbackId = 0;
  _iconImage = null;
  _isImageInited = false;
  _bGCOLOR = null;
  _hasUnseenItems = false;
  _isMouseDown = false;
  _isInitialized = false;
  _name = "";
  _description = "";
  _pendingSongInfoId = -1;
  _selectedItemIndex = -1;
  _furniDataCache = null;
  get isImageInited() {
    return this._isInitialized && this._isImageInited;
  }
  get isIconLoaded() {
    return this._iconCallbackId === -1;
  }
  get window() {
    if (!this._isInitialized) {
      this.initWindow();
    }
    return this._window == null || this._window.disposed ? null : this._window;
  }
  get isLocked() {
    return this._locked;
  }
  set isLocked(locked) {
    this._locked = locked;
  }
  get isSelected() {
    return this._selected;
  }
  set isSelected(selected) {
    if (this._selected !== selected) {
      this._selected = selected;
      this.updateSelectionVisual();
    }
  }
  get type() {
    return this._type;
  }
  get iconImage() {
    return this._iconImage;
  }
  set iconImage(iconImage) {
    this._iconImage = iconImage;
  }
  get iconCallbackId() {
    return this._iconCallbackId;
  }
  set iconCallbackId(iconCallbackId) {
    this._iconCallbackId = iconCallbackId;
  }
  get category() {
    return this._category;
  }
  get stuffData() {
    return this._stuffData;
  }
  get extra() {
    return this._extra;
  }
  set showRecyclable(showRecyclable) {
    if (this._showRecyclable !== showRecyclable) {
      this._showRecyclable = showRecyclable;
      this.updateRecycleStatusVisual();
    }
  }
  get hasUnseenItems() {
    return this._hasUnseenItems;
  }
  set hasUnseenItems(hasUnseenItems) {
    if (this._hasUnseenItems !== hasUnseenItems) {
      this._hasUnseenItems = hasUnseenItems;
      this.updateBackgroundVisual();
    }
  }
  get alignment() {
    return this._alignment;
  }
  get isWallItem() {
    return this.getAt(0)?.isWallItem ?? false;
  }
  get flatId() {
    return this.getAt(0)?.flatId ?? -1;
  }
  get isGroupable() {
    return this.getAt(0)?.groupable ?? true;
  }
  get isRented() {
    return this.getAt(0)?.isRented ?? false;
  }
  get name() {
    let nameLocalizationKey = this.nameLocalizationKey;
    return nameLocalizationKey != null
      ? this.getLocalizedText(nameLocalizationKey)
      : this._category === FurniCategory.TRAX_SONG || this._category === FurniCategory.POSTER
        ? this._name
        : (this.furniData?.localizedName ?? this._name);
  }
  get nameLanguageCode() {
    let nameLocalizationKey = this.nameLocalizationKey;
    if (nameLocalizationKey != null) {
      let localization = this._model.controller.localization;
      return localization?.getLanguageLocalization(nameLocalizationKey, "")
        ? localization.getActiveLocalizationDefinition()?.languageCode
        : void 0;
    }
    if (!(this._category === FurniCategory.TRAX_SONG || this._category === FurniCategory.POSTER))
      return this.furniData?.translationLanguage;
  }
  get description() {
    let roomItemLocalizationKeyPrefix = this.roomItemLocalizationKeyPrefix;
    return roomItemLocalizationKeyPrefix == null
      ? this._description
      : this.getLocalizedText(`${roomItemLocalizationKeyPrefix}.desc`);
  }
  get nameLocalizationKey() {
    let roomItemLocalizationKeyPrefix = this.roomItemLocalizationKeyPrefix;
    if (roomItemLocalizationKeyPrefix != null) return `${roomItemLocalizationKeyPrefix}.name`;
    let posterItem = this._category === FurniCategory.POSTER ? this.peek() : null;
    return posterItem == null ? void 0 : `poster_${posterItem.stuffData.getLegacyString()}_name`;
  }
  get roomItemLocalizationKeyPrefix() {
    switch (this._category) {
      case FurniCategory.WALL_PAPER:
        return "inventory.furni.item.wallpaper";
      case FurniCategory.FLOOR:
        return "inventory.furni.item.floor";
      case FurniCategory.LANDSCAPE:
        return "inventory.furni.item.landscape";
      default:
        return;
    }
  }
  getLocalizedText(key) {
    let localization = this._model.controller.localization;
    return localization?.getLanguageLocalization(key, localization.getDefaultLocalization(key)) ?? "";
  }
  get furniData() {
    if (this._furniDataCache != null) return this._furniDataCache;
    let furnitureItem = this.peek();
    if (furnitureItem == null) return null;
    let productType = furnitureItem.isWallItem ? ProductTypeEnum.PRODUCT_TYPE_ITEM : ProductTypeEnum.PRODUCT_TYPE_STUFF;
    this._furniDataCache = this._model.controller.getFurnitureData(furnitureItem.type, productType);
    return this._furniDataCache;
  }
  get className() {
    return this.furniData?.className ?? "";
  }
  dispose() {
    this._model.soundManager?.events?.removeEventListener?.(
      SongInfoReceivedEvent.TRAX_SONG_INFO_RECEIVED,
      this.onSongInfoReceivedEvent,
    );
    this._roomEngine = null;
    this._bGCOLOR = null;
    this._items.dispose();
    this._window?.dispose();
    this._window = null;
  }
  removeIntervalProcedure() {
    if (this._window != null) {
      this._window.procedure = null;
    }
  }
  initImage(showLoadingImage = true) {
    if (this._iconImage != null || this._isImageInited || this._roomEngine == null) return false;
    let iconResult;
    if (this.isWallItem) {
      iconResult = this._roomEngine.getWallItemIcon(this._type, this, this._stuffData.getLegacyString());
    } else {
      iconResult = this._roomEngine.getFurnitureIcon(this._type, this, String(this._extra), this._stuffData);
    }
    return iconResult == null
      ? false
      : (iconResult.id > 0
          ? (showLoadingImage && this.setLoadingImage(iconResult.data), (this._iconCallbackId = iconResult.id))
          : (this.setFinalImage(iconResult.data), (this._iconCallbackId = -1)),
        (this._isImageInited = true),
        iconResult.id > 0);
  }
  push(furnitureItem, hasUnseenItems = false) {
    let value = this._items.getValue(furnitureItem.id);
    if (value == null) {
      this._items.add(furnitureItem.id, furnitureItem);
    } else {
      value.locked = false;
      value.update(furnitureItem);
    }
    if (this._name.length === 0 && this.nameLocalizationKey == null) {
      this._name = this.getFurniItemName();
    }
    if (this._description.length === 0 && this.roomItemLocalizationKeyPrefix == null) {
      this._description = this.getFurniItemDesc();
    }
    if (hasUnseenItems !== this._hasUnseenItems) {
      this._hasUnseenItems = hasUnseenItems;
      this.updateBackgroundVisual();
    }
    this.updateItemCountVisual();
    this.updateSelectionVisual();
    this.updateRentStateVisual();
  }
  unshift(furnitureItem) {
    let value = this._items.getValue(furnitureItem.id);
    if (value == null) {
      this._items.unshift(furnitureItem.id, furnitureItem);
    } else {
      value.locked = false;
      value.update(furnitureItem);
    }
    this.updateAllThumbDataVisuals();
  }
  pop() {
    if (this._items.length === 0) return null;
    let withIndex = this._items.getWithIndex(this._items.length - 1);
    if (withIndex != null) {
      this._items.remove(withIndex.id);
    }
    this.updateAllThumbDataVisuals();
    return withIndex;
  }
  peek() {
    return this._selectedItemIndex >= 0 && this._selectedItemIndex < this._items.length
      ? this._items.getWithIndex(this._selectedItemIndex)
      : this._items.length > 0
        ? this._items.getWithIndex(this._items.length - 1)
        : null;
  }
  getAt(index) {
    return this._items.getWithIndex(index);
  }
  getItemsForTrade(count) {
    let items = [];
    let oneForTrade = this.getOneForTrade();
    if (oneForTrade == null) return items;
    for (let index = 0; index < this._items.length && items.length < count; index++) {
      let withIndex = this._items.getWithIndex(index);
      if (withIndex != null && !withIndex.locked && withIndex.tradeable && withIndex.type === oneForTrade.type) {
        items.push(withIndex);
      }
    }
    return items;
  }
  getOneForTrade() {
    if (this._selectedItemIndex >= 0 && this._selectedItemIndex < this._items.length) {
      let withIndex = this._items.getWithIndex(this._selectedItemIndex);
      if (withIndex != null && !withIndex.locked && withIndex.tradeable) return withIndex;
    }
    for (let i = 0; i < this._items.length; i++) {
      let withIndex = this._items.getWithIndex(i);
      if (withIndex != null && !withIndex.locked && withIndex.tradeable) return withIndex;
    }
    return null;
  }
  getOneForRecycle() {
    for (let i = 0; i < this._items.length; i++) {
      let withIndex = this._items.getWithIndex(i);
      if (withIndex != null && !withIndex.locked && withIndex.recyclable) {
        this.addLockTo(withIndex.id);
        return withIndex;
      }
    }
    return null;
  }
  getOneForSelling() {
    for (let i = 0; i < this._items.length; i++) {
      let withIndex = this._items.getWithIndex(i);
      if (withIndex != null && !withIndex.locked && withIndex.sellable) return withIndex;
    }
    return null;
  }
  getFurniIds() {
    return this._items.getValues().map((furnitureItem) => furnitureItem.id);
  }
  getNonRentedFurnitureIds() {
    return this._items
      .getValues()
      .filter((furnitureItem) => !furnitureItem.isRented)
      .map((furnitureItem) => furnitureItem.id);
  }
  lockAllSellable() {
    if (this._items.disposed) return [];
    let lockedItems = [];
    for (let furnitureItem of this._items.getValues())
      if (furnitureItem.sellable && !furnitureItem.locked) {
        furnitureItem.locked = true;
        lockedItems.push(furnitureItem);
      }
    this.updateItemCountVisual();
    return lockedItems;
  }
  removeLocks(itemIds) {
    let hasChanged = false;
    for (let i = 0; i < this._items.length; i++) {
      let furnitureItem = this._items.getWithIndex(i);
      if (furnitureItem != null && itemIds.has(furnitureItem.id)) {
        furnitureItem.locked = false;
        hasChanged = true;
      }
    }
    if (hasChanged) {
      this.updateItemCountVisual();
      this.updateRecycleStatusVisual();
    }
  }
  addLockTo(itemId) {
    let value = this._items.getValue(itemId);
    return value == null ? false : ((value.locked = true), this.updateItemCountVisual(), true);
  }
  updateLocks(lockedRefs) {
    let hasChanged = false;
    for (let furnitureItem of this._items.getValues()) {
      let isLocked = lockedRefs.includes(furnitureItem.ref);
      if (furnitureItem.locked !== isLocked) {
        furnitureItem.locked = isLocked;
        hasChanged = true;
      }
    }
    if (hasChanged) {
      this.updateItemCountVisual();
    }
  }
  removeLockFrom(itemId) {
    let value = this._items.getValue(itemId);
    return value == null
      ? false
      : ((value.locked = false), this.updateItemCountVisual(), this.updateRecycleStatusVisual(), true);
  }
  removeAllLocks() {
    let hasChanged = false;
    for (let furnitureItem of this._items.getValues())
      if (furnitureItem.locked) {
        furnitureItem.locked = false;
        hasChanged = true;
      }
    if (hasChanged) {
      this.updateItemCountVisual();
    }
  }
  get itemCount() {
    return this._items.length;
  }
  getTotalCount() {
    return this._category === FurniCategory.POST_IT
      ? this._items
          .getValues()
          .reduce((total, furnitureItem) => total + Number.parseInt(furnitureItem.stuffData.getLegacyString(), 10), 0)
      : this._items.length;
  }
  getRecyclableCount() {
    return this._items.getValues().filter((furnitureItem) => furnitureItem.recyclable && !furnitureItem.locked).length;
  }
  getTradeableCount(ignoreLocked = true) {
    return this._items
      .getValues()
      .filter((furnitureItem) => furnitureItem.tradeable && (!ignoreLocked || !furnitureItem.locked)).length;
  }
  remove(itemId) {
    let removedItem = this._items.remove(itemId);
    if (removedItem != null) {
      this.updateAllThumbDataVisuals();
    }
    return removedItem;
  }
  getItem(itemId) {
    return this._items.getValue(itemId) ?? null;
  }
  replaceItem(itemId, furnitureItem) {
    if (!this._items.replace(itemId, furnitureItem)) {
      this._items.add(itemId, furnitureItem);
    }
    this.updateAllThumbDataVisuals();
  }
  getMinimumItemsToShowCounter() {
    return 2;
  }
  getUnlockedCount() {
    return this._category === FurniCategory.POST_IT
      ? this.getTotalCount()
      : this._items.getValues().filter((furnitureItem) => !furnitureItem.locked).length;
  }
  updateAllThumbDataVisuals() {
    if (!(this._window == null || this._window.disposed)) {
      this.updateItemImageVisual();
      this.updateBackgroundVisual();
      this.updateItemCountVisual();
      this.updateRecycleStatusVisual();
      this.updateSelectionVisual();
      this.updateRentStateVisual();
    }
  }
  imageReady(callbackId, iconImage) {
    if (!(this._window == null || this._window.disposed || this._iconCallbackId !== callbackId)) {
      this._iconImage = iconImage;
      this._iconCallbackId = -1;
      this.updateItemImageVisual();
    }
  }
  imageFailed(callbackId) {}
  isNft() {
    return this.className.indexOf("nft_") === 0;
  }
  get selectedItemIndex() {
    if (this._selectedItemIndex >= this._items.length) {
      this._selectedItemIndex = Math.max(0, this._items.length - 1);
    }
    return this._selectedItemIndex;
  }
  set selectedItemIndex(selectedItemIndex) {
    if (selectedItemIndex >= this._items.length) {
      selectedItemIndex = 0;
    }
    this._selectedItemIndex = selectedItemIndex;
  }
  createWindow() {
    this._window = this._model.createItemWindow(GroupItem.THUMB_XML);
  }
  setFinalImage(iconImage) {
    this._iconImage = iconImage;
    this._isImageInited = true;
    this._iconCallbackId = -1;
    this.updateItemImageVisual();
  }
  setLoadingImage(iconImage) {
    this._iconImage = iconImage;
    this._isImageInited = true;
    this.updateItemImageVisual();
  }
  updateRentStateVisual() {
    if (this._window == null || this._window.disposed) return;
    let furnitureItem = this.getAt(0);
    let rentState = this._window.findChildByName("rent_state");
    if (rentState == null || furnitureItem == null || !this.isRented) {
      if (rentState != null) {
        rentState.visible = false;
      }
      return;
    }
    rentState.visible = true;
    let integer = this._model.controller.getInteger("purchase.rent.warning_duration_seconds", 172800);
    rentState.assetUri = furnitureItem.hasRentPeriodStarted
      ? furnitureItem.secondsToExpiration < integer
        ? "inventory_thumb_rent_ending"
        : "inventory_thumb_rent_started"
      : "inventory_thumb_rent_not_started";
  }
  updateItemCountVisual() {
    if (this._window == null) return;
    let unlockedCount = this.getUnlockedCount();
    let showCounter = unlockedCount >= this.getMinimumItemsToShowCounter();
    let numberContainer = this._window.findChildByName("number_container");
    if (numberContainer != null) {
      numberContainer.visible = showCounter;
    }
    let number = this._window.findChildByName("number");
    if (showCounter && number != null) {
      number.text = String(unlockedCount);
    }
    let bitmap = this._window.findChildByName("bitmap");
    if (bitmap != null) {
      bitmap.blend =
        unlockedCount <= 0 ? GroupItem.THUMB_BLEND_ITEMS_NOT_AVAILABLE : GroupItem.THUMB_BLEND_ITEMS_AVAILABLE;
    }
  }
  updateBackgroundVisual() {
    if (this._window != null) {
      if (this._bGCOLOR == null) {
        this._bGCOLOR = this._window.findChildByTag("BG_COLOR");
      }
      if (this._bGCOLOR != null) {
        this._bGCOLOR.color = this._hasUnseenItems ? GroupItem.THUMB_COLOR_UNSEEN : GroupItem.THUMB_COLOR_NORMAL;
      }
    }
  }
  updateSelectionVisual() {
    if (this._window == null) return;
    let outline = this._window.findChildByName("outline");
    if (outline != null) {
      outline.visible = this.isSelected;
    }
  }
  updateRecycleStatusVisual() {
    if (this._window == null) return;
    let recyclableContainer = this._window.findChildByName("recyclable_container");
    if (recyclableContainer != null) {
      recyclableContainer.visible = this._showRecyclable && this.getRecyclableCount() > 0;
    }
  }
  updateItemImageVisual() {
    if (this._window == null) return;
    let uniqueItemOverlayContainer = this._window.findChildByName("unique_item_overlay_container");
    let rarityItemOverlayContainer = this._window.findChildByName("rarity_item_overlay_container");
    let chestOverlayContainer = this._window.findChildByName("chest_overlay_container");
    let uniqueBackgroundBitmap = this._window.findChildByName("unique_item_background_bitmap");
    let chestBackgroundBitmap = this._window.findChildByName("chest_background_bitmap");
    if (uniqueItemOverlayContainer != null) {
      uniqueItemOverlayContainer.visible = false;
    }
    if (rarityItemOverlayContainer != null) {
      rarityItemOverlayContainer.visible = false;
    }
    if (chestOverlayContainer != null) {
      chestOverlayContainer.visible = false;
    }
    if (uniqueBackgroundBitmap != null) {
      uniqueBackgroundBitmap.visible = false;
    }
    if (chestBackgroundBitmap != null) {
      chestBackgroundBitmap.visible = false;
    }
    if (this._stuffData.uniqueSerialNumber > 0 && uniqueItemOverlayContainer?.widget != null) {
      let widget = uniqueItemOverlayContainer.widget;
      widget.serialNumber = this._stuffData.uniqueSerialNumber;
      widget.seriesSize = this._stuffData.uniqueSeriesSize;
      widget.animated = true;
      uniqueItemOverlayContainer.visible = true;
      if (uniqueBackgroundBitmap != null) {
        uniqueBackgroundBitmap.visible = true;
      }
    } else if (this._stuffData.rarityLevel >= 0 && rarityItemOverlayContainer?.widget != null) {
      let widget = rarityItemOverlayContainer.widget;
      widget.rarityLevel = this._stuffData.rarityLevel;
      rarityItemOverlayContainer.visible = true;
    } else if (
      (this._category === FurniCategory.COINS_CHEST || this._category === FurniCategory.FURNI_CHEST) &&
      chestOverlayContainer?.widget != null
    ) {
      let widget = chestOverlayContainer.widget;
      let chestColor = this._category === FurniCategory.COINS_CHEST ? "gold" : "brown";
      widget.contentsCount = this._stuffData.contentsCount;
      widget.color = chestColor;
      chestOverlayContainer.visible = true;
      if (chestBackgroundBitmap != null) {
        chestBackgroundBitmap.assetUri = `chest_overlay_${chestColor}_background`;
        chestBackgroundBitmap.visible = true;
      }
    }
    let iconBitmap = this._window.findChildByName("bitmap");
    if (iconBitmap != null) {
      iconBitmap.bitmap = this._iconImage;
    }
  }
  itemEventProc = __name((...args) => {
    let event = args[0];
    if (event != null)
      switch (event.type) {
        case WindowMouseEvent.UP:
          this._isMouseDown = false;
          this._model.cancelFurniInMover();
          break;
        case WindowMouseEvent.DOWN:
          this._model.removeSelections();
          this.isSelected = true;
          this._isMouseDown = true;
          this._model.updateActionView();
          this._model.categorySelection = this;
          break;
        case WindowMouseEvent.OUT:
          if (!this._isMouseDown || this._model.isTradingOpen) return;
          if (this._model.requestSelectedFurniPlacement(true)) {
            this._isMouseDown = false;
          }
          break;
        case WindowMouseEvent.CLICK:
          this._isMouseDown = false;
          break;
        case WindowMouseEvent.DOUBLE_CLICK:
          this._model.requestCurrentActionOnSelection();
          this._isMouseDown = false;
          break;
      }
  }, "itemEventProc");
  initWindow() {
    this.createWindow();
    if (this._window != null) {
      if (this._icon != null) {
        this.setFinalImage(this._icon);
      } else {
        if (!this._holdImageInit) {
          this.initImage();
        }
      }
      this._window.procedure = this.itemEventProc;
      this.updateBackgroundVisual();
      this.updateItemCountVisual();
      this.updateItemImageVisual();
      this.updateRecycleStatusVisual();
      this.updateSelectionVisual();
      this.updateRentStateVisual();
      this._isInitialized = true;
    }
  }
  getFurniItemName() {
    let furnitureItem = this.peek();
    if (furnitureItem == null) return "";
    let localizationKey;
    switch (this._category) {
      case FurniCategory.TRAX_SONG: {
        let songInfo = this._model.soundManager?.musicController?.getSongInfo(furnitureItem.extra) ?? null;
        return songInfo != null ? songInfo.name : (this.getSongInfo(furnitureItem), "");
      }
      default:
        localizationKey = this.isWallItem
          ? `wallItem.name.${furnitureItem.type}`
          : `roomItem.name.${furnitureItem.type}`;
        break;
    }
    return this._model.controller.localization?.getLocalization(localizationKey) ?? "";
  }
  getFurniItemDesc() {
    let furnitureItem = this.peek();
    if (furnitureItem == null) return "";
    let localizationKey;
    switch (this._category) {
      case FurniCategory.POSTER:
        localizationKey = `poster_${furnitureItem.stuffData.getLegacyString()}_desc`;
        break;
      case FurniCategory.TRAX_SONG: {
        let songInfo = this._model.soundManager?.musicController?.getSongInfo(furnitureItem.extra) ?? null;
        return songInfo != null ? songInfo.creator : (this.getSongInfo(furnitureItem), "");
      }
      default:
        localizationKey = this.isWallItem
          ? `wallItem.desc.${furnitureItem.type}`
          : `roomItem.desc.${furnitureItem.type}`;
        break;
    }
    return this._model.controller.localization?.getLocalization(localizationKey) ?? "";
  }
  getSongInfo(furnitureItem) {
    if (furnitureItem == null || furnitureItem.category !== FurniCategory.TRAX_SONG) return;
    let extra = furnitureItem.extra;
    if ((this._model.soundManager?.musicController?.getSongInfo(extra) ?? null) == null) {
      this._model.soundManager?.musicController?.requestSongInfoWithoutSamples(extra);
      this._pendingSongInfoId = extra;
    } else {
      this._pendingSongInfoId = -1;
    }
  }
  onSongInfoReceivedEvent = __name((event) => {
    if (event.id === this._pendingSongInfoId) {
      this._pendingSongInfoId = -1;
      this._name = this.getFurniItemName();
      this._description = this.getFurniItemDesc();
      if (this._model.getSelectedItem() === this) {
        this._model.updateActionView();
      }
    }
  }, "onSongInfoReceivedEvent");
};
