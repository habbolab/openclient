var BotsView = class BotsView {
  constructor(e, t, r, a, s) {
    this._model = e;
    this._windowManager = t;
    this._assetSource = r;
    this._roomEngine = a;
    this._avatarRenderer = s;
  }
  static {
    __name(this, "BotsView");
  }
  static STATE_NULL = 0;
  static STATE_INITIALIZING = 1;
  static STATE_EMPTY = 2;
  static STATE_CONTENT = 3;
  _view = null;
  _grid = null;
  _gridItems = new HabboMap();
  _selectedGridItem = null;
  _currentState = BotsView.STATE_NULL;
  _isInitialized = false;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  get isVisible() {
    return this._view?.parent != null && this._view.visible;
  }
  dispose() {
    this._windowManager = null;
    this._avatarRenderer = null;
    this._roomEngine = null;
    this._assetSource = null;
    this._model = null;
    this._view = null;
    this._grid = null;
    this._gridItems.dispose();
    this._selectedGridItem = null;
    this._disposed = true;
  }
  update() {
    if (this._isInitialized) {
      this.updateGrid();
      this.updatePreview(this._selectedGridItem);
      this.updateContainerVisibility();
    }
  }
  removeItem(e) {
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
  addItem(e) {
    if (!this._isInitialized || this._gridItems.getValue(e.id) != null) return;
    let t = new BotGridItem(this, e, this._assetSource, this._windowManager, this._model?.isUnseen(e.id) ?? false);
    if (t.window != null) {
      this._grid?.addGridItem(t.window);
      this._gridItems.add(e.id, t);
      if (this._selectedGridItem == null) {
        this.selectFirst();
      }
    }
  }
  placeItemToRoom(e, t = false) {
    this._model?.placeItemToRoom(e, t);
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
    let e = this._model?.items.length ?? 0;
    let t = BotsView.STATE_CONTENT;
    if (this._model?.isListInitialized() ?? false) {
      if (e === 0) {
        t = BotsView.STATE_EMPTY;
      }
    } else {
      t = BotsView.STATE_INITIALIZING;
    }
    if (this._currentState !== t) {
      this._currentState = t;
      this.updateContainerVisibility();
      if (t === BotsView.STATE_CONTENT) {
        this.updateGrid();
        this.updatePreview();
      }
    }
  }
  getGridItemImage(e) {
    return this.getItemImage(e, 3, false, AvatarScaleType.LARGE);
  }
  getItemImage(e, t, r, a) {
    let s = this._avatarRenderer?.createAvatarImage(e.figure, a, e.gender, this);
    if (s == null) return null;
    s.setDirection(AvatarSetType.FULL, t);
    let o = r ? s.getCroppedImage(AvatarSetType.FULL) : s.getCroppedImage(AvatarSetType.HEAD);
    s.dispose();
    return o;
  }
  avatarImageReady(e) {
    if (!this.disposed)
      for (let t of this._gridItems.getValues())
        if (t.data?.figure === e) {
          t.setImage(this.getGridItemImage(t.data) ?? new BitmapData(1, 1, true, 0));
        }
  }
  selectById(e) {
    this.setSelectedGridItem(this._gridItems.getValue(e) ?? null);
  }
  selectFirst() {
    if (this._gridItems.length === 0) {
      this.updatePreview();
      return;
    }
    this.setSelectedGridItem(this._gridItems.getWithIndex(0));
  }
  updateGrid() {
    let e = this._gridItems.getKeys();
    let t = this._model?.items ?? new HabboMap();
    let r = t.getKeys();
    for (let a of e)
      if (!r.includes(a)) {
        this.removeItem(a);
      }
    for (let a of r) {
      if (!e.includes(a)) {
        let s = t.getValue(a);
        if (s != null) {
          this.addItem(s);
        }
      }
      this._gridItems.getValue(a)?.setUnseen(this._model?.isUnseen(a) ?? false);
    }
  }
  startPlacingHandler = __name(() => {
    let e = this._selectedGridItem?.data;
    if (e != null) {
      this.placeItemToRoom(e.id);
    }
  }, "startPlacingHandler");
  windowEventHandler = __name((e, t) => {}, "windowEventHandler");
  updateContainerVisibility() {
    if (this._model?.controller.currentCategoryId !== InventoryCategory.BOTS || this._view == null) return;
    let e = this._model.controller.view.loadingContainer;
    let t = this._model.controller.view.emptyContainer;
    let r = this._view.findChildByName("grid");
    let a = this._view.findChildByName("preview_container");
    switch (this._currentState) {
      case BotsView.STATE_INITIALIZING:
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
        break;
      case BotsView.STATE_EMPTY:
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
        break;
      case BotsView.STATE_CONTENT:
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
        break;
    }
  }
  updatePreview(e = null) {
    if (this._view == null) return;
    let t = new BitmapData(1, 1, true, 0);
    let r = "";
    let a = "";
    let s = false;
    if (e?.data != null) {
      let u = e.data;
      r = u.name;
      a = u.motto;
      t = this.getItemImage(u, 4, true, AvatarScaleType.LARGE) ?? t;
      s = true;
    }
    let o = this._view.findChildByName("preview_image");
    if (o != null) {
      let u = new BitmapData(o.width, o.height, true, 0);
      u.copyPixels(t, t.rect, new FlashPoint(u.width / 2 - t.width / 2, u.height / 2 - t.height / 2));
      o.bitmap?.dispose();
      o.bitmap = u;
    }
    t.dispose();
    let d = this._view.findChildByName("bot_name");
    let c = this._view.findChildByName("bot_description");
    if (d != null) {
      d.caption = r;
    }
    if (c != null) {
      c.caption = a;
    }
    let f = this._model?.roomSession?.areBotsAllowed ?? false;
    let l = this._model?.roomSession?.isRoomOwner ?? false;
    let b = this._view.findChildByName("preview_info");
    if (b != null) {
      b.caption = l ? "" : f ? "${inventory.bots.allowed}" : "${inventory.bots.forbidden}";
    }
    let _ = this._view.findChildByName("place_button");
    if (_ != null) {
      if (s && (l || f)) {
        _.enable();
      } else {
        _.disable();
      }
    }
  }
  addUnseenItemSymbols() {}
  init() {
    this._view = this._model?.controller.view.getView(InventoryCategory.BOTS) ?? null;
    if (this._view == null) return;
    this._view.visible = false;
    this._view.procedure = (...r) => this.windowEventHandler(r[0], r[1]);
    this.addUnseenItemSymbols();
    this._grid = this._view.findChildByName("grid");
    this._view.findChildByName("place_button")?.addEventListener(WindowMouseEvent.CLICK, this.startPlacingHandler);
    this._view.findChildByName("preview_image")?.addEventListener(WindowMouseEvent.DOWN, this.startPlacingHandler);
    this.updatePreview();
    this._isInitialized = true;
    this.updateState();
    this.selectFirst();
  }
};
