var BCFloorPlanEditor = class BCFloorPlanEditor {
  constructor(windowManager) {
    this._windowManager = windowManager;
    this._floorPlanCache = new FloorPlanCache(this);
    if (this._windowManager?.communication != null) {
      this._floorHeightMapMessageEvent = new FloorHeightMapMessageEvent(this.onFloorHeightMap);
      this._entryTileDataMessageEvent = new RoomEntryTileMessageEvent(this.onEntryTileData);
      this._occupiedTilesMessageEvent = new RoomOccupiedTilesMessageEvent(this.onOccupiedTiles);
      this._roomVisualizationSettingsMessageEvent = new RoomVisualizationSettingsEvent(
        this.onRoomVisualizationSettings,
      );
      this._buildersClubSubscriptionStatusMessageEvent = new BuildersClubSubscriptionStatusMessageEvent(
        this.onBcStatus,
      );
      this._perkAllowancesMessageEvent = new PerkAllowancesMessageEvent(this.onPerkAllowances);
      this._windowManager.communication.addHabboConnectionMessageEvent(this._floorHeightMapMessageEvent);
      this._windowManager.communication.addHabboConnectionMessageEvent(
        this._buildersClubSubscriptionStatusMessageEvent,
      );
      this._windowManager.communication.addHabboConnectionMessageEvent(this._entryTileDataMessageEvent);
      this._windowManager.communication.addHabboConnectionMessageEvent(this._occupiedTilesMessageEvent);
      this._windowManager.communication.addHabboConnectionMessageEvent(this._roomVisualizationSettingsMessageEvent);
      this._windowManager.communication.addHabboConnectionMessageEvent(this._perkAllowancesMessageEvent);
    }
    this._windowManager?.roomEngine?.events?.addEventListener?.(RoomEngineEvent.ROOM_DISPOSED, this.onRoomDisposed);
    this._windowManager?.registerUpdateReceiver(this, 0);
  }
  static {
    __name(this, "BCFloorPlanEditor");
  }
  static PREVIEW_UPDATE_MS = 2e3;
  static WALL_HEIGHT_LIMIT = 16;
  _floorHeightMapMessageEvent = null;
  _entryTileDataMessageEvent = null;
  _occupiedTilesMessageEvent = null;
  _roomVisualizationSettingsMessageEvent = null;
  _buildersClubSubscriptionStatusMessageEvent = null;
  _perkAllowancesMessageEvent = null;
  _floorPlanCache;
  _floorPlanPreviewer = null;
  _heightMapEditor = null;
  _importExportDialog = null;
  _lastReceivedMapEvent = null;
  _editorWindow = null;
  _drawModes = ["add_tile", "remove_tile", "increase_height", "decrease_height", "set_enter_tile"];
  _drawMode = this._drawModes[0];
  _floorThickness = 0;
  _wallThickness = 0;
  _msSinceLastPreviewUpdate = 0;
  _bcSecondsLeft = 0;
  _bcSecondsCountdownTimer = null;
  _largeFloorPlansAllowed = false;
  _fixedWallsHeight = -1;
  _colorMapMouseDown = false;
  _wallHeightSliderMouseDown = false;
  dispose() {
    if (!this.disposed) {
      if (this._floorHeightMapMessageEvent != null) {
        this._windowManager?.communication?.removeHabboConnectionMessageEvent(this._floorHeightMapMessageEvent);
      }
      if (this._entryTileDataMessageEvent != null) {
        this._windowManager?.communication?.removeHabboConnectionMessageEvent(this._entryTileDataMessageEvent);
      }
      if (this._occupiedTilesMessageEvent != null) {
        this._windowManager?.communication?.removeHabboConnectionMessageEvent(this._occupiedTilesMessageEvent);
      }
      if (this._roomVisualizationSettingsMessageEvent != null) {
        this._windowManager?.communication?.removeHabboConnectionMessageEvent(
          this._roomVisualizationSettingsMessageEvent,
        );
      }
      if (this._buildersClubSubscriptionStatusMessageEvent != null) {
        this._windowManager?.communication?.removeHabboConnectionMessageEvent(
          this._buildersClubSubscriptionStatusMessageEvent,
        );
      }
      if (this._perkAllowancesMessageEvent != null) {
        this._windowManager?.communication?.removeHabboConnectionMessageEvent(this._perkAllowancesMessageEvent);
      }
      this._windowManager?.roomEngine?.events?.removeEventListener?.(
        RoomEngineEvent.ROOM_DISPOSED,
        this.onRoomDisposed,
      );
      this._windowManager?.removeUpdateReceiver(this);
      if (this._bcSecondsCountdownTimer != null) {
        this._bcSecondsCountdownTimer.removeEventListener?.(TimerEvent.TIMER, this.onBcCountdownTimerEvent);
        this._bcSecondsCountdownTimer.stop();
        this._bcSecondsCountdownTimer = null;
      }
      if (this._editorWindow != null) {
        this._editorWindow.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onKeyboardEvent);
        this._editorWindow.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onKeyboardEvent);
        this._editorWindow.dispose();
        this._editorWindow = null;
      }
      this._floorPlanPreviewer = null;
      this._heightMapEditor = null;
      this._importExportDialog = null;
      this._windowManager = null;
    }
  }
  get disposed() {
    return this._windowManager == null;
  }
  set visible(visible) {
    if (this._editorWindow == null || this._editorWindow.disposed) {
      if (!visible) return;
      this.createEditorWindow();
    }
    this._editorWindow.visible = visible;
    if (visible) {
      this._windowManager?.communication?.connection?.send(new GetRoomEntryTileMessageComposer());
      this._windowManager?.communication?.connection?.send(new GetOccupiedTilesMessageComposer());
      this.updateThicknessSelection();
      this.centerScrollableViews();
      this.updateWallHeight(this._fixedWallsHeight);
    } else {
      if (this._heightMapEditor != null) {
        this._heightMapEditor.colorPickMode = false;
      }
    }
  }
  get visible() {
    return this._editorWindow?.visible ?? false;
  }
  update(elapsedMs) {
    if (this._editorWindow != null && this._drawMode.length > 0)
      for (let drawMode of this._drawModes) {
        let childByName = this._editorWindow.findChildByName(drawMode);
        if (childByName != null) {
          if (this._drawMode === drawMode) {
            childByName.state |= WindowState.WINDOW_STATE_PRESSED;
          } else {
            childByName.state &= ~WindowState.WINDOW_STATE_PRESSED;
          }
        }
      }
    this._msSinceLastPreviewUpdate += elapsedMs;
    if (this._msSinceLastPreviewUpdate > BCFloorPlanEditor.PREVIEW_UPDATE_MS && this._floorPlanPreviewer != null) {
      this._floorPlanPreviewer.updatePreview();
      this._msSinceLastPreviewUpdate = 0;
    }
  }
  updateColorSliderTrack(colorIndex) {
    if (this._editorWindow == null || this._heightMapEditor == null) return;
    let tileHeightColormap = this._editorWindow.findChildByName("tile_height_colormap");
    let tileHeightSliderTrack = this._editorWindow.findChildByName("tile_height_slider_track");
    if (tileHeightColormap != null && tileHeightSliderTrack != null) {
      tileHeightSliderTrack.x =
        colorIndex * (Number(tileHeightColormap.width) / this._heightMapEditor.heigthColorMap.length);
    }
  }
  updateWallHeight(wallHeight) {
    if (this._editorWindow == null) return;
    let fixedHeightEnabledCheckbox = this._editorWindow.findChildByName("walls_fixed_height_enabled_checkbox");
    if (wallHeight === -1) {
      fixedHeightEnabledCheckbox?.unselect();
      this.enableWallHeightControls(false);
      return;
    }
    fixedHeightEnabledCheckbox?.select();
    this.enableWallHeightControls(true);
    let wallHeightNumber = this._editorWindow.findChildByName("wall_height_number");
    let wallHeightSlider = this._editorWindow.findChildByName("wall_height_slider");
    let wallHeightSliderTrack = this._editorWindow.findChildByName("wall_height_slider_track");
    if (wallHeightNumber != null) {
      wallHeightNumber.caption = String(wallHeight + 1);
    }
    if (wallHeightSlider != null && wallHeightSliderTrack != null) {
      wallHeightSliderTrack.x = wallHeight * (Number(wallHeightSlider.width) / BCFloorPlanEditor.WALL_HEIGHT_LIMIT);
    }
  }
  updatePreviewBitmap(bitmapData) {
    let previewBitmap = this._editorWindow?.findChildByName("preview_bitmap");
    if (previewBitmap != null) {
      previewBitmap.bitmap = bitmapData;
    }
  }
  get windowManager() {
    if (this._windowManager == null) throw new Error("BCFloorPlanEditor has been disposed.");
    return this._windowManager;
  }
  get heightMapBitmapElement() {
    let heightmapBitmap = this._editorWindow?.findChildByName("heightmap_bitmap");
    if (heightmapBitmap == null) throw new Error("Height map bitmap element is not available.");
    return heightmapBitmap;
  }
  get heightMapMouseCapturer() {
    let mouseCapturer = this._editorWindow?.findChildByName("mouse_capturer");
    if (mouseCapturer == null) throw new Error("Height map mouse capturer is not available.");
    return mouseCapturer;
  }
  get floorPlanCache() {
    return this._floorPlanCache;
  }
  get drawModes() {
    return this._drawModes;
  }
  get drawMode() {
    return this._drawMode;
  }
  get heightMapEditor() {
    if (this._heightMapEditor == null) throw new Error("HeightMapEditor is not initialized.");
    return this._heightMapEditor;
  }
  get largeFloorPlansAllowed() {
    return this._largeFloorPlansAllowed;
  }
  get lastReceivedFloorPlan() {
    return this._lastReceivedMapEvent?.getParser().text ?? "";
  }
  get floorThickness() {
    return this._floorThickness;
  }
  get wallThickness() {
    return this._wallThickness;
  }
  get bcSecondsLeft() {
    return this._bcSecondsLeft;
  }
  findBitmapAsset(assetName) {
    let content = this._windowManager?.assets.getAssetByName(assetName)?.content;
    return content instanceof BitmapData ? content : null;
  }
  getBitmapAsset(assetName) {
    let bitmapAsset = this.findBitmapAsset(assetName);
    if (bitmapAsset == null) throw new Error(`Missing floor plan editor bitmap asset: ${assetName}`);
    return bitmapAsset;
  }
  static getThicknessSettingBySelectionIndex(selectionIndex) {
    switch (selectionIndex) {
      case 0:
        return -2;
      case 1:
        return -1;
      case 3:
        return 1;
      default:
        return 0;
    }
  }
  onBcStatus = __name((buildersClubSubscriptionStatusMessageEvent) => {
    this._bcSecondsLeft = buildersClubSubscriptionStatusMessageEvent.getParser().secondsLeft;
    if (this._bcSecondsCountdownTimer == null) {
      this._bcSecondsCountdownTimer = new Timer(1e4);
      this._bcSecondsCountdownTimer.addEventListener(TimerEvent.TIMER, this.onBcCountdownTimerEvent);
      this._bcSecondsCountdownTimer.start();
    }
  }, "onBcStatus");
  onBcCountdownTimerEvent = __name((timerEvent) => {
    this._bcSecondsLeft -= 10;
    if (this._editorWindow?.visible) {
      if (this._bcSecondsLeft > 0 || this._windowManager?.sessionDataManager?.hasSecurity(SecurityLevelEnum.EMPLOYEE)) {
        this._editorWindow.findChildByName("save")?.enable();
      } else {
        this._editorWindow.findChildByName("save")?.disable();
      }
    }
  }, "onBcCountdownTimerEvent");
  createEditorWindow() {
    let xmlAsset = this.getXmlAsset("floor_plan_editor_bc_xml");
    this._editorWindow = this._windowManager.buildFromXML(xmlAsset, 1);
    if (this._editorWindow == null) throw new Error("Failed to build floor plan editor window.");
    this._editorWindow.enableLookupCache?.();
    this._editorWindow.procedure = this.editorWindowProcedure;
    this._editorWindow.findChildByName("tile_height_colormap").procedure = this.colorMapWindowProcedure;
    this._editorWindow.findChildByName("wall_height_slider").procedure = this.wallHeightSliderProcedure;
    this._editorWindow.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onKeyboardEvent);
    this._editorWindow.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onKeyboardEvent);
    this._editorWindow.center();
    this._floorPlanPreviewer = new FloorPlanPreviewer(this);
    this._heightMapEditor = new HeightMapEditor(this);
    this._importExportDialog = new ImportExportDialog(this, this.getXmlAsset("floor_plan_export_import_xml"));
    this._floorPlanPreviewer.updatePreview();
    this._heightMapEditor.refreshFromCache();
    this.createTileHeightColorMap(this._heightMapEditor.heigthColorMap);
    this.setDrawMode("add_tile");
    if (!this._windowManager?.sessionDataManager?.hasSecurity(SecurityLevelEnum.EMPLOYEE) && this._bcSecondsLeft <= 0) {
      this._editorWindow.findChildByName("save")?.disable();
    }
  }
  get isWallHeightSettingSelected() {
    return this._editorWindow?.findChildByName("walls_fixed_height_enabled_checkbox")?.isSelected ?? false;
  }
  editorWindowProcedure = __name((windowEvent, windowModel) => {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._editorWindow == null)) {
      switch (windowModel.name) {
        case "header_button_close":
        case "cancel":
          this.visible = false;
          break;
        case "refresh":
          this._floorPlanPreviewer?.updatePreview();
          break;
        case "save":
          this._floorThickness = this._editorWindow.findChildByName("floor_thickness_drop")?.selection ?? 0;
          this._wallThickness = this._editorWindow.findChildByName("wall_thickness_drop")?.selection ?? 0;
          this._windowManager?.communication?.connection?.send(
            new UpdateFloorPropertiesMessageComposer(
              this._floorPlanCache.getData(),
              this._floorPlanCache.entryPoint.x,
              this._floorPlanCache.entryPoint.y,
              this._floorPlanCache.entryPointDir,
              BCFloorPlanEditor.getThicknessSettingBySelectionIndex(this._wallThickness),
              BCFloorPlanEditor.getThicknessSettingBySelectionIndex(this._floorThickness),
              this.isWallHeightSettingSelected ? this._fixedWallsHeight : -1,
            ),
          );
          break;
        case "reload":
          this._floorPlanCache.onFloorHeightMap(this._lastReceivedMapEvent);
          this._floorPlanPreviewer?.updatePreview();
          this._heightMapEditor?.refreshFromCache();
          this._windowManager?.communication?.connection?.send(new GetOccupiedTilesMessageComposer());
          this._windowManager?.communication?.connection?.send(new GetRoomEntryTileMessageComposer());
          break;
        case "import_export":
          if (this._importExportDialog != null) {
            this._importExportDialog.visible = !this._importExportDialog.visible;
          }
          break;
        case "enterdirection_left":
          this._floorPlanCache.entryPointDir += 1;
          this.updateEntryDirectionAvatar();
          break;
        case "enterdirection_right":
          this._floorPlanCache.entryPointDir -= 1;
          this.updateEntryDirectionAvatar();
          break;
        case "zoom":
          if (this._heightMapEditor != null) {
            this._heightMapEditor.zoomLevel = this._heightMapEditor.zoomLevel === 1 ? 2 : 1;
            this._heightMapEditor.refreshFromCache();
          }
          break;
        case "walls_fixed_height_enabled_checkbox":
          this.enableWallHeightControls(this.isWallHeightSettingSelected);
          if (this.isWallHeightSettingSelected && this._fixedWallsHeight === -1) {
            this._fixedWallsHeight =
              Number.parseInt(this._editorWindow.findChildByName("wall_height_number")?.caption ?? "1", 10) - 1;
          }
          break;
      }
      if (this._drawModes.includes(windowModel.name)) {
        this.setDrawMode(windowModel.name);
      }
    }
  }, "editorWindowProcedure");
  onKeyboardEvent = __name((keyboardEvent) => {
    switch (keyboardEvent.type) {
      case WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN:
        switch (keyboardEvent.keyCode) {
          case Keyboard.NUMPAD_ADD:
            if (this._heightMapEditor != null) {
              this._heightMapEditor.drawingHeight += 1;
            }
            break;
          case Keyboard.NUMPAD_SUBTRACT:
            if (this._heightMapEditor != null) {
              this._heightMapEditor.drawingHeight += 1;
            }
            break;
          case Keyboard.SHIFT:
            if (this._heightMapEditor != null) {
              this._heightMapEditor.colorPickMode = true;
            }
            break;
        }
        break;
      case WindowKeyboardEvent.WINDOW_EVENT_KEY_UP:
        if (keyboardEvent.keyCode === Keyboard.SHIFT && this._heightMapEditor != null) {
          this._heightMapEditor.colorPickMode = false;
        }
        break;
    }
  }, "onKeyboardEvent");
  setDrawMode(drawMode) {
    this._drawMode = drawMode;
  }
  colorMapWindowProcedure = __name((windowEvent, windowModel) => {
    if (!(this._editorWindow == null || this._heightMapEditor == null)) {
      if (windowEvent.type === WindowMouseEvent.DOWN) {
        this._colorMapMouseDown = true;
        return;
      }
      if (windowEvent.type === WindowMouseEvent.UP || windowEvent.type === WindowMouseEvent.UP_OUTSIDE) {
        this._colorMapMouseDown = false;
        return;
      }
      if (
        windowEvent.type === WindowMouseEvent.CLICK ||
        (this._colorMapMouseDown && windowEvent.type === WindowMouseEvent.MOVE)
      ) {
        let windowMouseEvent = windowEvent;
        let tileHeightColormap = this._editorWindow.findChildByName("tile_height_colormap");
        let colorIndex =
          ((Number(windowMouseEvent.localX) / Number(tileHeightColormap?.width ?? 0)) *
            this._heightMapEditor.heigthColorMap.length) >>>
          0;
        this.updateColorSliderTrack(colorIndex);
        this._heightMapEditor.drawingHeight = colorIndex;
      }
    }
  }, "colorMapWindowProcedure");
  wallHeightSliderProcedure = __name((windowEvent, windowModel) => {
    if (this._editorWindow != null) {
      if (windowEvent.type === WindowMouseEvent.DOWN) this._wallHeightSliderMouseDown = true;
      else if (windowEvent.type === WindowMouseEvent.UP || windowEvent.type === WindowMouseEvent.UP_OUTSIDE)
        this._wallHeightSliderMouseDown = false;
      else if (
        windowEvent.type === WindowMouseEvent.CLICK ||
        (this._wallHeightSliderMouseDown && windowEvent.type === WindowMouseEvent.MOVE)
      ) {
        let windowMouseEvent = windowEvent;
        let wallHeightSlider = this._editorWindow.findChildByName("wall_height_slider");
        let wallHeight =
          ((Number(windowMouseEvent.localX) / Number(wallHeightSlider?.width ?? 0)) *
            BCFloorPlanEditor.WALL_HEIGHT_LIMIT) >>>
          0;
        this.updateWallHeight(wallHeight);
        this._fixedWallsHeight = wallHeight;
      }
      windowEvent.stopPropagation();
    }
  }, "wallHeightSliderProcedure");
  enableWallHeightControls(enabled) {
    if (this._editorWindow != null)
      for (let childName of [
        "wall_height_text",
        "wall_height_number",
        "wall_height_slider",
        "wall_height_slider_track",
      ]) {
        let childByName = this._editorWindow.findChildByName(childName);
        if (childByName != null) {
          if (enabled) {
            childByName.enable();
            childByName.blend = 1;
          } else {
            childByName.disable();
            childByName.blend = 0.6;
          }
        }
      }
  }
  onFloorHeightMap = __name((lastReceivedMapEvent) => {
    this._lastReceivedMapEvent = lastReceivedMapEvent;
    this._floorPlanCache.onFloorHeightMap(lastReceivedMapEvent);
    this._fixedWallsHeight = lastReceivedMapEvent.getParser().fixedWallsHeight;
    this._floorPlanPreviewer?.updatePreview();
    this._heightMapEditor?.refreshFromCache();
    if (this._editorWindow != null) {
      this.updateWallHeight(this._fixedWallsHeight);
    }
  }, "onFloorHeightMap");
  onEntryTileData = __name((roomEntryTileMessageEvent) => {
    if (this._editorWindow == null) return;
    let parser = roomEntryTileMessageEvent.getParser();
    this._floorPlanCache.entryPoint = new FlashPoint(parser.x, parser.y);
    this._floorPlanCache.entryPointDir = parser.dir;
    this._heightMapEditor?.refreshFromCache();
    this.updateEntryDirectionAvatar();
  }, "onEntryTileData");
  onOccupiedTiles = __name((roomOccupiedTilesMessageEvent) => {
    this._floorPlanCache.onOccupiedTiles(roomOccupiedTilesMessageEvent);
    this._heightMapEditor?.refreshFromCache();
  }, "onOccupiedTiles");
  onRoomVisualizationSettings = __name((roomVisualizationSettingsEvent) => {
    let parser = roomVisualizationSettingsEvent.getParser();
    this._floorThickness = this.getThicknessSelectionIndex(parser.floorThicknessMultiplier);
    this._wallThickness = this.getThicknessSelectionIndex(parser.wallThicknessMultiplier);
    this.updateThicknessSelection();
  }, "onRoomVisualizationSettings");
  onPerkAllowances = __name((perkAllowancesMessageEvent) => {
    this._largeFloorPlansAllowed = perkAllowancesMessageEvent.getParser().isPerkAllowed(PerkEnum.BUILDER_AT_WORK);
  }, "onPerkAllowances");
  createTileHeightColorMap(heightColorMap) {
    if (this._editorWindow == null) return;
    let tileHeightColormap = this._editorWindow.findChildByName("tile_height_colormap");
    if (tileHeightColormap == null) return;
    tileHeightColormap.bitmap = new BitmapData(tileHeightColormap.width, tileHeightColormap.height, false, 0);
    let flashRectangle = new FlashRectangle(0, 0, 1, tileHeightColormap.height);
    for (let i = 0; i < tileHeightColormap.width; i += 1) {
      let colorIndex = Math.min(
        heightColorMap.length - 1,
        Math.trunc((Number(i) / tileHeightColormap.width) * heightColorMap.length),
      );
      let rgb = heightColorMap[colorIndex] ?? [0, 0, 0];
      let color =
        ((Math.trunc(255 * rgb[0]) & 255) << 16) +
        ((Math.trunc(255 * rgb[1]) & 255) << 8) +
        (Math.trunc(255 * rgb[2]) & 255);
      flashRectangle.x = i;
      tileHeightColormap.bitmap.fillRect(flashRectangle, color);
    }
  }
  updateEntryDirectionAvatar() {
    if (this._editorWindow == null) return;
    let widget = this._editorWindow.findChildByName("enterdirection_ghost_avatar")?.widget;
    if (widget != null) {
      widget.direction = this._floorPlanCache.entryPointDir;
    }
  }
  getThicknessSelectionIndex(thicknessMultiplier) {
    switch (thicknessMultiplier) {
      case 0.25:
        return 0;
      case 0.5:
        return 1;
      case 2:
        return 3;
      default:
        return 2;
    }
  }
  updateThicknessSelection() {
    if (this._editorWindow == null) return;
    let wallThicknessDrop = this._editorWindow.findChildByName("wall_thickness_drop");
    let floorThicknessDrop = this._editorWindow.findChildByName("floor_thickness_drop");
    if (wallThicknessDrop != null) {
      wallThicknessDrop.selection = this._wallThickness;
    }
    if (floorThicknessDrop != null) {
      floorThicknessDrop.selection = this._floorThickness;
    }
  }
  centerScrollableViews() {
    if (this._editorWindow == null) return;
    let heightmapScrollHorizontal = this._editorWindow.findChildByName("heightmap_scroll_horizontal");
    let heightmapScrollVertical = this._editorWindow.findChildByName("heightmap_scroll_vertical");
    let previewScrollHorizontal = this._editorWindow.findChildByName("preview_scroll_horizontal");
    let previewScrollVertical = this._editorWindow.findChildByName("preview_scroll_vertical");
    if (heightmapScrollHorizontal != null) {
      heightmapScrollHorizontal.scrollH = 0.5;
    }
    if (heightmapScrollVertical != null) {
      heightmapScrollVertical.scrollV = 0.5;
    }
    if (previewScrollHorizontal != null) {
      previewScrollHorizontal.scrollH = 0.5;
    }
    if (previewScrollVertical != null) {
      previewScrollVertical.scrollV = 0.5;
    }
  }
  getXmlAsset(assetName) {
    let content = this._windowManager?.assets.getAssetByName(assetName)?.content;
    if (typeof content == "string") return new xmlFactory(content);
    if (content != null) return content;
    throw new Error(`Missing floor plan editor XML asset: ${assetName}`);
  }
  onRoomDisposed = __name((roomEngineEvent) => {
    this.visible = false;
  }, "onRoomDisposed");
};
