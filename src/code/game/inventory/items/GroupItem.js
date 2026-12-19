var GroupItem = class GroupItem {
  constructor(e, t, r, a, s, o, d = Number.NaN, c = null, f = false, l = "center") {
    this._model = e;
    this._type = t;
    this._category = r;
    this._roomEngine = a;
    this._showRecyclable = s;
    this._stuffData = o;
    this._extra = d;
    this._icon = c;
    this._holdImageInit = f;
    this._alignment = l;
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
  set isLocked(e) {
    this._locked = e;
  }
  get isSelected() {
    return this._selected;
  }
  set isSelected(e) {
    if (this._selected !== e) {
      this._selected = e;
      this.updateSelectionVisual();
    }
  }
  get type() {
    return this._type;
  }
  get iconImage() {
    return this._iconImage;
  }
  set iconImage(e) {
    this._iconImage = e;
  }
  get iconCallbackId() {
    return this._iconCallbackId;
  }
  set iconCallbackId(e) {
    this._iconCallbackId = e;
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
  set showRecyclable(e) {
    if (this._showRecyclable !== e) {
      this._showRecyclable = e;
      this.updateRecycleStatusVisual();
    }
  }
  get hasUnseenItems() {
    return this._hasUnseenItems;
  }
  set hasUnseenItems(e) {
    if (this._hasUnseenItems !== e) {
      this._hasUnseenItems = e;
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
    let e = this.nameLocalizationKey;
    return e != null
      ? this._r380d74fbdea1e2(e)
      : this._category === FurniCategory.TRAX_SONG || this._category === FurniCategory.POSTER
        ? this._name
        : (this.furniData?.localizedName ?? this._name);
  }
  get _r56a2bcad0104c3() {
    let e = this.nameLocalizationKey;
    if (e != null) {
      let t = this._model.controller.localization;
      return t?._r3d86b014dec240(e, "") ? t.getActiveLocalizationDefinition()?.languageCode : void 0;
    }
    if (!(this._category === FurniCategory.TRAX_SONG || this._category === FurniCategory.POSTER))
      return this.furniData?._rbfe288ce7df3d7;
  }
  get description() {
    let e = this._r68b83be3403ef0;
    return e == null ? this._description : this._r380d74fbdea1e2(`${e}.desc`);
  }
  get nameLocalizationKey() {
    let e = this._r68b83be3403ef0;
    if (e != null) return `${e}.name`;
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
    let t = this._model.controller.localization;
    return t?._r3d86b014dec240(e, t._r003f477508e8e2(e)) ?? "";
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
  push(e, t = false) {
    let r = this._items.getValue(e.id);
    if (r == null) {
      this._items.add(e.id, e);
    } else {
      r.locked = false;
      r.update(e);
    }
    if (this._name.length === 0 && this.nameLocalizationKey == null) {
      this._name = this.getFurniItemName();
    }
    if (this._description.length === 0 && this._r68b83be3403ef0 == null) {
      this._description = this.getFurniItemDesc();
    }
    if (t !== this._hasUnseenItems) {
      this._hasUnseenItems = t;
      this.updateBackgroundVisual();
    }
    this.updateItemCountVisual();
    this.updateSelectionVisual();
    this.updateRentStateVisual();
  }
  unshift(e) {
    let t = this._items.getValue(e.id);
    if (t == null) {
      this._items.unshift(e.id, e);
    } else {
      t.locked = false;
      t.update(e);
    }
    this.updateAllThumbDataVisuals();
  }
  pop() {
    if (this._items.length === 0) return null;
    let e = this._items.getWithIndex(this._items.length - 1);
    if (e != null) {
      this._items.remove(e.id);
    }
    this.updateAllThumbDataVisuals();
    return e;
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
    let r = this.getOneForTrade();
    if (r == null) return t;
    for (let a = 0; a < this._items.length && t.length < e; a++) {
      let s = this._items.getWithIndex(a);
      if (s != null && !s.locked && s.tradeable && s.type === r.type) {
        t.push(s);
      }
    }
    return t;
  }
  getOneForTrade() {
    if (this._selectedItemIndex >= 0 && this._selectedItemIndex < this._items.length) {
      let e = this._items.getWithIndex(this._selectedItemIndex);
      if (e != null && !e.locked && e.tradeable) return e;
    }
    for (let e = 0; e < this._items.length; e++) {
      let t = this._items.getWithIndex(e);
      if (t != null && !t.locked && t.tradeable) return t;
    }
    return null;
  }
  getOneForRecycle() {
    for (let e = 0; e < this._items.length; e++) {
      let t = this._items.getWithIndex(e);
      if (t != null && !t.locked && t.recyclable) {
        this.addLockTo(t.id);
        return t;
      }
    }
    return null;
  }
  getOneForSelling() {
    for (let e = 0; e < this._items.length; e++) {
      let t = this._items.getWithIndex(e);
      if (t != null && !t.locked && t.sellable) return t;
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
    let t = this._items.getValue(e);
    return t == null ? false : ((t.locked = true), this.updateItemCountVisual(), true);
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
    let t = this._items.getValue(e);
    return t == null
      ? false
      : ((t.locked = false), this.updateItemCountVisual(), this.updateRecycleStatusVisual(), true);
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
  replaceItem(e, t) {
    if (!this._items.replace(e, t)) {
      this._items.add(e, t);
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
  imageReady(e, t) {
    if (!(this._window == null || this._window.disposed || this._iconCallbackId !== e)) {
      this._iconImage = t;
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
  set selectedItemIndex(e) {
    if (e >= this._items.length) {
      e = 0;
    }
    this._selectedItemIndex = e;
  }
  createWindow() {
    this._window = this._model.createItemWindow(GroupItem.THUMB_XML);
  }
  setFinalImage(e) {
    this._iconImage = e;
    this._isImageInited = true;
    this._iconCallbackId = -1;
    this.updateItemImageVisual();
  }
  setLoadingImage(e) {
    this._iconImage = e;
    this._isImageInited = true;
    this.updateItemImageVisual();
  }
  updateRentStateVisual() {
    if (this._window == null || this._window.disposed) return;
    let e = this.getAt(0);
    let t = this._window.findChildByName("rent_state");
    if (t == null || e == null || !this.isRented) {
      if (t != null) {
        t.visible = false;
      }
      return;
    }
    t.visible = true;
    let r = this._model.controller.getInteger("purchase.rent.warning_duration_seconds", 172800);
    t.assetUri = e.hasRentPeriodStarted
      ? e.secondsToExpiration < r
        ? "inventory_thumb_rent_ending"
        : "inventory_thumb_rent_started"
      : "inventory_thumb_rent_not_started";
  }
  updateItemCountVisual() {
    if (this._window == null) return;
    let e = this.getUnlockedCount();
    let t = e >= this.getMinimumItemsToShowCounter();
    let r = this._window.findChildByName("number_container");
    if (r != null) {
      r.visible = t;
    }
    let a = this._window.findChildByName("number");
    if (t && a != null) {
      a.text = String(e);
    }
    let s = this._window.findChildByName("bitmap");
    if (s != null) {
      s.blend = e <= 0 ? GroupItem.THUMB_BLEND_ITEMS_NOT_AVAILABLE : GroupItem.THUMB_BLEND_ITEMS_AVAILABLE;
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
    let e = this._window.findChildByName("outline");
    if (e != null) {
      e.visible = this.isSelected;
    }
  }
  updateRecycleStatusVisual() {
    if (this._window == null) return;
    let e = this._window.findChildByName("recyclable_container");
    if (e != null) {
      e.visible = this._showRecyclable && this.getRecyclableCount() > 0;
    }
  }
  updateItemImageVisual() {
    if (this._window == null) return;
    let e = this._window.findChildByName("unique_item_overlay_container");
    let t = this._window.findChildByName("rarity_item_overlay_container");
    let r = this._window.findChildByName("chest_overlay_container");
    let a = this._window.findChildByName("unique_item_background_bitmap");
    let s = this._window.findChildByName("chest_background_bitmap");
    if (e != null) {
      e.visible = false;
    }
    if (t != null) {
      t.visible = false;
    }
    if (r != null) {
      r.visible = false;
    }
    if (a != null) {
      a.visible = false;
    }
    if (s != null) {
      s.visible = false;
    }
    if (this._stuffData.uniqueSerialNumber > 0 && e?.widget != null) {
      let d = e.widget;
      d.serialNumber = this._stuffData.uniqueSerialNumber;
      d.seriesSize = this._stuffData.uniqueSeriesSize;
      d.animated = true;
      e.visible = true;
      if (a != null) {
        a.visible = true;
      }
    } else if (this._stuffData.rarityLevel >= 0 && t?.widget != null) {
      let d = t.widget;
      d.rarityLevel = this._stuffData.rarityLevel;
      t.visible = true;
    } else if (
      (this._category === FurniCategory.COINS_CHEST || this._category === FurniCategory.FURNI_CHEST) &&
      r?.widget != null
    ) {
      let d = r.widget;
      let c = this._category === FurniCategory.COINS_CHEST ? "gold" : "brown";
      d.contentsCount = this._stuffData.contentsCount;
      d.color = c;
      r.visible = true;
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
        let r = this._model.soundManager?.musicController?.getSongInfo(e.extra) ?? null;
        return r != null ? r.name : (this.getSongInfo(e), "");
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
        let r = this._model.soundManager?.musicController?.getSongInfo(e.extra) ?? null;
        return r != null ? r.creator : (this.getSongInfo(e), "");
      }
      default:
        t = this.isWallItem ? `wallItem.desc.${e.type}` : `roomItem.desc.${e.type}`;
        break;
    }
    return this._model.controller.localization?.getLocalization(t) ?? "";
  }
  getSongInfo(e) {
    if (e == null || e.category !== FurniCategory.TRAX_SONG) return;
    let t = e.extra;
    if ((this._model.soundManager?.musicController?.getSongInfo(t) ?? null) == null) {
      this._model.soundManager?.musicController?.requestSongInfoWithoutSamples(t);
      this._pendingSongInfoId = t;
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
