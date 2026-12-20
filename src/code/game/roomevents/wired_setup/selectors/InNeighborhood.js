var InNeighborhood = class InNeighborhood extends DefaultSelectorType {
  static {
    __name(this, "InNeighborhood");
  }
  static DRAW_MODES = ["add_tile", "remove_tile", "set_root_tile"];
  _drawMode = "add_tile";
  _rootTile = null;
  _floor = null;
  _userSourceSelected = false;
  _floorEditor = null;
  _floorDrawing = null;
  _rootXInput = null;
  _rootYInput = null;
  _drawButtonsByMode = {};
  _preferBigMode = false;
  _inBigMode = false;
  _screenSizeButton = null;
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
  }
  onInit(userDefinedRoomEvents) {
    super.onInit(userDefinedRoomEvents);
    this.setRootTileInternal(0, 0, false);
    let floorPlan = SpiralUtils.parseSpiralVector([], NeighborhoodFloor.RADIUS);
    this._floor = new NeighborhoodFloor(floorPlan, !this._preferBigMode, this.onDrawingChanged);
  }
  onEditStart(triggerable) {
    this._inBigMode = this._preferBigMode;
    this._userSourceSelected = triggerable.getBoolean(0);
    this.setRootTileInternal(triggerable.intParams[1], triggerable.intParams[2], true);
    this.setMode("add_tile");
    let floorPlan = SpiralUtils.parseSpiralVector(triggerable.intParams.slice(3), NeighborhoodFloor.RADIUS);
    this._floor = new NeighborhoodFloor(floorPlan, !this._inBigMode, this.onDrawingChanged);
    if (!this._inBigMode && !this._floor.smallModeAllowed()) {
      this._floor.smallMode = false;
      this._inBigMode = true;
    }
    if (this._floorDrawing != null) {
      this._floorDrawing.setFloor(this._floor);
      this._floorDrawing.setMode(this._drawMode);
    }
    this.updateResolutionButtonUI();
    this.roomEventsCtrl.resizeFrame();
  }
  readIntParamsFromForm() {
    return [this._userSourceSelected ? 1 : 0, this._rootTile.x, this._rootTile.y].concat(
      SpiralUtils.createSpiralVector(this._floor.floorPlanCache, NeighborhoodFloor.RADIUS),
    );
  }
  updateResolutionButtonUI() {
    this._screenSizeButton.disabled = !this._floor.smallModeAllowed();
    this._screenSizeButton.assetName = this._inBigMode ? "reduce_image" : "enlarge_image";
  }
  setMode(drawMode) {
    this._drawMode = drawMode;
    if (this._floorDrawing != null) {
      this._floorDrawing.setMode(this._drawMode);
    }
    for (let drawMode of InNeighborhood.DRAW_MODES) {
      let button = this._drawButtonsByMode[drawMode];
      if (button != null) {
        button.selected = this._drawMode === drawMode;
      }
    }
  }
  mergedSelections() {
    return [[0, 0]];
  }
  mergedSelectionTitle(index) {
    return "wiredfurni.params.sources.merged.title.neighborhood";
  }
  setMergedType(index, type) {
    this._userSourceSelected = type === WiredInputSourcePicker.USER_SOURCE;
  }
  getMergedType(index) {
    return this._userSourceSelected ? WiredInputSourcePicker.USER_SOURCE : WiredInputSourcePicker.FURNI_SOURCE;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
  updateRootInputText() {
    if (this._rootXInput != null) {
      this._rootXInput.value = this._rootTile.x;
    }
    if (this._rootYInput != null) {
      this._rootYInput.value = this._rootTile.y;
    }
  }
  setRootTileInternal(x, y, updateDrawing) {
    let tileX = Math.trunc(x);
    let tileY = Math.trunc(y);
    if (this._rootTile == null) {
      this._rootTile = new FlashPoint(tileX, tileY);
    } else {
      this._rootTile.x = tileX;
      this._rootTile.y = tileY;
    }
    this.updateRootInputText();
    if (updateDrawing && this._floorDrawing != null) {
      this._floorDrawing.setRootTile(tileX, tileY);
    }
  }
  onRootXChanged = __name((x) => {
    this.setRootTileInternal(x, this._rootTile.y, true);
  }, "onRootXChanged");
  onRootYChanged = __name((y) => {
    this.setRootTileInternal(this._rootTile.x, y, true);
  }, "onRootYChanged");
  onRootTileChangedFromPreset = __name((x, y) => {
    this.setRootTileInternal(x, y, false);
  }, "onRootTileChangedFromPreset");
  toggleScreenSize = __name(() => {
    this._inBigMode = !this._inBigMode;
    this._preferBigMode = this._inBigMode;
    this._floor.smallMode = !this._inBigMode;
    this._floorDrawing.setFloor(this._floor);
    this.updateResolutionButtonUI();
    this.roomEventsCtrl.resizeFrame();
  }, "toggleScreenSize");
  onDrawingChanged = __name(() => {
    this.updateResolutionButtonUI();
  }, "onDrawingChanged");
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let assetButtons = [
      new AssetButtonParam("add", "", () => {
        this.setMode(InNeighborhood.DRAW_MODES[0]);
      }),
      new AssetButtonParam(
        "remove",
        "",
        () => {
          this.setMode(InNeighborhood.DRAW_MODES[1]);
        },
        true,
      ),
      new AssetButtonParam("reference", "", () => {
        this.setMode(InNeighborhood.DRAW_MODES[2]);
      }),
      new AssetButtonParam("enlarge_image", "", this.toggleScreenSize, false, true),
    ];
    let assetButtonRow = presetManager.createAssetButtonRow(assetButtons);
    this._floorDrawing = presetManager.createFloorDrawingPreset(this.onRootTileChangedFromPreset);
    this._floorEditor = presetManager.createFloorEditorPreset(assetButtonRow, this._floorDrawing);
    this._screenSizeButton = assetButtonRow.buttons[3];
    if (this._floor != null) {
      this._floorDrawing.setFloor(this._floor);
      this._floorDrawing.setRootTile(this._rootTile.x, this._rootTile.y);
      this._floorDrawing.setMode(this._drawMode);
    }
    this._rootXInput = presetManager.createNamedNumberInput(new NumberInputParam(0, -64, 64, 20), "x:");
    this._rootYInput = presetManager.createNamedNumberInput(new NumberInputParam(0, -64, 64, 20), "y:");
    this._rootXInput.onValueChange = this.onRootXChanged;
    this._rootYInput.onValueChange = this.onRootYChanged;
    let simpleListView = presetManager.createSimpleListView(false, [this._rootXInput, this._rootYInput]);
    simpleListView.spacing = wiredStyle.genericHorizontalSpacing;
    let buttons = assetButtonRow.buttons;
    for (let index = 0; index < InNeighborhood.DRAW_MODES.length && index < buttons.length; index += 1)
      this._drawButtonsByMode[InNeighborhood.DRAW_MODES[index]] = buttons[index];
    this.setMode(this._drawMode);
    let neighborhoodRow = presetManager.createSimpleListView(true, [this._floorEditor, simpleListView.alignRight()]);
    let section = presetManager.createSection(this.l("neighborhood_selection"), neighborhoodRow);
    wiredUIBuilder.addElements(section);
  }
  get widthModifier() {
    return this._inBigMode ? 1.7 : 1;
  }
};
