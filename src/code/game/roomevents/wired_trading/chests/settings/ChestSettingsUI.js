var ChestSettingsUI = class extends AbstractUbuntuWiredUI {
  constructor(chestController, presetManager) {
    super(chestController.roomEvents, presetManager);
    this._chestController = chestController;
    this._updateSuccessEvent = new ChestPreferencesUpdateSuccessMessageEvent((event) => this.onUpdateSuccess(event));
    this._chestController.addMessageEvent(this._updateSuccessEvent);
    let wiredStyle = presetManager.wiredStyle;
    let accessOptions = [
      new CheckboxOptionParam("${wiredchests.settings.access.open}"),
      new CheckboxOptionParam("${wiredchests.settings.access.donate}"),
    ];
    this._accessCheckboxes = presetManager.createCheckboxGroup(accessOptions);
    let borderSection = presetManager.createBorderSection("${wiredchests.settings.access}", this._accessCheckboxes);
    this._chestName = presetManager.createTextInput(new TextInputParam("", 30));
    this._chestDesc = presetManager.createTextArea(new TextAreaParam(64, -1, 4, -1, 200, "", null, null, true, true));
    let section = presetManager.createSection("${wiredchests.settings.info.name}", this._chestName);
    section.splitterVisible = false;
    let descSection = presetManager.createSection("${wiredchests.settings.info.desc}", this._chestDesc);
    let simpleListView = presetManager.createSimpleListView(true, [section, descSection]);
    simpleListView.spacing = wiredStyle.sectionSpacing;
    let infoBorderSection = presetManager.createBorderSection("${wiredchests.settings.info}", simpleListView);
    let stateOptions = [0, 1, 2, 3].map(
      (stateId) => new ExpandableDropdownOption(stateId, `\${wiredchests.settings.appearance.state.${stateId}}`),
    );
    let previewOptions = [0, 1, 2, 3, 4, 5, 6, 7].map(
      (previewId) =>
        new ExpandableDropdownOption(previewId, `\${wiredchests.settings.appearance.preview.${previewId}}`),
    );
    let amountOptions = [1, 2, 3, 4].map((amount) => new ExpandableDropdownOption(amount, String(amount)));
    this._chestState = presetManager.createDropdown(
      new DropdownParam("${wiredchests.settings.appearance.state}", stateOptions),
    );
    let stateSection = presetManager.createSection("${wiredchests.settings.appearance.state}", this._chestState);
    stateSection.splitterVisible = false;
    this._openStateDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredchests.settings.appearance.preview}", previewOptions, (event) =>
        this.onChangePreviewItems(event),
      ),
    );
    this._previewSection = presetManager.createSection(
      "${wiredchests.settings.appearance.preview}",
      presetManager.createSimpleListView(true, [
        this._openStateDropdown,
        presetManager.createText("${wiredchests.settings.appearance.preview.note}").halfBlend(),
      ]),
    );
    this._amountPreviewDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredchests.settings.appearance.preview_amount}", amountOptions),
    );
    this._previewAmountSection = presetManager.createSection(
      "${wiredchests.settings.appearance.preview_amount}",
      this._amountPreviewDropdown,
    );
    let appearanceListView = presetManager.createSimpleListView(true, [
      stateSection,
      this._previewSection,
      this._previewAmountSection,
    ]);
    appearanceListView.spacing = wiredStyle.sectionSpacing;
    let appearanceBorderSection = presetManager.createBorderSection(
      "${wiredchests.settings.appearance}",
      appearanceListView,
    );
    let upgradeListView = presetManager.createSimpleListView(
      false,
      [
        presetManager.createBitmapWrapperPreset("${image.library.url}catalogue/icon_80.png"),
        presetManager.createText("${wiredchests.settings.wired.upgrade}", new TextParam(TextParam.MODE_STRETCH)),
      ],
      true,
    );
    this._upgradeButton = presetManager.createContainerButtonPreset(
      upgradeListView.alignCenter(),
      this.onClickUpgrade,
      false,
    );
    this._wiredEnabledIcon = presetManager.createBitmapWrapperPreset("icon_checkmark_small");
    this._wiredRow = presetManager.createSimpleListView(false, [this._upgradeButton, this._wiredEnabledIcon], true);
    let wiredBorderSection = presetManager.createBorderSection("${wiredchests.settings.wired}", this._wiredRow);
    let minHeight = 420;
    let maxHeight = Capabilities.screenResolutionY / 2.4;
    let listScrollParams = new ListScrollParams(false, minHeight, maxHeight, true);
    this.framePreset = presetManager.createFramePreset(
      [borderSection, infoBorderSection, appearanceBorderSection, wiredBorderSection, this.footerPreset],
      this.onCloseClicked,
      null,
      -1,
      false,
      false,
      listScrollParams,
    );
    this.framePreset.resizeToWidth(300);
  }
  static {
    __name(this, "ChestSettingsUI");
  }
  _accessCheckboxes;
  _chestName;
  _chestDesc;
  _chestState;
  _previewSection;
  _openStateDropdown;
  _previewAmountSection;
  _amountPreviewDropdown;
  _wiredRow;
  _upgradeButton;
  _wiredEnabledIcon;
  _confirmationView = null;
  _updateSuccessEvent;
  _chestType = 0;
  _chestId = -1;
  _chestItemType = 0;
  _isRookieChest = false;
  onUpdateSuccess(chestPreferencesUpdateSuccessMessageEvent) {
    if (
      chestPreferencesUpdateSuccessMessageEvent.getParser().chestId === this._chestId &&
      !chestPreferencesUpdateSuccessMessageEvent.getParser().isNotificationPreferences
    ) {
      this.hideFrame();
    }
  }
  hideFrame() {
    super.hideFrame();
    this._confirmationView?.hide();
  }
  onClickUpgrade = __name(() => {
    if (this._confirmationView == null) {
      this._confirmationView = new WiredChestWiredUpdateConfirmationView(this);
    }
    this._confirmationView.initialize(this._chestId, this._chestType, this._chestItemType, this._isRookieChest);
    this._confirmationView.show();
  }, "onClickUpgrade");
  confirmUpgrade() {
    this._upgradeButton.disabled = true;
    this._wiredEnabledIcon.visible = true;
    this.onSaveClicked();
  }
  onChangePreviewItems(expandableDropdownOption) {
    this._previewAmountSection.disabled = expandableDropdownOption.id === 0;
  }
  set chestType(chestType) {
    this._chestType = chestType;
    this._previewSection.visible = this._chestType === WiredChestType.TYPE_FURNI;
    this._previewAmountSection.visible = this._chestType === WiredChestType.TYPE_FURNI;
    let localization = this.localization.getLocalization(
      `wiredchests.${chestType === WiredChestType.TYPE_FURNI ? "furni" : "coin"}_chest`,
    );
    this.framePreset.title = this.localization.getLocalizationWithParams(
      "wiredchests.settings.title",
      "",
      "chest_type",
      localization,
    );
  }
  onEdit(chestId, chestType, chestItemType, isRookieChest, map) {
    this.chestType = chestType;
    this._chestId = chestId;
    this._chestItemType = chestItemType;
    this._isRookieChest = isRookieChest;
    this._accessCheckboxes.get(0).selected = map.getValue(WiredChestWrapperView.EVERYONE_CAN_OPEN_KEY) === "1";
    this._accessCheckboxes.get(1).selected = map.getValue(WiredChestWrapperView.EVERYONE_CAN_DONATE_KEY) === "1";
    this._chestName.text = map.getValue(WiredChestWrapperView.CHEST_NAME_KEY) ?? "";
    this._chestDesc.text = map.getValue(WiredChestWrapperView.CHEST_DESC_KEY) ?? "";
    this._chestState.selectedId = Number(map.getValue(WiredChestWrapperView.STATE_CONTROL_MODE) ?? 0);
    let isWiredEnabled = map.getValue(WiredChestWrapperView.IS_WIRED_ENABLED) === "1";
    this._upgradeButton.disabled = isWiredEnabled;
    this._wiredEnabledIcon.visible = isWiredEnabled;
    if (chestType === WiredChestType.TYPE_FURNI) {
      let previewMode = Number(map.getValue(WiredChestWrapperView.PREVIEW_MODE_KEY) ?? 0);
      this._openStateDropdown.selectedId = previewMode;
      this._amountPreviewDropdown.selectedId = Number(map.getValue(WiredChestWrapperView.PREVIEW_AMOUNT_KEY) ?? 0);
      this._previewAmountSection.disabled = previewMode === 0;
    }
    this.showFrame();
  }
  onSaveClicked = __name(() => {
    this._chestController.send(
      new SetChestPreferencesMessageComposer(
        this._chestId,
        this._chestName.text,
        this._chestDesc.text,
        this._accessCheckboxes.get(0).selected,
        this._accessCheckboxes.get(1).selected,
        this._chestState.selectedId,
        this._openStateDropdown.selectedId,
        this._amountPreviewDropdown.selectedId,
        this._upgradeButton.disabled,
      ),
    );
  }, "onSaveClicked");
  get chestController() {
    return this._chestController;
  }
  dispose() {
    if (!this.disposed) {
      this._confirmationView?.dispose();
      this._confirmationView = null;
      this._chestController.removeMessageEvent(this._updateSuccessEvent);
      this._updateSuccessEvent = null;
      this._chestController = null;
      super.dispose();
    }
  }
};
