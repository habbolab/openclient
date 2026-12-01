var ChestSettingsUI = class extends AbstractUbuntuWiredUI {
  constructor(t, r) {
    super(t.roomEvents, r);
    this._chestController = t;
    this._updateSuccessEvent = new ChestPreferencesUpdateSuccessMessageEvent((k) => this.onUpdateSuccess(k));
    this._chestController.addMessageEvent(this._updateSuccessEvent);
    let a = r.wiredStyle;
    let s = [
      new CheckboxOptionParam("${wiredchests.settings.access.open}"),
      new CheckboxOptionParam("${wiredchests.settings.access.donate}"),
    ];
    this._accessCheckboxes = r.createCheckboxGroup(s);
    let o = r.createBorderSection("${wiredchests.settings.access}", this._accessCheckboxes);
    this._chestName = r.createTextInput(new TextInputParam("", 30));
    this._chestDesc = r.createTextArea(new TextAreaParam(64, -1, 4, -1, 200, "", null, null, true, true));
    let d = r.createSection("${wiredchests.settings.info.name}", this._chestName);
    d.splitterVisible = false;
    let c = r.createSection("${wiredchests.settings.info.desc}", this._chestDesc);
    let f = r.createSimpleListView(true, [d, c]);
    f.spacing = a.sectionSpacing;
    let l = r.createBorderSection("${wiredchests.settings.info}", f);
    let b = [0, 1, 2, 3].map((k) => new ExpandableDropdownOption(k, `\${wiredchests.settings.appearance.state.${k}}`));
    let _ = [0, 1, 2, 3, 4, 5, 6, 7].map(
      (k) => new ExpandableDropdownOption(k, `\${wiredchests.settings.appearance.preview.${k}}`),
    );
    let u = [1, 2, 3, 4].map((k) => new ExpandableDropdownOption(k, String(k)));
    this._chestState = r.createDropdown(new DropdownParam("${wiredchests.settings.appearance.state}", b));
    let p = r.createSection("${wiredchests.settings.appearance.state}", this._chestState);
    p.splitterVisible = false;
    this._openStateDropdown = r.createDropdown(
      new DropdownParam("${wiredchests.settings.appearance.preview}", _, (k) => this.onChangePreviewItems(k)),
    );
    this._previewSection = r.createSection(
      "${wiredchests.settings.appearance.preview}",
      r.createSimpleListView(true, [
        this._openStateDropdown,
        r.createText("${wiredchests.settings.appearance.preview.note}").halfBlend(),
      ]),
    );
    this._amountPreviewDropdown = r.createDropdown(
      new DropdownParam("${wiredchests.settings.appearance.preview_amount}", u),
    );
    this._previewAmountSection = r.createSection(
      "${wiredchests.settings.appearance.preview_amount}",
      this._amountPreviewDropdown,
    );
    let m = r.createSimpleListView(true, [p, this._previewSection, this._previewAmountSection]);
    m.spacing = a.sectionSpacing;
    let v = r.createBorderSection("${wiredchests.settings.appearance}", m);
    let w = r.createSimpleListView(
      false,
      [
        r.createBitmapWrapperPreset("${image.library.url}catalogue/icon_80.png"),
        r.createText("${wiredchests.settings.wired.upgrade}", new TextParam(TextParam.MODE_STRETCH)),
      ],
      true,
    );
    this._upgradeButton = r.createContainerButtonPreset(w.alignCenter(), this.onClickUpgrade, false);
    this._wiredEnabledIcon = r.createBitmapWrapperPreset("icon_checkmark_small");
    this._wiredRow = r.createSimpleListView(false, [this._upgradeButton, this._wiredEnabledIcon], true);
    let I = r.createBorderSection("${wiredchests.settings.wired}", this._wiredRow);
    let C = 420;
    let E = Capabilities.screenResolutionY / 2.4;
    let R = new ListScrollParams(false, C, E, true);
    this.framePreset = r.createFramePreset(
      [o, l, v, I, this.footerPreset],
      this.onCloseClicked,
      null,
      -1,
      false,
      false,
      R,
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
  onUpdateSuccess(t) {
    if (t.getParser().chestId === this._chestId && !t.getParser().isNotificationPreferences) {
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
  onChangePreviewItems(t) {
    this._previewAmountSection.disabled = t.id === 0;
  }
  set chestType(t) {
    this._chestType = t;
    this._previewSection.visible = this._chestType === WiredChestType.TYPE_FURNI;
    this._previewAmountSection.visible = this._chestType === WiredChestType.TYPE_FURNI;
    let r = this.localization.getLocalization(
      `wiredchests.${t === WiredChestType.TYPE_FURNI ? "furni" : "coin"}_chest`,
    );
    this.framePreset.title = this.localization.getLocalizationWithParams(
      "wiredchests.settings.title",
      "",
      "chest_type",
      r,
    );
  }
  onEdit(t, r, a, s, o) {
    this.chestType = r;
    this._chestId = t;
    this._chestItemType = a;
    this._isRookieChest = s;
    this._accessCheckboxes.get(0).selected = o.getValue(WiredChestWrapperView.EVERYONE_CAN_OPEN_KEY) === "1";
    this._accessCheckboxes.get(1).selected = o.getValue(WiredChestWrapperView.EVERYONE_CAN_DONATE_KEY) === "1";
    this._chestName.text = o.getValue(WiredChestWrapperView.CHEST_NAME_KEY) ?? "";
    this._chestDesc.text = o.getValue(WiredChestWrapperView.CHEST_DESC_KEY) ?? "";
    this._chestState.selectedId = Number(o.getValue(WiredChestWrapperView.STATE_CONTROL_MODE) ?? 0);
    let d = o.getValue(WiredChestWrapperView.IS_WIRED_ENABLED) === "1";
    this._upgradeButton.disabled = d;
    this._wiredEnabledIcon.visible = d;
    if (r === WiredChestType.TYPE_FURNI) {
      let c = Number(o.getValue(WiredChestWrapperView.PREVIEW_MODE_KEY) ?? 0);
      this._openStateDropdown.selectedId = c;
      this._amountPreviewDropdown.selectedId = Number(o.getValue(WiredChestWrapperView.PREVIEW_AMOUNT_KEY) ?? 0);
      this._previewAmountSection.disabled = c === 0;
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
