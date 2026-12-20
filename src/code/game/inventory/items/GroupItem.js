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
      ? this._r380d74fbdea1e2(nameLocalizationKey)
      : this._category === FurniCategory.TRAX_SONG || this._category === FurniCategory.POSTER
        ? this._name
        : (this.furniData?.localizedName ?? this._name);
  }
  get _r56a2bcad0104c3() {
    let nameLocalizationKey = this.nameLocalizationKey;
    if (nameLocalizationKey != null) {
      let localization = this._model.controller.localization;
      return localization?._r3d86b014dec240(nameLocalizationKey, "")
        ? localization.getActiveLocalizationDefinition()?.languageCode
        : void 0;
    }
    if (!(this._category === FurniCategory.TRAX_SONG || this._category === FurniCategory.POSTER))
      return this.furniData?._rbfe288ce7df3d7;
  }
  get description() {
    let r68b83be3403ef0 = this._r68b83be3403ef0;
    return r68b83be3403ef0 == null ? this._description : this._r380d74fbdea1e2(`${r68b83be3403ef0}.desc`);
  }
  get nameLocalizationKey() {
    let r68b83be3403ef0 = this._r68b83be3403ef0;
    if (r68b83be3403ef0 != null) return `${r68b83be3403ef0}.name`;
    let t = this._category === FurniCategory.POSTER ? this.peek() : null;
    return t == null ? void 0 : `poster_${t.stuffData.getLegacyString()}_name`;
  }
  get _r68b83be3403ef0() {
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
  _r380d74fbdea1e2(e) {
    let localization = this._model.controller.localization;
    return localization?._r3d86b014dec240(e, localization._r003f477508e8e2(e)) ?? "";
  }
  get furniData() {
    if (this._furniDataCache != null) return this._furniDataCache;
    let e = this.peek();
    if (e == null) return null;
    let t = e.isWallItem ? ProductTypeEnum.PRODUCT_TYPE_ITEM : ProductTypeEnum.PRODUCT_TYPE_STUFF;
    this._furniDataCache = this._model.controller.getFurnitureData(e.type, t);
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
  initImage(e = true) {
    if (this._iconImage != null || this._isImageInited || this._roomEngine == null) return false;
    let t;
    if (this.isWallItem) {
      t = this._roomEngine.getWallItemIcon(this._type, this, this._stuffData.getLegacyString());
    } else {
      t = this._roomEngine.getFurnitureIcon(this._type, this, String(this._extra), this._stuffData);
    }
    return t == null
      ? false
      : (t.id > 0
          ? (e && this.setLoadingImage(t.data), (this._iconCallbackId = t.id))
          : (this.setFinalImage(t.data), (this._iconCallbackId = -1)),
        (this._isImageInited = true),
        t.id > 0);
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
    if (this._description.length === 0 && this._r68b83be3403ef0 == null) {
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
  getAt(e) {
    return this._items.getWithIndex(e);
  }
  getItemsForTrade(e) {
    let t = [];
    let oneForTrade = this.getOneForTrade();
    if (oneForTrade == null) return t;
    for (let a = 0; a < this._items.length && t.length < e; a++) {
      let withIndex = this._items.getWithIndex(a);
      if (withIndex != null && !withIndex.locked && withIndex.tradeable && withIndex.type === oneForTrade.type) {
        t.push(withIndex);
      }
    }
    return t;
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
    return this._items.getValues().map((e) => e.id);
  }
  getNonRentedFurnitureIds() {
    return this._items
      .getValues()
      .filter((e) => !e.isRented)
      .map((e) => e.id);
  }
  lockAllSellable() {
    let e = [];
    for (let t of this._items.getValues())
      if (t.sellable && !t.locked) {
        t.locked = true;
        e.push(t);
      }
    this.updateItemCountVisual();
    return e;
  }
  removeLocks(e) {
    let t = false;
    for (let r of this._items.getValues())
      if (e.has(r.id)) {
        r.locked = false;
        t = true;
      }
    if (t) {
      this.updateItemCountVisual();
      this.updateRecycleStatusVisual();
    }
  }
  addLockTo(e) {
    let value = this._items.getValue(e);
    return value == null ? false : ((value.locked = true), this.updateItemCountVisual(), true);
  }
  updateLocks(e) {
    let t = false;
    for (let r of this._items.getValues()) {
      let a = e.includes(r.ref);
      if (r.locked !== a) {
        r.locked = a;
        t = true;
      }
    }
    if (t) {
      this.updateItemCountVisual();
    }
  }
  removeLockFrom(e) {
    let value = this._items.getValue(e);
    return value == null
      ? false
      : ((value.locked = false), this.updateItemCountVisual(), this.updateRecycleStatusVisual(), true);
  }
  removeAllLocks() {
    let e = false;
    for (let t of this._items.getValues())
      if (t.locked) {
        t.locked = false;
        e = true;
      }
    if (e) {
      this.updateItemCountVisual();
    }
  }
  get itemCount() {
    return this._items.length;
  }
  getTotalCount() {
    return this._category === FurniCategory.POST_IT
      ? this._items.getValues().reduce((e, t) => e + Number.parseInt(t.stuffData.getLegacyString(), 10), 0)
      : this._items.length;
  }
  getRecyclableCount() {
    return this._items.getValues().filter((e) => e.recyclable && !e.locked).length;
  }
  getTradeableCount(e = true) {
    return this._items.getValues().filter((t) => t.tradeable && (!e || !t.locked)).length;
  }
  remove(e) {
    let t = this._items.remove(e);
    if (t != null) {
      this.updateAllThumbDataVisuals();
    }
    return t;
  }
  getItem(e) {
    return this._items.getValue(e) ?? null;
  }
  replaceItem(e, furnitureItem) {
    if (!this._items.replace(e, furnitureItem)) {
      this._items.add(e, furnitureItem);
    }
    this.updateAllThumbDataVisuals();
  }
  getMinimumItemsToShowCounter() {
    return 2;
  }
  getUnlockedCount() {
    return this._category === FurniCategory.POST_IT
      ? this.getTotalCount()
      : this._items.getValues().filter((e) => !e.locked).length;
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
  imageReady(e, iconImage) {
    if (!(this._window == null || this._window.disposed || this._iconCallbackId !== e)) {
      this._iconImage = iconImage;
      this._iconCallbackId = -1;
      this.updateItemImageVisual();
    }
  }
  imageFailed(e) {}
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
    let e = this.getAt(0);
    let childByName = this._window.findChildByName("rent_state");
    if (childByName == null || e == null || !this.isRented) {
      if (childByName != null) {
        childByName.visible = false;
      }
      return;
    }
    childByName.visible = true;
    let integer = this._model.controller.getInteger("purchase.rent.warning_duration_seconds", 172800);
    childByName.assetUri = e.hasRentPeriodStarted
      ? e.secondsToExpiration < integer
        ? "inventory_thumb_rent_ending"
        : "inventory_thumb_rent_started"
      : "inventory_thumb_rent_not_started";
  }
  updateItemCountVisual() {
    if (this._window == null) return;
    let unlockedCount = this.getUnlockedCount();
    let t = unlockedCount >= this.getMinimumItemsToShowCounter();
    let childByName = this._window.findChildByName("number_container");
    if (childByName != null) {
      childByName.visible = t;
    }
    let childByName2 = this._window.findChildByName("number");
    if (t && childByName2 != null) {
      childByName2.text = String(unlockedCount);
    }
    let childByName3 = this._window.findChildByName("bitmap");
    if (childByName3 != null) {
      childByName3.blend =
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
    let childByName = this._window.findChildByName("outline");
    if (childByName != null) {
      childByName.visible = this.isSelected;
    }
  }
  updateRecycleStatusVisual() {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("recyclable_container");
    if (childByName != null) {
      childByName.visible = this._showRecyclable && this.getRecyclableCount() > 0;
    }
  }
  updateItemImageVisual() {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("unique_item_overlay_container");
    let childByName2 = this._window.findChildByName("rarity_item_overlay_container");
    let childByName3 = this._window.findChildByName("chest_overlay_container");
    let a = this._window.findChildByName("unique_item_background_bitmap");
    let s = this._window.findChildByName("chest_background_bitmap");
    if (childByName != null) {
      childByName.visible = false;
    }
    if (childByName2 != null) {
      childByName2.visible = false;
    }
    if (childByName3 != null) {
      childByName3.visible = false;
    }
    if (a != null) {
      a.visible = false;
    }
    if (s != null) {
      s.visible = false;
    }
    if (this._stuffData.uniqueSerialNumber > 0 && childByName?.widget != null) {
      let widget = childByName.widget;
      widget.serialNumber = this._stuffData.uniqueSerialNumber;
      widget.seriesSize = this._stuffData.uniqueSeriesSize;
      widget.animated = true;
      childByName.visible = true;
      if (a != null) {
        a.visible = true;
      }
    } else if (this._stuffData.rarityLevel >= 0 && childByName2?.widget != null) {
      let widget = childByName2.widget;
      widget.rarityLevel = this._stuffData.rarityLevel;
      childByName2.visible = true;
    } else if (
      (this._category === FurniCategory.COINS_CHEST || this._category === FurniCategory.FURNI_CHEST) &&
      childByName3?.widget != null
    ) {
      let widget = childByName3.widget;
      let c = this._category === FurniCategory.COINS_CHEST ? "gold" : "brown";
      widget.contentsCount = this._stuffData.contentsCount;
      widget.color = c;
      childByName3.visible = true;
      if (s != null) {
        s.assetUri = `chest_overlay_${c}_background`;
        s.visible = true;
      }
    }
    let o = this._window.findChildByName("bitmap");
    if (o != null) {
      o.bitmap = this._iconImage;
    }
  }
  itemEventProc = __name((...e) => {
    let t = e[0];
    if (t != null)
      switch (t.type) {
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
    let e = this.peek();
    if (e == null) return "";
    let t;
    switch (this._category) {
      case FurniCategory.TRAX_SONG: {
        let songInfo = this._model.soundManager?.musicController?.getSongInfo(e.extra) ?? null;
        return songInfo != null ? songInfo.name : (this.getSongInfo(e), "");
      }
      default:
        t = this.isWallItem ? `wallItem.name.${e.type}` : `roomItem.name.${e.type}`;
        break;
    }
    return this._model.controller.localization?.getLocalization(t) ?? "";
  }
  getFurniItemDesc() {
    let e = this.peek();
    if (e == null) return "";
    let t;
    switch (this._category) {
      case FurniCategory.POSTER:
        t = `poster_${e.stuffData.getLegacyString()}_desc`;
        break;
      case FurniCategory.TRAX_SONG: {
        let songInfo = this._model.soundManager?.musicController?.getSongInfo(e.extra) ?? null;
        return songInfo != null ? songInfo.creator : (this.getSongInfo(e), "");
      }
      default:
        t = this.isWallItem ? `wallItem.desc.${e.type}` : `roomItem.desc.${e.type}`;
        break;
    }
    return this._model.controller.localization?.getLocalization(t) ?? "";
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
  onSongInfoReceivedEvent = __name((e) => {
    if (e.id === this._pendingSongInfoId) {
      this._pendingSongInfoId = -1;
      this._name = this.getFurniItemName();
      this._description = this.getFurniItemDesc();
      if (this._model.getSelectedItem() === this) {
        this._model.updateActionView();
      }
    }
  }, "onSongInfoReceivedEvent");
};
