var GuildManagementWindowCtrl = class GuildManagementWindowCtrl {
  static {
    __name(this, "GuildManagementWindowCtrl");
  }
  static VIEW_IDENTITY = 1;
  static VIEW_BADGE = 2;
  static VIEW_COLORS = 3;
  static VIEW_CONFIRM = 4;
  static VIEW_SETTINGS = 5;
  static HEADER_CAPTION_Y = 43;
  static HEADER_DESC_Y = 69;
  static EDIT_HEADER_TEXTS_OFFSET = -20;
  static CREATE_HEADER_BITMAP_OFFSET = 36;
  static STEP_TITLE_Y_OFFSET_ACTIVE = 5;
  static STEP_TITLE_Y_OFFSET_INACTIVE = 9;
  static STEP_TITLE_CREDIT_Y_OFFSET_ACTIVE = 6;
  static STEP_TITLE_CREDIT_Y_OFFSET_INACTIVE = 10;
  static MAX_DESCRIPTION_LENGTH = 255;
  static MAX_NAME_LENGTH = 30;
  _manager;
  _window = null;
  _badgeEditorCtrl;
  _primaryColorGridCtrl;
  _secondaryColorGridCtrl;
  _settingsCtrl;
  _alertShown = false;
  _warnedControllersRoomId = 0;
  _data = null;
  _step = GuildManagementWindowCtrl.VIEW_IDENTITY;
  constructor(manager) {
    this._manager = manager;
    this._badgeEditorCtrl = new BadgeEditorCtrl(manager);
    this._primaryColorGridCtrl = new ColorGridCtrl(manager, this.onPrimaryColorSelected);
    this._secondaryColorGridCtrl = new ColorGridCtrl(manager, this.onSecondaryColorSelected);
    this._settingsCtrl = new GuildSettingsCtrl();
  }
  dispose() {
    this._manager = null;
    this._window?.dispose();
    this._window = null;
    this._badgeEditorCtrl?.dispose();
    this._badgeEditorCtrl = null;
    this._primaryColorGridCtrl?.dispose();
    this._primaryColorGridCtrl = null;
    this._secondaryColorGridCtrl?.dispose();
    this._secondaryColorGridCtrl = null;
    this._settingsCtrl = null;
    this._data = null;
  }
  get disposed() {
    return this._manager == null;
  }
  get data() {
    return this._data;
  }
  onFlatCreated(flatId, flatName) {
    if (this._window != null && this._window.visible && this._data != null && !this._data.exists) {
      this._data.ownedRooms.splice(0, 0, new RoomEntryData(flatId, flatName, false));
      this.prepareRoomSelection();
      let baseDropMenu = this.getBaseDropMenu();
      if (baseDropMenu != null) {
        baseDropMenu.selection = 0;
      }
    }
  }
  onSubscriptionChange() {
    if (
      this._window != null &&
      this._window.visible &&
      this._data != null &&
      !this._data.exists &&
      this._step === GuildManagementWindowCtrl.VIEW_CONFIRM
    ) {
      this.refresh();
    }
  }
  onGuildCreationInfo(data) {
    this._data = data;
    this._step = GuildManagementWindowCtrl.VIEW_IDENTITY;
    this._warnedControllersRoomId = 0;
    this.refresh();
    this.refreshBadgeImage();
    this.setupInputs();
    this._manager?.localization.registerParameter("group.create.confirm.buyinfo", "amount", `${data.costInCredits}`);
    if (this._window != null) {
      this._window.visible = true;
      this._window.activate();
    }
  }
  onGuildEditInfo(data) {
    this._data = data;
    this._step = GuildManagementWindowCtrl.VIEW_IDENTITY;
    this._warnedControllersRoomId = 0;
    this.refresh();
    this.refreshBadgeImage();
    this.setupInputs();
    let editGuildTabContext = this._window?.findChildByName("edit_guild_tab_context");
    let currentTab = this._window?.findChildByName(`edit_tab_${this._step}`);
    if (editGuildTabContext?.selector != null && currentTab != null) {
      editGuildTabContext.selector.setSelected(currentTab);
    }
    if (this._window != null) {
      this._window.visible = true;
      this._window.activate();
    }
  }
  refresh() {
    this.prepare();
    if (this._window == null || this._data == null || this._manager == null) return;
    let editable = !this._data.exists || this._data.isOwner;
    this._window.findChildByName("edit_tab_1").visible = editable;
    this._window.findChildByName("edit_tab_2").visible = editable;
    this._window.findChildByName("edit_tab_3").visible = editable;
    this._window.findChildByName("edit_tab_5").visible = editable;
    for (let i = 1; i <= GuildManagementWindowCtrl.VIEW_SETTINGS; i++) {
      this.getStepContainer(i).visible = this._step === i;
      let headerBitmap = this._window.findChildByName(`header_pic_bitmap_step_${i}`);
      if (headerBitmap != null) {
        headerBitmap.y = this._data.exists ? 0 : GuildManagementWindowCtrl.CREATE_HEADER_BITMAP_OFFSET;
        headerBitmap.visible = this._step === i;
      }
    }
    this._window.findChildByName("header_caption_txt").caption = this.getStepCaption();
    this._window.findChildByName("header_desc_txt").caption = this.getStepDesc();
    this._window.findChildByName("header_caption_txt").y =
      GuildManagementWindowCtrl.HEADER_CAPTION_Y + this.getHeaderTextOffset();
    this._window.findChildByName("header_desc_txt").y =
      GuildManagementWindowCtrl.HEADER_DESC_Y + this.getHeaderTextOffset();
    this._window.findChildByName("edit_guild_tab_context").visible = this._data.exists;
    this._window.findChildByName("footer_cont").visible = !this._data.exists;
    this._window.findChildByName("reset_badge").visible = false;
    this._window.findChildByName("reset_colors").visible = false;
    if (this._step === GuildManagementWindowCtrl.VIEW_BADGE) {
      if (!this._data.exists) {
        this._manager.trackGoogle("groupPurchase", "step2_badge");
      }
      if (!this._badgeEditorCtrl?.isIntialized) {
        this._badgeEditorCtrl?.createWindow(
          this.getStepContainer(GuildManagementWindowCtrl.VIEW_BADGE),
          this._data.badgeSettings,
        );
        this._badgeEditorCtrl?.resetLayerOptions(this._data.badgeSettings);
      }
      this._window.findChildByName("reset_badge").visible = this._data.exists;
    }
    if (this._step === GuildManagementWindowCtrl.VIEW_COLORS) {
      if (!this._data.exists) {
        this._manager.trackGoogle("groupPurchase", "step3_colors");
      }
      if (!this._primaryColorGridCtrl?.isInitialized && this._manager.guildEditorData != null) {
        this._primaryColorGridCtrl?.createAndAttach(
          this.getStepContainer(GuildManagementWindowCtrl.VIEW_COLORS),
          "guild_primary_color_selector",
          this._manager.guildEditorData.guildPrimaryColors,
        );
        if (this._data.exists) {
          this._primaryColorGridCtrl?.setSelectedColorById(this._data.primaryColorId);
        } else {
          this._primaryColorGridCtrl?.setSelectedColorById(
            this._manager.guildEditorData.findMatchingPrimaryColorId(this._badgeEditorCtrl?.primaryColorIndex ?? 0),
          );
        }
      }
      if (!this._secondaryColorGridCtrl?.isInitialized && this._manager.guildEditorData != null) {
        this._secondaryColorGridCtrl?.createAndAttach(
          this.getStepContainer(GuildManagementWindowCtrl.VIEW_COLORS),
          "guild_secondary_color_selector",
          this._manager.guildEditorData.guildSecondaryColors,
        );
        if (this._data.exists) {
          this._secondaryColorGridCtrl?.setSelectedColorById(this._data.secondaryColorId);
        } else {
          this._secondaryColorGridCtrl?.setSelectedColorById(
            this._manager.guildEditorData.findMatchingSecondaryColorId(this._badgeEditorCtrl?.secondaryColorIndex ?? 0),
          );
        }
      }
      this._window.findChildByName("reset_colors").visible = this._data.exists;
    }
    if (this._step === GuildManagementWindowCtrl.VIEW_SETTINGS && !this._settingsCtrl?.isInitialized) {
      this._settingsCtrl?.refresh(this._data);
    }
    if (this._step === GuildManagementWindowCtrl.VIEW_CONFIRM) {
      if (!this._data.exists) {
        this._manager.trackGoogle("groupPurchase", "step4_confirm");
      }
      this.updateConfirmPreview();
    }
    if (this._step === GuildManagementWindowCtrl.VIEW_IDENTITY) {
      if (this._data.exists) {
        this._manager.windowManager.registerLocalizationParameter(
          "group.membercount",
          "totalMembers",
          `${this._data.membershipCount}`,
        );
        this._window.findChildByName("step_1_members_txt").caption =
          this._manager.localization.getLocalization("group.membercount");
      } else {
        this._manager.trackGoogle("groupPurchase", "step1_identity");
      }
      this._window.findChildByName("base_label").visible = !this._data.exists;
      this._window.findChildByName("base_dropmenu").visible = !this._data.exists;
      this._window.findChildByName("base_warning").visible = !this._data.exists;
      this._window.findChildByName("create_room_link_region").visible = !this._data.exists;
      this._window.findChildByName("step_1_members_region").visible = this.data?.exists ?? false;
    }
    this.refreshCreateHeader();
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  prepare() {
    if (this._window == null) {
      this._window = this._manager?.getXmlWindow("group_management_window");
      if (this._window != null) {
        this._window.findChildByTag("close").procedure = this.onCloseWindow;
        this._window.center();
        this._window.findChildByName("create_room_link_region").procedure = this.onCreateRoomLink;
        this._window.findChildByName("cancel_link_region").procedure = this.onCancelLink;
        this._window.findChildByName("next_step_button").procedure = this.onNextStep;
        this._window.findChildByName("previous_step_link_region").procedure = this.onPreviousStep;
        this._window.findChildByName("buy_button").procedure = this.onBuy;
        this._window.findChildByName("vip_required_region").procedure = this.onGetVip;
        this._window.addEventListener(WindowEvent.WINDOW_EVENT_DEACTIVATED, this.onWindowUnActivated);
        this._window.findChildByName("edit_tab_1").procedure = this.onTab;
        this._window.findChildByName("edit_tab_2").procedure = this.onTab;
        this._window.findChildByName("edit_tab_3").procedure = this.onTab;
        this._window.findChildByName("edit_tab_5").procedure = this.onTab;
        this._window.findChildByName("reset_badge").procedure = this.onBadgeReset;
        this._window.findChildByName("reset_colors").procedure = this.onColorReset;
        this._window.findChildByName("step_1_members_region").procedure = this.onMembersClick;
        this._settingsCtrl?.prepare(this._window);
      }
    }
  }
  setupInputs() {
    if (!(this._window == null || this._data == null)) {
      this._window.findChildByName("name_txt").text = this._data.groupName;
      this._window.findChildByName("desc_txt").text = this._data.groupDesc;
      this.prepareRoomSelection();
      this._badgeEditorCtrl?.resetLayerOptions(this._data.badgeSettings);
      this._primaryColorGridCtrl?.setSelectedColorById(this._data.primaryColorId);
      this._secondaryColorGridCtrl?.setSelectedColorById(this._data.secondaryColorId);
      this._settingsCtrl?.refresh(this._data);
    }
  }
  updateConfirmPreview() {
    if (this._manager?.guildEditorData == null || this._window == null) return;
    if (this._badgeEditorCtrl?.isIntialized) {
      let badgeBitmap = this._badgeEditorCtrl.getBadgeBitmap();
      let badgePreviewImage = this._window.findChildByName("badge_preview_image");
      if (badgePreviewImage != null) {
        badgePreviewImage.bitmap = badgeBitmap;
      }
    }
    if (this._primaryColorGridCtrl?.isInitialized) {
      let selectedColorData = this._primaryColorGridCtrl.getSelectedColorData();
      let previewPrimaryColorTop = this._window.findChildByName("badge_preview_primary_color_top");
      if (selectedColorData != null && previewPrimaryColorTop != null) {
        previewPrimaryColorTop.color = selectedColorData.color;
      }
    }
    if (this._secondaryColorGridCtrl?.isInitialized) {
      let selectedColorData = this._secondaryColorGridCtrl.getSelectedColorData();
      let previewSecondaryColorTop = this._window.findChildByName("badge_preview_secondary_color_top");
      if (selectedColorData != null && previewSecondaryColorTop != null) {
        previewSecondaryColorTop.color = selectedColorData.color;
      }
    }
    let hasVip = this._manager.sessionDataManager?.hasVip ?? false;
    if (hasVip) {
      this._window.findChildByName("buy_button")?.enable();
      this._window.findChildByName("buy_border").color = 16761600;
    } else {
      this._window.findChildByName("buy_border").color = 11184810;
      this._window.findChildByName("buy_button")?.disable();
    }
    this._window.findChildByName("vip_required_border").visible = !hasVip;
    this._window.findChildByName("confirmation_caption").caption = this._window.findChildByName("name_txt")?.text ?? "";
  }
  refreshCreateHeader() {
    if (
      !(this._window == null || this._data == null) &&
      ((this._window.findChildByName("steps_header_cont").visible = !this._data.exists), !this._data.exists)
    ) {
      this._window.findChildByName("next_step_button").visible = this.hasNextStep();
      this._window.findChildByName("previous_step_link_region").visible = this.hasPreviousStep();
      this._window.findChildByName("cancel_link_region").visible = !this.hasPreviousStep();
      this._window.findChildByName("buy_border").visible = !this.hasNextStep();
      for (let i = 1; i <= GuildManagementWindowCtrl.VIEW_CONFIRM; i++) {
        this.getStepHeader(i, false).visible = i !== this._step;
        this.getStepHeader(i, true).visible = i === this._step;
        this._window.findChildByName(`step_title_${i}`).y =
          i === this._step
            ? GuildManagementWindowCtrl.STEP_TITLE_Y_OFFSET_ACTIVE
            : GuildManagementWindowCtrl.STEP_TITLE_Y_OFFSET_INACTIVE;
      }
      this._window.findChildByName("gcreate_icon_credit").y =
        this._step === GuildManagementWindowCtrl.VIEW_CONFIRM
          ? GuildManagementWindowCtrl.STEP_TITLE_CREDIT_Y_OFFSET_ACTIVE
          : GuildManagementWindowCtrl.STEP_TITLE_CREDIT_Y_OFFSET_INACTIVE;
    }
  }
  prepareRoomSelection() {
    if (this._data == null || this._manager == null) return;
    let baseDropMenu = this.getBaseDropMenu();
    if (baseDropMenu == null) return;
    let roomNames = [
      this._manager.localization.getLocalization("group.edit.base.select.room", "group.edit.base.select.room"),
    ];
    let selectedIndex = 0;
    for (let i = 0; i < this._data.ownedRooms.length; i++) {
      let room = this._data.ownedRooms[i];
      roomNames.push(room.roomName);
      if (room.roomId === this._data.baseRoomId) {
        selectedIndex = i + 1;
      }
    }
    baseDropMenu.populate(roomNames);
    if (roomNames.length > 0) {
      baseDropMenu.selection = selectedIndex;
    }
  }
  resolveBaseRoom() {
    let baseDropMenu = this.getBaseDropMenu();
    if (baseDropMenu == null || this._data == null) return null;
    let index = baseDropMenu.selection - 1;
    return index >= 0 && index < this._data.ownedRooms.length ? (this._data.ownedRooms[index] ?? null) : null;
  }
  showAlert(title, message) {
    if (!this._alertShown) {
      this._alertShown = true;
      this._manager?.windowManager.alert(title, message, 0, this.onAlertClose);
    }
  }
  validateView() {
    if (this._window == null || this._data == null) return false;
    switch (this._step) {
      case GuildManagementWindowCtrl.VIEW_IDENTITY: {
        let text = this._window.findChildByName("name_txt")?.text ?? "";
        if (!this._data.exists) {
          let baseRoom = this.resolveBaseRoom();
          if (text.length === 0 || baseRoom == null || baseRoom.roomId === 0) {
            this.showAlert("${group.edit.error.title}", "${group.edit.error.no.name.or.room.selected}");
            return false;
          }
          if (baseRoom.hasControllers && this._warnedControllersRoomId !== baseRoom.roomId) {
            this._warnedControllersRoomId = baseRoom.roomId;
            this.showAlert("${group.edit.error.warning}", "${group.edit.error.controllers}");
            return false;
          }
        }
        return text.length > GuildManagementWindowCtrl.MAX_NAME_LENGTH
          ? (this.showAlert("${group.edit.error.title}", "${group.edit.error.name.length}"), false)
          : (this._window.findChildByName("desc_txt")?.text ?? "").length >=
              GuildManagementWindowCtrl.MAX_DESCRIPTION_LENGTH
            ? (this.showAlert("${group.edit.error.title}", "${group.edit.error.desc.length}"), false)
            : true;
      }
      case GuildManagementWindowCtrl.VIEW_BADGE:
        this._badgeEditorCtrl?.onViewChange();
        return true;
      case GuildManagementWindowCtrl.VIEW_COLORS:
        return this._primaryColorGridCtrl?.getSelectedColorData() == null ||
          this._secondaryColorGridCtrl?.getSelectedColorData() == null
          ? (this.showAlert("${group.edit.error.title}", "${group.edit.error.no.color.selected}"), false)
          : true;
      default:
        return true;
    }
  }
  saveView() {
    if (!(this._window == null || this._data == null || this._manager == null))
      switch (this._step) {
        case GuildManagementWindowCtrl.VIEW_IDENTITY: {
          let text = this._window.findChildByName("name_txt")?.text ?? "";
          let description = this._window.findChildByName("desc_txt")?.text ?? "";
          if (this._data.isOwner) {
            this._manager.send(new UpdateGuildIdentityMessageComposer(this._data.groupId, text, description));
          }
          this._manager.events.dispatchEvent?.(
            new GuildSettingsChangedInManageEvent(
              GuildSettingsChangedInManageEvent.GUILD_VISUAL_SETTINGS_CHANGED,
              this._data.groupId,
            ),
          );
          return;
        }
        case GuildManagementWindowCtrl.VIEW_BADGE: {
          let badgeSettings = this._badgeEditorCtrl?.isIntialized ? this._badgeEditorCtrl.getBadgeSettings() : [];
          if (this._data.isOwner) {
            this._manager.send(new UpdateGuildBadgeMessageComposer(this._data.groupId, badgeSettings));
          }
          this._manager.events.dispatchEvent?.(
            new GuildSettingsChangedInManageEvent(
              GuildSettingsChangedInManageEvent.GUILD_VISUAL_SETTINGS_CHANGED,
              this._data.groupId,
            ),
          );
          return;
        }
        case GuildManagementWindowCtrl.VIEW_COLORS: {
          let primaryColorId = this._primaryColorGridCtrl?.isInitialized
            ? this._primaryColorGridCtrl.getSelectedColorId()
            : this._data.primaryColorId;
          let secondaryColorId = this._secondaryColorGridCtrl?.isInitialized
            ? this._secondaryColorGridCtrl.getSelectedColorId()
            : this._data.secondaryColorId;
          if (this._data.isOwner) {
            this._manager.send(
              new UpdateGuildColorsMessageComposer(this._data.groupId, primaryColorId, secondaryColorId),
            );
          }
          this._manager.events.dispatchEvent?.(
            new GuildSettingsChangedInManageEvent(
              GuildSettingsChangedInManageEvent.GUILD_VISUAL_SETTINGS_CHANGED,
              this._data.groupId,
            ),
          );
          return;
        }
        case GuildManagementWindowCtrl.VIEW_SETTINGS:
          if (this._data.isOwner) {
            this._manager.send(
              new UpdateGuildSettingsMessageComposer(
                this._data.groupId,
                this._settingsCtrl?.guildType ?? GuildSettingsCtrl.TYPE_REGULAR,
                this._settingsCtrl?.rightsLevel ?? GuildSettingsCtrl.RIGHTS_ADMINS,
              ),
            );
          }
          this._settingsCtrl?.resetModified();
          return;
        default:
          return;
      }
  }
  sendCreateGuildMessage() {
    if (this._window == null || this._data == null || this._manager == null) return;
    let baseRoom = this.resolveBaseRoom();
    if (baseRoom == null) return;
    let text = this._window.findChildByName("name_txt")?.text ?? "";
    let description = this._window.findChildByName("desc_txt")?.text ?? "";
    let badgeSettings = this._badgeEditorCtrl?.isIntialized ? this._badgeEditorCtrl.getBadgeSettings() : [];
    let primaryColorId = this._primaryColorGridCtrl?.isInitialized
      ? this._primaryColorGridCtrl.getSelectedColorId()
      : this._data.primaryColorId;
    let secondaryColorId = this._secondaryColorGridCtrl?.isInitialized
      ? this._secondaryColorGridCtrl.getSelectedColorId()
      : this._data.secondaryColorId;
    this._warnedControllersRoomId = 0;
    this._manager.send(
      new CreateGuildMessageComposer(
        text,
        description,
        baseRoom.roomId,
        primaryColorId,
        secondaryColorId,
        badgeSettings,
      ),
    );
  }
  hasPreviousStep() {
    return this._step !== this.limitStep(this._step - 1);
  }
  hasNextStep() {
    return this._step !== this.limitStep(this._step + 1);
  }
  limitStep(step) {
    return Math.max(1, Math.min(step, GuildManagementWindowCtrl.VIEW_CONFIRM));
  }
  getBaseDropMenu() {
    return this._window?.findChildByName("base_dropmenu");
  }
  getStepHeader(step, active) {
    return this._window?.findChildByName(`gcreate_${step}_${active ? "1" : "0"}`) ?? null;
  }
  getStepContainer(step) {
    return this._window?.findChildByName(`step_cont_${step}`);
  }
  getStepCaption() {
    let key = `${this._data?.exists ? "group.edit.tabcaption." : "group.create.stepcaption."}${this._step}`;
    return this._manager?.localization.getLocalization(key, key) ?? key;
  }
  getStepDesc() {
    let key = `${this._data?.exists ? "group.edit.tabdesc." : "group.create.stepdesc."}${this._step}`;
    return this._manager?.localization.getLocalization(key, key) ?? key;
  }
  getHeaderTextOffset() {
    return this._data?.exists ? GuildManagementWindowCtrl.EDIT_HEADER_TEXTS_OFFSET : 0;
  }
  refreshBadgeImage() {
    if (this._window == null || this._data == null) return;
    let step1Badge = this._window.findChildByName("step_1_badge");
    let widget = this._window.findChildByName("group_logo")?.widget;
    if (!(widget == null || step1Badge == null)) {
      if (!this._data.exists) {
        step1Badge.visible = false;
        step1Badge.invalidate();
        return;
      }
      widget.badgeId = this._data.badgeCode;
      widget.groupId = this._data.groupId;
      step1Badge.visible = true;
      step1Badge.invalidate();
    }
  }
  onTab = __name((event, target) => {
    if (!(event.type !== WindowEvent.WINDOW_EVENT_SELECT || target.id === this._step)) {
      if (!this.validateView()) {
        event.preventDefault();
        return;
      }
      this.saveView();
      this._step = target.id;
      this.refresh();
    }
  }, "onTab");
  onColorReset = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK && this._data != null) {
      if (this._primaryColorGridCtrl?.isInitialized) {
        this._primaryColorGridCtrl.setSelectedColorById(this._data.primaryColorId);
      }
      if (this._secondaryColorGridCtrl?.isInitialized) {
        this._secondaryColorGridCtrl.setSelectedColorById(this._data.secondaryColorId);
      }
    }
  }, "onColorReset");
  onBadgeReset = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK && this._badgeEditorCtrl?.isIntialized && this._data != null) {
      this._badgeEditorCtrl.resetLayerOptions(this._data.badgeSettings);
    }
  }, "onBadgeReset");
  onMembersClick = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK && this._data?.exists && this._manager?.guildMembersWindowCtrl != null) {
      this._manager.trackGoogle("groupManagement", "groupMembers");
      this._manager.guildMembersWindowCtrl.onMembersClick(this._data.groupId, GetGuildMembersMessageComposer.LEVEL_ALL);
    }
  }, "onMembersClick");
  onCancelLink = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }, "onCancelLink");
  onCreateRoomLink = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._manager?.navigator?.startRoomCreation();
    }
  }, "onCreateRoomLink");
  onNextStep = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.CLICK || !this.validateView())) {
      this._step = this.limitStep(this._step + 1);
      this.refresh();
    }
  }, "onNextStep");
  onPreviousStep = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.CLICK || !this.validateView())) {
      this._step = this.limitStep(this._step - 1);
      this.refresh();
    }
  }, "onPreviousStep");
  onBuy = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      if (this._data != null && !this._data.exists) {
        this._manager?.trackGoogle("groupPurchase", "buyGroup");
      }
      this.sendCreateGuildMessage();
    }
  }, "onBuy");
  onGetVip = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      if (this._data != null && !this._data.exists) {
        this._manager?.trackGoogle("groupPurchase", "buyVip");
      }
      this._manager?.openVipPurchase("GuildManagementWindowCtrl");
    }
  }, "onGetVip");
  onAlertClose = __name((alert, event) => {
    alert.dispose();
    this._alertShown = false;
  }, "onAlertClose");
  onCloseWindow = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      if (this._data?.exists) {
        if (!this.validateView()) return;
        this.saveView();
      }
      this.close();
    }
  }, "onCloseWindow");
  onPrimaryColorSelected = __name((event) => {
    if (this._window == null || this._manager?.guildEditorData == null) return;
    let colorPrimaryColorTop = this._window.findChildByName("guild_color_primary_color_top");
    if (
      colorPrimaryColorTop != null &&
      event.selectedColorIndex >= 0 &&
      event.selectedColorIndex < this._manager.guildEditorData.guildPrimaryColors.length
    ) {
      let color = this._manager.guildEditorData.guildPrimaryColors[event.selectedColorIndex];
      colorPrimaryColorTop.color = color.color;
    }
  }, "onPrimaryColorSelected");
  onSecondaryColorSelected = __name((event) => {
    if (this._window == null || this._manager?.guildEditorData == null) return;
    let colorSecondaryColorTop = this._window.findChildByName("guild_color_secondary_color_top");
    if (
      colorSecondaryColorTop != null &&
      event.selectedColorIndex >= 0 &&
      event.selectedColorIndex < this._manager.guildEditorData.guildSecondaryColors.length
    ) {
      let color = this._manager.guildEditorData.guildSecondaryColors[event.selectedColorIndex];
      colorSecondaryColorTop.color = color.color;
    }
  }, "onSecondaryColorSelected");
  onWindowUnActivated = __name((event) => {
    if (this._data != null && this._data.exists && this._window?.visible) {
      this.saveView();
    }
  }, "onWindowUnActivated");
};
