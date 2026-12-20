var BotsView = class BotsView {
  constructor(model, windowManager, assetSource, roomEngine, avatarRenderer) {
    this._model = model;
    this._windowManager = windowManager;
    this._assetSource = assetSource;
    this._roomEngine = roomEngine;
    this._avatarRenderer = avatarRenderer;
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
  removeItem(botId) {
    if (!this._isInitialized) return;
    let gridItem = this._gridItems.remove(botId);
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
  addItem(botData) {
    if (!this._isInitialized || this._gridItems.getValue(botData.id) != null) return;
    let botGridItem = new BotGridItem(
      this,
      botData,
      this._assetSource,
      this._windowManager,
      this._model?.isUnseen(botData.id) ?? false,
    );
    if (botGridItem.window != null) {
      this._grid?.addGridItem(botGridItem.window);
      this._gridItems.add(botData.id, botGridItem);
      if (this._selectedGridItem == null) {
        this.selectFirst();
      }
    }
  }
  placeItemToRoom(botId, fromDrag = false) {
    this._model?.placeItemToRoom(botId, fromDrag);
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
    let length = this._model?.items.length ?? 0;
    let state = BotsView.STATE_CONTENT;
    if (this._model?.isListInitialized() ?? false) {
      if (length === 0) {
        state = BotsView.STATE_EMPTY;
      }
    } else {
      state = BotsView.STATE_INITIALIZING;
    }
    if (this._currentState !== state) {
      this._currentState = state;
      this.updateContainerVisibility();
      if (state === BotsView.STATE_CONTENT) {
        this.updateGrid();
        this.updatePreview();
      }
    }
  }
  getGridItemImage(botData) {
    return this.getItemImage(botData, 3, false, AvatarScaleType.LARGE);
  }
  getItemImage(botData, direction, fullBody, scaleType) {
    let avatarImage = this._avatarRenderer?.createAvatarImage(botData.figure, scaleType, botData.gender, this);
    if (avatarImage == null) return null;
    avatarImage.setDirection(AvatarSetType.FULL, direction);
    let image = fullBody
      ? avatarImage.getCroppedImage(AvatarSetType.FULL)
      : avatarImage.getCroppedImage(AvatarSetType.HEAD);
    avatarImage.dispose();
    return image;
  }
  avatarImageReady(figure) {
    if (!this.disposed)
      for (let gridItem of this._gridItems.getValues())
        if (gridItem.data?.figure === figure) {
          gridItem.setImage(this.getGridItemImage(gridItem.data) ?? new BitmapData(1, 1, true, 0));
        }
  }
  selectById(botId) {
    this.setSelectedGridItem(this._gridItems.getValue(botId) ?? null);
  }
  selectFirst() {
    if (this._gridItems.length === 0) {
      this.updatePreview();
      return;
    }
    this.setSelectedGridItem(this._gridItems.getWithIndex(0));
  }
  updateGrid() {
    let keys = this._gridItems.getKeys();
    let items = this._model?.items ?? new HabboMap();
    let modelKeys = items.getKeys();
    for (let key of keys)
      if (!modelKeys.includes(key)) {
        this.removeItem(key);
      }
    for (let key of modelKeys) {
      if (!keys.includes(key)) {
        let value = items.getValue(key);
        if (value != null) {
          this.addItem(value);
        }
      }
      this._gridItems.getValue(key)?.setUnseen(this._model?.isUnseen(key) ?? false);
    }
  }
  startPlacingHandler = __name(() => {
    let data = this._selectedGridItem?.data;
    if (data != null) {
      this.placeItemToRoom(data.id);
    }
  }, "startPlacingHandler");
  windowEventHandler = __name((windowEvent, windowModel) => {}, "windowEventHandler");
  updateContainerVisibility() {
    if (this._model?.controller.currentCategoryId !== InventoryCategory.BOTS || this._view == null) return;
    let loadingContainer = this._model.controller.view.loadingContainer;
    let emptyContainer = this._model.controller.view.emptyContainer;
    let grid = this._view.findChildByName("grid");
    let previewContainer = this._view.findChildByName("preview_container");
    switch (this._currentState) {
      case BotsView.STATE_INITIALIZING:
        if (loadingContainer != null) {
          loadingContainer.visible = true;
        }
        if (emptyContainer != null) {
          emptyContainer.visible = false;
        }
        if (grid != null) {
          grid.visible = false;
        }
        if (previewContainer != null) {
          previewContainer.visible = false;
        }
        break;
      case BotsView.STATE_EMPTY:
        if (loadingContainer != null) {
          loadingContainer.visible = false;
        }
        if (emptyContainer != null) {
          emptyContainer.visible = true;
        }
        if (grid != null) {
          grid.visible = false;
        }
        if (previewContainer != null) {
          previewContainer.visible = false;
        }
        break;
      case BotsView.STATE_CONTENT:
        if (loadingContainer != null) {
          loadingContainer.visible = false;
        }
        if (emptyContainer != null) {
          emptyContainer.visible = false;
        }
        if (grid != null) {
          grid.visible = true;
        }
        if (previewContainer != null) {
          previewContainer.visible = true;
        }
        break;
    }
  }
  updatePreview(botGridItem = null) {
    if (this._view == null) return;
    let image = new BitmapData(1, 1, true, 0);
    let name = "";
    let motto = "";
    let hasBot = false;
    if (botGridItem?.data != null) {
      let data = botGridItem.data;
      name = data.name;
      motto = data.motto;
      image = this.getItemImage(data, 4, true, AvatarScaleType.LARGE) ?? image;
      hasBot = true;
    }
    let previewImage = this._view.findChildByName("preview_image");
    if (previewImage != null) {
      let bitmapData = new BitmapData(previewImage.width, previewImage.height, true, 0);
      bitmapData.copyPixels(
        image,
        image.rect,
        new FlashPoint(bitmapData.width / 2 - image.width / 2, bitmapData.height / 2 - image.height / 2),
      );
      previewImage.bitmap?.dispose();
      previewImage.bitmap = bitmapData;
    }
    image.dispose();
    let botName = this._view.findChildByName("bot_name");
    let botDescription = this._view.findChildByName("bot_description");
    if (botName != null) {
      botName.caption = name;
    }
    if (botDescription != null) {
      botDescription.caption = motto;
    }
    let areBotsAllowed = this._model?.roomSession?.areBotsAllowed ?? false;
    let isRoomOwner = this._model?.roomSession?.isRoomOwner ?? false;
    let previewInfo = this._view.findChildByName("preview_info");
    if (previewInfo != null) {
      previewInfo.caption = isRoomOwner
        ? ""
        : areBotsAllowed
          ? "${inventory.bots.allowed}"
          : "${inventory.bots.forbidden}";
    }
    let placeButton = this._view.findChildByName("place_button");
    if (placeButton != null) {
      if (hasBot && (isRoomOwner || areBotsAllowed)) {
        placeButton.enable();
      } else {
        placeButton.disable();
      }
    }
  }
  addUnseenItemSymbols() {}
  init() {
    this._view = this._model?.controller.view.getView(InventoryCategory.BOTS) ?? null;
    if (this._view == null) return;
    this._view.visible = false;
    this._view.procedure = (...args) => this.windowEventHandler(args[0], args[1]);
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
