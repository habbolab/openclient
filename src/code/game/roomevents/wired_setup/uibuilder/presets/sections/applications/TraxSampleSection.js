var TraxSampleSection = class TraxSampleSection extends AbstractSectionPreset {
  static {
    __name(this, "TraxSampleSection");
  }
  static PACK_IDS = TraxSamplePacks.allPackIds;
  static PACK_COLORS = [
    6802640, 6802640, 13408512, 6737049, 16737894, 6724044, 4473924, 12303291, 16763955, 16751103, 8912896, 5592405,
    10053171, 13395507, 13421670, 6724095, 6710835, 13382451, 16724787, 6736896, 6724095, 3381555, 4473924, 6737151,
    6710886, 3355443, 16764006, 13382604, 16763904, 16724736, 13158, 16764159, 6697728, 0, 6710886, 4473924, 10079334,
    16764006, 15658734, 4473924, 10079436, 26163, 4473924, 4473924, 3355443, 3355443, 7829367, 3355494, 4473924,
    16750848, 16763904, 4473924, 15658734, 10027263, 6710937, 3355494, 16763955, 16711935, 13395456, 52428, 47872,
    13408512, 6737151, 13421670, 3355392, 6723942, 6723840, 10053171, 6723840, 10079283, 15658734, 14483456, 1205191,
    6802640,
  ];
  _selectedPackId = TraxSampleSection.PACK_IDS[0];
  _selectedSampleIndex = 0;
  _preview = null;
  _content;
  _icon;
  _operandSection;
  _buttons = [];
  _useSampleButton;
  _onSampleUsed;
  _picker = null;
  _pickerIconPresets = [];
  _packIdsByImageId = new Map();
  constructor(roomEvents, presetManager, wiredStyle, sourceOptions, onSampleUsed) {
    super(roomEvents, presetManager, wiredStyle);
    this._onSampleUsed = onSampleUsed;
    this._icon = this.createPackIconPreset();
    let simpleListView = presetManager.createSimpleListView(
      false,
      [
        this._icon,
        presetManager.createButton("${wiredfurni.params.trax_sound.pick_pack}", this.openPackPicker.bind(this)),
      ],
      true,
    );
    this._operandSection = presetManager.createValueOrVariableSection(
      0,
      sourceOptions,
      "${wiredfurni.params.trax_sound.sample}",
      1,
      TraxSamplePacks.SAMPLES_PER_PACK,
      false,
      0,
    );
    let rowViews = [];
    for (let i = 0; i < 3; i++) {
      let rowButtons = [];
      for (let j = 0; j < 3; j++) {
        let sampleIndex = i * 3 + j + 1;
        let clickableBitmapViewPreset = presetManager.createClickableBitmapViewPreset(
          this.createSamplePreviewHandler(sampleIndex),
        );
        clickableBitmapViewPreset.setBitmapSize(21, 21);
        clickableBitmapViewPreset.window.toolTipCaption = roomEvents.localization.getLocalizationWithParams(
          "wiredfurni.params.trax_sound.preview",
          "",
          "index",
          String(sampleIndex),
        );
        this._buttons.push(clickableBitmapViewPreset);
        rowButtons.push(clickableBitmapViewPreset);
      }
      let simpleListView = presetManager.createSimpleListView(false, rowButtons);
      simpleListView.spacing = 3;
      rowViews.push(simpleListView);
    }
    let sampleGrid = presetManager.createSimpleListView(true, rowViews);
    sampleGrid.spacing = 3;
    this._useSampleButton = presetManager.createButton(
      "${wiredfurni.params.trax_sound.use_sample}",
      this.onUseSampleClicked.bind(this),
    );
    this._content = presetManager.createSimpleListView(true, [
      simpleListView,
      presetManager.createText("${wiredfurni.params.trax_sound.sample}", new TextParam(TextParam.MODE_MULTILINE, true)),
      this._operandSection,
      presetManager.createSimpleListView(false, [sampleGrid, this._useSampleButton], true),
    ]);
    this.initializeSection(
      "",
      presetManager.createPaddedContainerPreset(
        this._content,
        0,
        wiredStyle.sectionSpacing,
        0,
        wiredStyle.sectionSpacing,
      ),
    );
    this.headerVisible = false;
    this.resetSampleSelection();
  }
  init(event) {
    this.close();
    this.selectPack(event.getInt(0));
    this._operandSection.init(
      event.wiredContext.roomVariablesList,
      event.getInt(1) === ValueOrVariableSection.OPTION_LITERAL ? WiredVariable.NO_VARIABLE_ID : event.variableIds[0],
      event.getInt(3),
      event.getInt(1),
      event.getInt(2),
    );
  }
  get operand() {
    return this._operandSection;
  }
  get selectedPackId() {
    return this._selectedPackId;
  }
  createSamplePreviewHandler(selectedSampleIndex) {
    return () => {
      this.stopPreview();
      this._selectedSampleIndex = selectedSampleIndex;
      this.refreshButtons();
      this._useSampleButton.disabled = false;
      this._preview = this._roomEvents.soundManager.playTraxSample(
        TraxSamplePacks.getPackSampleId(this._selectedPackId, selectedSampleIndex),
      );
    };
  }
  onUseSampleClicked() {
    if (this._selectedSampleIndex !== 0) {
      this._operandSection.text = String(this._selectedSampleIndex);
      this._onSampleUsed();
    }
  }
  stopPreview() {
    if (this._preview != null) {
      this._preview.stop();
      this._preview = null;
    }
  }
  resetSampleSelection() {
    this.stopPreview();
    this._selectedSampleIndex = 0;
    this._useSampleButton.disabled = true;
    this.refreshButtons();
  }
  refreshButtons() {
    let content = this._roomEvents.windowManager.assets.getAssetByName("traxeditor_module").content;
    let iconsContent = this._roomEvents.windowManager.assets.getAssetByName("traxeditor_module_icons").content;
    let index = TraxSampleSection.PACK_IDS.indexOf(this._selectedPackId);
    let baseColor = TraxSampleSection.PACK_COLORS[index] ?? 15708416;
    let highlightColor = baseColor === 0 ? 4473924 : RoomEventsUtil.lightenColor(baseColor, 1.4);
    for (let i = 0; i < this._buttons.length; i++) {
      let bitmapData = new BitmapData(21, 21, true, 0);
      let fillColor = 4278190080 | (i + 1 === this._selectedSampleIndex ? highlightColor : baseColor);
      bitmapData.fillRect(new FlashRectangle(4, 0, 13, 21), fillColor);
      bitmapData.fillRect(new FlashRectangle(0, 4, 21, 13), fillColor);
      bitmapData.fillRect(new FlashRectangle(2, 2, 17, 17), fillColor);
      bitmapData.copyPixels(content, content.rect, new FlashPoint(), null, null, true);
      bitmapData.copyPixels(
        iconsContent,
        new FlashRectangle(i * 19, 0, 19, 19),
        new FlashPoint(1, 1),
        null,
        null,
        true,
      );
      let button = this._buttons[i];
      if (button.bitmapWindow.bitmap != null) {
        button.bitmapWindow.bitmap.dispose();
      }
      button.bitmapWindow.bitmap = bitmapData;
    }
  }
  selectPack(selectedPackId) {
    this._selectedPackId = selectedPackId;
    this.resetSampleSelection();
    this.loadRowIcon(selectedPackId);
    this._content.resize();
  }
  getPackName(packId) {
    let floorItemDataByName = this._roomEvents.sessionDataManager.getFloorItemDataByName("sound_set_" + packId);
    if (
      floorItemDataByName != null &&
      floorItemDataByName.localizedName.length > 0 &&
      floorItemDataByName.localizedName !== "?"
    )
      return floorItemDataByName.localizedName;
    let productData = this._roomEvents.sessionDataManager.getProductData("A0 sound_set_" + packId);
    return productData != null && productData.name.length > 0 && productData.name !== "?"
      ? productData.name
      : this.localizations.getLocalizationWithParams(
          "wiredfurni.params.trax_sound.pack_name",
          "",
          "id",
          String(packId),
        );
  }
  createPackIconPreset() {
    let bitmapViewPreset = this._presetManager.createBitmapViewPreset();
    bitmapViewPreset.setBitmapSize(40, 40);
    return bitmapViewPreset;
  }
  loadRowIcon(packId) {
    let content = this._roomEvents.windowManager.assets.getAssetByName("placeholder_furni_small_png").content;
    this.setIcon(packId, content);
    let floorItemDataByName = this._roomEvents.sessionDataManager.getFloorItemDataByName("sound_set_" + packId);
    if (floorItemDataByName == null) return;
    let furnitureIcon = this._roomEvents.roomEngine.getFurnitureIcon(floorItemDataByName.id, this);
    if (furnitureIcon != null) {
      if (furnitureIcon.id > 0) {
        this._packIdsByImageId.set(furnitureIcon.id, packId);
      }
      if (furnitureIcon.data != null) {
        this.setIcon(packId, furnitureIcon.data);
        furnitureIcon.data.dispose();
      }
    }
  }
  setIcon(packId, icon) {
    if (packId === this._selectedPackId) {
      this.drawIcon(this._icon, icon);
    }
    if (this._pickerIconPresets[packId] != null) {
      this.drawIcon(this._pickerIconPresets[packId], icon);
    }
  }
  drawIcon(bitmapViewPreset, icon) {
    let bitmapData = new BitmapData(40, 40, true, 0);
    bitmapData.copyPixels(
      icon,
      icon.rect,
      new FlashPoint(Math.trunc((40 - icon.width) / 2), Math.trunc((40 - icon.height) / 2)),
    );
    if (bitmapViewPreset.bitmapWindow.bitmap != null) {
      bitmapViewPreset.bitmapWindow.bitmap.dispose();
    }
    bitmapViewPreset.bitmapWindow.bitmap = bitmapData;
  }
  imageReady(imageId, image) {
    let packId = this._packIdsByImageId.get(imageId);
    if (!this.disposed && packId != null) {
      this.setIcon(packId, image);
      this._packIdsByImageId.delete(imageId);
    }
    image.dispose();
  }
  imageFailed(imageId) {
    if (!this.disposed) {
      this._packIdsByImageId.delete(imageId);
    }
  }
  openPackPicker() {
    if (this._picker == null) {
      let rows = [];
      let PACK_IDS = TraxSampleSection.PACK_IDS;
      for (let i = 0; i < PACK_IDS.length; i += 3) {
        let rowItems = [];
        for (let packIndex = i; packIndex < i + 3 && packIndex < PACK_IDS.length; packIndex++)
          rowItems.push(this.createPackButton(PACK_IDS[packIndex]));
        let simpleListView = this._presetManager.createSimpleListView(false, rowItems);
        simpleListView.spacing = 6;
        let paddedContainerPreset = this._presetManager.createPaddedContainerPreset(simpleListView, 0, 0, 6, 0);
        paddedContainerPreset.window.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
        rows.push(paddedContainerPreset);
      }
      let scrollList = this._presetManager.createScrollList(rows, new ListScrollParams(false, 366, 366));
      scrollList.spacing = 6;
      this._picker = this._presetManager.createFramePreset(
        [this._presetManager.createPaddedContainerPreset(scrollList, 6, 6, 6, 6)],
        this.hidePicker.bind(this),
      );
      this._picker.title = "${wiredfurni.params.trax_sound.picker_title}";
      this._picker.resizeToWidth(360);
      this._roomEvents.windowManager.getDesktop(1)?.addChild(this._picker.window);
      this._picker.window.center();
    }
    this._picker.window.visible = true;
    this._picker.window.activate();
  }
  createPackButton(packId) {
    let iconPreset = this.createPackIconPreset();
    iconPreset.window.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    this._pickerIconPresets[packId] = iconPreset;
    let packName = this.getPackName(packId);
    let textParam = new TextParam(TextParam.MODE_MULTILINE, true, 2, false, TextFieldAutoSize.CENTER);
    textParam.textColor = this._presetWiredStyle.softTextColor;
    let text = this._presetManager.createText("", textParam);
    text.text = packName;
    let simpleListView = this._presetManager.createSimpleListView(true, [iconPreset.alignCenter(), text]);
    simpleListView.spacing = 3;
    let centeredList = this._presetManager.createSimpleListView(false, [simpleListView], true);
    centeredList.minHeight = 75;
    let paddedContainerPreset = this._presetManager.createPaddedContainerPreset(centeredList, 6, 6, 6, 6);
    paddedContainerPreset.window.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    paddedContainerPreset.window.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    paddedContainerPreset.window.setParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING, true);
    paddedContainerPreset.window.tags.push("#icon");
    let containerButtonPreset = this._presetManager.createContainerButtonPreset(
      paddedContainerPreset,
      this.createPackSelectHandler(packId),
      false,
    );
    containerButtonPreset.window.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    containerButtonPreset.window.setParamFlag(WindowParam.WINDOW_PARAM_FORCE_CLIPPING, true);
    containerButtonPreset.window.dynamicStyle = "button";
    containerButtonPreset.window.mouseThreshold = 0;
    containerButtonPreset.window.toolTipCaption = packName;
    this.loadRowIcon(packId);
    return containerButtonPreset;
  }
  createPackSelectHandler(packId) {
    return () => {
      this.selectPack(packId);
      this.hidePicker();
    };
  }
  hidePicker() {
    if (this._picker != null) {
      this._picker.window.visible = false;
    }
  }
  close() {
    this.stopPreview();
    this.hidePicker();
    this._operandSection.hideDetachedWindows();
  }
  dispose() {
    if (!this.disposed) {
      this.close();
      if (this._picker != null) {
        this._picker.dispose();
      }
      super.dispose();
      this._picker = null;
      this._buttons.length = 0;
      this._pickerIconPresets.length = 0;
      this._packIdsByImageId.clear();
    }
  }
};
