var BCFloorPlanEditor = class BCFloorPlanEditor {
  constructor(e) {
    this._windowManager = e;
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
  set visible(e) {
    if (this._editorWindow == null || this._editorWindow.disposed) {
      if (!e) return;
      this.createEditorWindow();
    }
    this._editorWindow.visible = e;
    if (e) {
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
  update(e) {
    if (this._editorWindow != null && this._drawMode.length > 0)
      for (let t of this._drawModes) {
        let r = this._editorWindow.findChildByName(t);
        if (r != null) {
          if (this._drawMode === t) {
            r.state |= WindowState.WINDOW_STATE_PRESSED;
          } else {
            r.state &= ~WindowState.WINDOW_STATE_PRESSED;
          }
        }
      }
    this._msSinceLastPreviewUpdate += e;
    if (this._msSinceLastPreviewUpdate > BCFloorPlanEditor.PREVIEW_UPDATE_MS && this._floorPlanPreviewer != null) {
      this._floorPlanPreviewer.updatePreview();
      this._msSinceLastPreviewUpdate = 0;
    }
  }
  updateColorSliderTrack(e) {
    if (this._editorWindow == null || this._heightMapEditor == null) return;
    let t = this._editorWindow.findChildByName("tile_height_colormap");
    let r = this._editorWindow.findChildByName("tile_height_slider_track");
    if (t != null && r != null) {
      r.x = e * (Number(t.width) / this._heightMapEditor.heigthColorMap.length);
    }
  }
  updateWallHeight(e) {
    if (this._editorWindow == null) return;
    let t = this._editorWindow.findChildByName("walls_fixed_height_enabled_checkbox");
    if (e === -1) {
      t?.unselect();
      this.enableWallHeightControls(false);
      return;
    }
    t?.select();
    this.enableWallHeightControls(true);
    let r = this._editorWindow.findChildByName("wall_height_number");
    let a = this._editorWindow.findChildByName("wall_height_slider");
    let s = this._editorWindow.findChildByName("wall_height_slider_track");
    if (r != null) {
      r.caption = String(e + 1);
    }
    if (a != null && s != null) {
      s.x = e * (Number(a.width) / BCFloorPlanEditor.WALL_HEIGHT_LIMIT);
    }
  }
  updatePreviewBitmap(e) {
    let t = this._editorWindow?.findChildByName("preview_bitmap");
    if (t != null) {
      t.bitmap = e;
    }
  }
  get windowManager() {
    if (this._windowManager == null) throw new Error("BCFloorPlanEditor has been disposed.");
    return this._windowManager;
  }
  get heightMapBitmapElement() {
    let e = this._editorWindow?.findChildByName("heightmap_bitmap");
    if (e == null) throw new Error("Height map bitmap element is not available.");
    return e;
  }
  get heightMapMouseCapturer() {
    let e = this._editorWindow?.findChildByName("mouse_capturer");
    if (e == null) throw new Error("Height map mouse capturer is not available.");
    return e;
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
  findBitmapAsset(e) {
    let t = this._windowManager?.assets.getAssetByName(e)?.content;
    return t instanceof BitmapData ? t : null;
  }
  getBitmapAsset(e) {
    let t = this.findBitmapAsset(e);
    if (t == null) throw new Error(`Missing floor plan editor bitmap asset: ${e}`);
    return t;
  }
  static getThicknessSettingBySelectionIndex(e) {
    switch (e) {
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
  onBcStatus = __name((e) => {
    this._bcSecondsLeft = e.getParser().secondsLeft;
    if (this._bcSecondsCountdownTimer == null) {
      this._bcSecondsCountdownTimer = new Timer(1e4);
      this._bcSecondsCountdownTimer.addEventListener(TimerEvent.TIMER, this.onBcCountdownTimerEvent);
      this._bcSecondsCountdownTimer.start();
    }
  }, "onBcStatus");
  onBcCountdownTimerEvent = __name((e) => {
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
    let e = this.getXmlAsset("floor_plan_editor_bc_xml");
    this._editorWindow = this._windowManager.buildFromXML(e, 1);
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
  editorWindowProcedure = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._editorWindow == null)) {
      switch (t.name) {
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
      if (this._drawModes.includes(t.name)) {
        this.setDrawMode(t.name);
      }
    }
  }, "editorWindowProcedure");
  onKeyboardEvent = __name((e) => {
    switch (e.type) {
      case WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN:
        switch (e.keyCode) {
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
        if (e.keyCode === Keyboard.SHIFT && this._heightMapEditor != null) {
          this._heightMapEditor.colorPickMode = false;
        }
        break;
    }
  }, "onKeyboardEvent");
  setDrawMode(e) {
    this._drawMode = e;
  }
  colorMapWindowProcedure = __name((e, t) => {
    if (!(this._editorWindow == null || this._heightMapEditor == null)) {
      if (e.type === WindowMouseEvent.DOWN) {
        this._colorMapMouseDown = true;
        return;
      }
      if (e.type === WindowMouseEvent.UP || e.type === WindowMouseEvent.UP_OUTSIDE) {
        this._colorMapMouseDown = false;
        return;
      }
      if (e.type === WindowMouseEvent.CLICK || (this._colorMapMouseDown && e.type === WindowMouseEvent.MOVE)) {
        let r = e;
        let a = this._editorWindow.findChildByName("tile_height_colormap");
        let s = ((Number(r.localX) / Number(a?.width ?? 0)) * this._heightMapEditor.heigthColorMap.length) >>> 0;
        this.updateColorSliderTrack(s);
        this._heightMapEditor.drawingHeight = s;
      }
    }
  }, "colorMapWindowProcedure");
  wallHeightSliderProcedure = __name((e, t) => {
    if (this._editorWindow != null) {
      if (e.type === WindowMouseEvent.DOWN) this._wallHeightSliderMouseDown = true;
      else if (e.type === WindowMouseEvent.UP || e.type === WindowMouseEvent.UP_OUTSIDE)
        this._wallHeightSliderMouseDown = false;
      else if (
        e.type === WindowMouseEvent.CLICK ||
        (this._wallHeightSliderMouseDown && e.type === WindowMouseEvent.MOVE)
      ) {
        let r = e;
        let a = this._editorWindow.findChildByName("wall_height_slider");
        let s = ((Number(r.localX) / Number(a?.width ?? 0)) * BCFloorPlanEditor.WALL_HEIGHT_LIMIT) >>> 0;
        this.updateWallHeight(s);
        this._fixedWallsHeight = s;
      }
      e.stopPropagation();
    }
  }, "wallHeightSliderProcedure");
  enableWallHeightControls(e) {
    if (this._editorWindow != null)
      for (let t of ["wall_height_text", "wall_height_number", "wall_height_slider", "wall_height_slider_track"]) {
        let r = this._editorWindow.findChildByName(t);
        if (r != null) {
          if (e) {
            r.enable();
            r.blend = 1;
          } else {
            r.disable();
            r.blend = 0.6;
          }
        }
      }
  }
  onFloorHeightMap = __name((e) => {
    this._lastReceivedMapEvent = e;
    this._floorPlanCache.onFloorHeightMap(e);
    this._fixedWallsHeight = e.getParser().fixedWallsHeight;
    this._floorPlanPreviewer?.updatePreview();
    this._heightMapEditor?.refreshFromCache();
    if (this._editorWindow != null) {
      this.updateWallHeight(this._fixedWallsHeight);
    }
  }, "onFloorHeightMap");
  onEntryTileData = __name((e) => {
    if (this._editorWindow == null) return;
    let t = e.getParser();
    this._floorPlanCache.entryPoint = new FlashPoint(t.x, t.y);
    this._floorPlanCache.entryPointDir = t.dir;
    this._heightMapEditor?.refreshFromCache();
    this.updateEntryDirectionAvatar();
  }, "onEntryTileData");
  onOccupiedTiles = __name((e) => {
    this._floorPlanCache.onOccupiedTiles(e);
    this._heightMapEditor?.refreshFromCache();
  }, "onOccupiedTiles");
  onRoomVisualizationSettings = __name((e) => {
    let t = e.getParser();
    this._floorThickness = this.getThicknessSelectionIndex(t.floorThicknessMultiplier);
    this._wallThickness = this.getThicknessSelectionIndex(t.wallThicknessMultiplier);
    this.updateThicknessSelection();
  }, "onRoomVisualizationSettings");
  onPerkAllowances = __name((e) => {
    this._largeFloorPlansAllowed = e.getParser().isPerkAllowed(PerkEnum.BUILDER_AT_WORK);
  }, "onPerkAllowances");
  createTileHeightColorMap(e) {
    if (this._editorWindow == null) return;
    let t = this._editorWindow.findChildByName("tile_height_colormap");
    if (t == null) return;
    t.bitmap = new BitmapData(t.width, t.height, false, 0);
    let r = new FlashRectangle(0, 0, 1, t.height);
    for (let a = 0; a < t.width; a += 1) {
      let s = Math.min(e.length - 1, Math.trunc((Number(a) / t.width) * e.length));
      let o = e[s] ?? [0, 0, 0];
      let d =
        ((Math.trunc(255 * o[0]) & 255) << 16) + ((Math.trunc(255 * o[1]) & 255) << 8) + (Math.trunc(255 * o[2]) & 255);
      r.x = a;
      t.bitmap.fillRect(r, d);
    }
  }
  updateEntryDirectionAvatar() {
    if (this._editorWindow == null) return;
    let t = this._editorWindow.findChildByName("enterdirection_ghost_avatar")?.widget;
    if (t != null) {
      t.direction = this._floorPlanCache.entryPointDir;
    }
  }
  getThicknessSelectionIndex(e) {
    switch (e) {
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
    let e = this._editorWindow.findChildByName("wall_thickness_drop");
    let t = this._editorWindow.findChildByName("floor_thickness_drop");
    if (e != null) {
      e.selection = this._wallThickness;
    }
    if (t != null) {
      t.selection = this._floorThickness;
    }
  }
  centerScrollableViews() {
    if (this._editorWindow == null) return;
    let e = this._editorWindow.findChildByName("heightmap_scroll_horizontal");
    let t = this._editorWindow.findChildByName("heightmap_scroll_vertical");
    let r = this._editorWindow.findChildByName("preview_scroll_horizontal");
    let a = this._editorWindow.findChildByName("preview_scroll_vertical");
    if (e != null) {
      e.scrollH = 0.5;
    }
    if (t != null) {
      t.scrollV = 0.5;
    }
    if (r != null) {
      r.scrollH = 0.5;
    }
    if (a != null) {
      a.scrollV = 0.5;
    }
  }
  getXmlAsset(e) {
    let t = this._windowManager?.assets.getAssetByName(e)?.content;
    if (typeof t == "string") return new xmlFactory(t);
    if (t != null) return t;
    throw new Error(`Missing floor plan editor XML asset: ${e}`);
  }
  onRoomDisposed = __name((e) => {
    this.visible = false;
  }, "onRoomDisposed");
};
