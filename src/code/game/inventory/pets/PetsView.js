var PetsView = class PetsView {
  constructor(e, t, r, a) {
    this._model = e;
    this._windowManager = t;
    this._assetSource = r;
    this._roomEngine = a;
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
  addPet(e) {
    if (!this._isInitialized || e == null || this._gridItems.getValue(e.id) != null) return;
    let t = new PetsGridItem(this, e, this._assetSource, this._windowManager, this._model?.isUnseen(e.id) ?? false);
    if (t.window != null) {
      this._grid?.addGridItem(t.window);
      this._gridItems.add(e.id, t);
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
  setSelectedGridItem(e) {
    if (this._isInitialized) {
      this._selectedGridItem?.setSelected(false);
      this._selectedGridItem = e;
      this._selectedGridItem?.setSelected(true);
      this.updatePreview(e);
    }
  }
  updateState() {
    if (!this._isInitialized) return;
    let e = this._model?.pets ?? null;
    let t = PetsView.STATE_CONTENT;
    if (this._model?.isListInitialized() ?? false) {
      if (e == null || e.length === 0) {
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
  getPetImage(e, t, r, a = null, s = 64, o = null) {
    let d = e.figureData;
    let c = null;
    let f = Number.parseInt(d.color, 16);
    let l = [];
    for (let _ = 0; _ < d.customPartCount * 3; _ += 3)
      l.push(new PetCustomPart(d.customParts[_] ?? 0, d.customParts[_ + 1] ?? 0, d.customParts[_ + 2] ?? 0));
    let b = this._roomEngine?.getPetImage(d.typeId, d.paletteId, f, new Vector3d(t * 45), s, this, r, 0, l, o) ?? null;
    if (b != null) {
      c = b.data;
      if (a != null) {
        a.imageDownloadId = b.id;
      } else {
        if (r) {
          this._previewImageId = b.id;
        }
      }
    }
    if (c == null) {
      c = new BitmapData(30, 30, false, 4289374890);
    }
    return c;
  }
  imageReady(e, t) {
    if (e === this._previewImageId) {
      this.updatePreview(this._selectedGridItem);
      return;
    }
    for (let r of this._gridItems.getValues())
      if (r.imageDownloadId === e) {
        r.setPetImage(t);
        return;
      }
  }
  imageFailed(e) {}
  selectById(e) {
    this.setSelectedGridItem(this._gridItems.getValue(e) ?? null);
  }
  selectFirst() {
    let e = this.getVisiblePetIds();
    if (e.length === 0) {
      this.updatePreview();
      return;
    }
    this.setSelectedGridItem(this._gridItems.getValue(e[0] ?? -1) ?? null);
  }
  updateGrid() {
    if (this._view == null || this._grid == null) return;
    let e = this._gridItems.getKeys();
    let t = this._model?.pets ?? new HabboMap();
    let r = t.getKeys();
    this._grid.lock?.();
    for (let o of e)
      if (!r.includes(o)) {
        this.removePet(o);
      }
    for (let o of r) {
      if (!e.includes(o)) {
        let d = t.getValue(o);
        if (d != null) {
          this.addPet(d);
        }
      }
      this._gridItems.getValue(o)?.setUnseen(this._model?.isUnseen(o) ?? false);
    }
    this.updateFilterOptions();
    let a = this.getVisiblePetIds(r);
    this._grid.removeGridItems();
    for (let o of a) {
      let d = this._gridItems.getValue(o);
      if (d?.window != null) {
        this._grid.addGridItem(d.window);
      }
    }
    this._grid.unlock?.();
    let s = this._selectedGridItem?.pet?.id ?? -1;
    if (s === -1 || !a.includes(s)) {
      if (this._selectedGridItem != null) {
        this._selectedGridItem.setSelected(false);
        this._selectedGridItem = null;
      }
      this.selectFirst();
    }
  }
  startPlacingHandler = __name(() => {
    let e = this._selectedGridItem?.pet;
    if (e != null) {
      this.placePetToRoom(e.id);
    }
  }, "startPlacingHandler");
  updateContainerVisibility() {
    if (this._model?.controller.currentCategoryId !== InventoryCategory.PETS || this._view == null) return;
    let e = this._model.controller.view.loadingContainer;
    let t = this._model.controller.view.emptyContainer;
    let r = this._view.findChildByName("options_container");
    let a = this._view.findChildByName("filter.rarity");
    let s = this._view.findChildByName("grid");
    let o = this._view.findChildByName("preview_container");
    switch (this._currentState) {
      case PetsView.STATE_INITIALIZING:
        if (e != null) {
          e.visible = true;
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
        if (o != null) {
          o.visible = false;
        }
        break;
      case PetsView.STATE_EMPTY:
        if (e != null) {
          e.visible = false;
        }
        if (t != null) {
          t.visible = true;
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
        if (o != null) {
          o.visible = false;
        }
        break;
      case PetsView.STATE_CONTENT:
        if (e != null) {
          e.visible = false;
        }
        if (t != null) {
          t.visible = false;
        }
        if (r != null) {
          r.visible = true;
        }
        if (a != null) {
          a.visible = true;
        }
        if (s != null) {
          s.visible = true;
        }
        if (o != null) {
          o.visible = true;
        }
        break;
    }
  }
  updatePreview(e = null) {
    if (this._view == null) return;
    let t;
    let r;
    let a;
    let s = e?.pet ?? null;
    let o = 64;
    let d = 4;
    let c = true;
    let f = null;
    this._previewImageId = -1;
    if (e == null || e.pet == null) {
      t = new BitmapData(1, 1);
      r = "";
      a = "";
    } else {
      let W = e.pet;
      r = W.name;
      a = this.getPetTypeLabel(W.typeId);
      if (W.typeId === PetTypeEnum.MONSTERPLANT) {
        d = 2;
        c = true;
        f = W.level >= 7 ? "std" : `grw${W.level}`;
      }
      t = this.getPetImage(W, d, c, null, o, f);
    }
    let l = this._view.findChildByName("preview_text");
    let b = this._view.findChildByName("preview_description");
    if (l != null) {
      l.caption = r;
    }
    if (b != null) {
      b.caption = a;
    }
    let _ = this._model?.roomSession?.arePetsAllowed ?? false;
    let u = this._model?.roomSession?.isRoomOwner ?? false;
    let p = s?.room;
    let m = this._view.findChildByName("preview_info");
    if (m != null) {
      let W = this.text("inventory.pets.inroom", "In room");
      m.visible = p != null;
      m.text = p == null ? "" : p.name || (p.id === this._model?.roomSession?.roomId ? W : `${W} (#${p.id})`);
    }
    let v = this._view.findChildByName("place_button");
    if (v != null) {
      v.visible = s != null && (p == null || p.id !== this._model?.roomSession?.roomId);
      v.caption =
        p != null
          ? this.text("inventory.pets.goto.your.pet", "Go to your pet")
          : this.text("inventory.pets.placetoroom", "Place in room");
      if (s != null && (p != null || u || _)) {
        v.enable();
      } else {
        v.disable();
      }
    }
    let w = this._view.findChildByName("retire_pet_button");
    if (w != null) {
      w.visible = s != null && (this._model?.canSendToHoliday(s.id) ?? false);
      w.caption = this.text("inventory.pets.sendtoholiday.button", "Send to holiday");
    }
    let I = this._view.findChildByName("preview_container");
    let C = this._view.findChildByName("preview_image");
    if (I != null && this._grid != null && l != null && C != null && b != null && m != null && v != null && w != null) {
      let W = I.height - 4;
      w.y = W - w.height;
      v.y = (w.visible ? w.y - 4 : W) - v.height;
      let T = v.visible ? v.y : W;
      m.y = T - 5 - m.height;
      let k = T - 24 - (m.visible ? m.height : 0);
      let S = (m.visible ? m.y : T) - b.height - 1;
      let V = 152;
      let z = Math.min(V, t.height);
      let X = l.height + 2;
      l.y = Math.max(this._grid.y, Math.min(32, S - z - X));
      C.y = l.y + X;
      b.y = Math.max(k, Math.min(C.y + z, S));
      C.height = Math.min(V, Math.max(1, b.y - C.y));
    }
    if (C != null) {
      let W = new BitmapData(C.width, C.height, true, 0);
      W.copyPixels(t, t.rect, new FlashPoint((W.width - t.width) / 2, (W.height - t.height) / 2));
      C.bitmap?.dispose();
      C.bitmap = W;
    }
    t.dispose();
  }
  onRetirePetClick = __name(() => {
    let e = this._selectedGridItem?.pet;
    let t = this._model?.holidayCreditValue;
    if (e == null || t == null || !this._model?.canSendToHoliday(e.id) || this._windowManager == null) return;
    let r = this._assetSource?.getAssetByName("pet_holiday_confirm_xml")?.content;
    if (!(r instanceof xmlFactory) || this._holidayConfirmDialog != null) return;
    let a = this._windowManager.buildModalDialogFromXML(r);
    let s = a?.rootWindow;
    let o = s?.findChildByName("message");
    let d = s?.findChildByName("holiday_icon");
    let c = s?.findChildByName("ok");
    if (a == null || s == null || o == null || d == null || c == null) {
      a?.dispose();
      return;
    }
    this._holidayConfirmDialog = a;
    let f = this.text("inventory.pets.sendtoholiday.title", "Send your pet to holiday?");
    let l = this.text("inventory.pets.sendtoholiday.description", "Send this pet on holiday permanently?");
    let b =
      this._model.controller.localization?.getLocalizationRaw("inventory.trading.info.creditvalue")?.raw ??
      "%value% credits";
    let _ =
      t > 0
        ? `

${b.replace("%value%", String(t))}`
        : "";
    s.caption = f;
    o.text = `${e.name}

${l}${_}`;
    let u = this._assetSource?.getAssetByName("notif_image_pet_holiday_100_png")?.content;
    if (u instanceof BitmapData) {
      d.bitmap = u;
    }
    s.height += Math.max(o.bottom, d.bottom) + 12 - c.y;
    s.center();
    let p = __name(() => {
      a.dispose();
      this._holidayConfirmDialog = null;
    }, "close");
    s.findChildByName("cancel")?.addEventListener(WindowMouseEvent.CLICK, p);
    s.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, p);
    c.addEventListener(WindowMouseEvent.CLICK, () => {
      p();
      this._model?.sendPetToHoliday(e.id);
    });
  }, "onRetirePetClick");
  onPlaceButtonClick = __name(() => {
    let e = this._selectedGridItem?.pet;
    if (e != null) {
      if (e.room != null) {
        this._model?.goToPetRoom(e.id);
      } else {
        this.placePetToRoom(e.id);
      }
    }
  }, "onPlaceButtonClick");
  init() {
    this._view = this._model?.controller.view.getView(InventoryCategory.PETS) ?? null;
    if (this._view == null) return;
    this._view.visible = false;
    this._view.procedure = (...o) => this.windowEventProc(o[0], o[1]);
    this._grid = this._view.findChildByName("grid");
    let e = this._view.findChildByName("filter");
    let t = this._view.findChildByName("clear_filter_button");
    if (e != null) {
      e.caption = "";
    }
    if (t != null) {
      t.visible = false;
    }
    this.updateFilterOptions();
    let r = this._view.findChildByName("filter.location");
    if (r != null) {
      r.populate([
        this.text("inventory.placement.option.anywhere", "Any location"),
        this.text("inventory.pets.ininventory", "In inventory"),
        this.text("inventory.pets.inroom", "In room"),
      ]);
      r.selection = this._locationFilter;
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
  windowEventProc(e, t) {
    if (this._view != null) {
      if (e.type === WindowMouseEvent.CLICK) {
        if (t.name === "clear_filter_button") {
          let r = this._view.findChildByName("filter");
          if (r != null) {
            r.caption = "";
          }
          t.visible = false;
          this.update();
        }
        return;
      }
      if (e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP) {
        let r = e;
        if (t.name === "filter") {
          let a = this._view.findChildByName("clear_filter_button");
          if (a != null) {
            a.visible = t.caption.length > 0;
          }
          if (r.keyCode === 27) {
            t.caption = "";
            if (a != null) {
              a.visible = false;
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
      if (e.type === WindowEvent.WINDOW_EVENT_SELECTED)
        switch (t.name) {
          case "filter.location": {
            let { selection: r } = t;
            this._locationFilter = r === 1 || r === 2 ? r : 0;
            this.update();
            break;
          }
          case "filter.options":
            if (!this._ignoreTypeFilterEvents) {
              let r = this.getSelectedTypeFilter(t);
              if (r !== this._selectedTypeFilter) {
                this._selectedTypeFilter = r;
                this.update();
              }
            }
            break;
          case "filter.rarity":
            if (!this._ignoreRarityFilterEvents) {
              let r = this.getSelectedRarityFilter(t);
              if (r !== this._selectedRarityFilter) {
                this._selectedRarityFilter = r;
                this.update();
              }
            }
            break;
        }
    }
  }
  updateFilterOptions() {
    let e = this._view?.findChildByName("filter.options");
    if (e == null) return;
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
      e.populate(t);
      e.selection = Math.max(0, this._typeFilterIds.indexOf(this._selectedTypeFilter));
    } finally {
      this._ignoreTypeFilterEvents = false;
    }
    this.updateRarityFilterOptions();
  }
  updateRarityFilterOptions() {
    let e = this._view?.findChildByName("filter.rarity");
    if (e == null) return;
    this._rarityFilterIds = this.getAvailableRarityFilterIds();
    if (!this._rarityFilterIds.includes(this._selectedRarityFilter)) {
      this._selectedRarityFilter = PetsView.RARITY_FILTER_ALL;
    }
    let t = this._rarityFilterIds.map((r) => this.getRarityFilterLabel(r));
    this._ignoreRarityFilterEvents = true;
    try {
      let r = this.isRarityFilterEnabled() ? this._selectedRarityFilter : PetsView.RARITY_FILTER_ALL;
      e.populate(t);
      e.selection = Math.max(0, this._rarityFilterIds.indexOf(r));
    } finally {
      this._ignoreRarityFilterEvents = false;
    }
    if (this.isRarityFilterEnabled()) {
      e.enable();
    } else {
      e.disable();
    }
  }
  getAvailableTypeFilterIds() {
    let e = [];
    let t = this._model?.pets ?? null;
    if (t != null)
      for (let r of t.getValues())
        if (!e.includes(r.typeId)) {
          e.push(r.typeId);
        }
    e.sort((r, a) => r - a);
    e.unshift(PetsView.TYPE_FILTER_ALL);
    return e;
  }
  getAvailableRarityFilterIds() {
    let e = [PetsView.RARITY_FILTER_ALL];
    let t = this._model?.pets ?? null;
    if (t != null)
      for (let r of t.getValues())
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
    let r = this._model?.pets ?? null;
    let a = e ?? r?.getKeys() ?? [];
    if (r == null) return t;
    for (let s of a) {
      let o = r.getValue(s);
      if (o != null && this.passesFilter(o)) {
        t.push(s);
      }
    }
    return t;
  }
  passesFilter(e) {
    if (
      e == null ||
      (this._locationFilter === 1 && e.room != null) ||
      (this._locationFilter === 2 && e.room == null) ||
      (this._selectedTypeFilter !== PetsView.TYPE_FILTER_ALL && e.typeId !== this._selectedTypeFilter) ||
      (this.isRarityFilterEnabled() &&
        this._selectedRarityFilter !== PetsView.RARITY_FILTER_ALL &&
        e.rarityLevel !== this._selectedRarityFilter)
    )
      return false;
    let t = this.getSearchTerm();
    if (t.length > 0) {
      let r = e.name != null ? e.name.toLowerCase() : "";
      let a = this.getPetTypeLabel(e.typeId).toLowerCase();
      if (!r.includes(t) && !a.includes(t)) return false;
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
