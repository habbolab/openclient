var avatarTileColors = {
  avatar: { fill: 4291285194, border: 4288983981, hover: 4292206809 },
  selected: { fill: 4290566354, border: 4283201911, hover: 4291552734 },
  create: { fill: 4292207838, border: 4287738537, hover: 4292931304 },
  empty: { fill: 4292599508, border: 4291678920, hover: 4292599508 },
};
var AvatarSwitcher = class AvatarSwitcher {
  constructor(toolbar) {
    this._toolbar = toolbar;
    this._communication = toolbar.communicationManager;
    this._messages = [
      new AvatarRosterMessageEvent(this.onAvatarRoster),
      new CheckUserNameResultMessageEvent(this.onNameChecked),
      new AvatarCreatedMessageEvent(this.onAvatarCreated),
      new AvatarSwitchResultMessageEvent(this.onAvatarSwitchResult),
      new HotLooksMessageEvent(this.onHotLooks),
    ];
    for (let messageEvent of this._messages) this._communication.addHabboConnectionMessageEvent(messageEvent);
  }
  static {
    __name(this, "AvatarSwitcher");
  }
  static MAX_VISIBLE_ROWS = 2;
  static AVATAR_REQUEST_TIMEOUT_MS = 15e3;
  _communication;
  _messages;
  _window = null;
  _avatarGrid = null;
  _lookGrid = null;
  _nameField = null;
  _starterLooks = null;
  _selectedLook = null;
  _selectedLookTile = null;
  _isCreating = false;
  _createdAvatarId = null;
  _resumeInput = null;
  _creationFlow = null;
  _submittedOutfit = null;
  _pendingCreations = new Map();
  _isFullscreenCreation = false;
  _lastGroupListRequestId = 0;
  _purchasePending = null;
  _rosterStatus = "";
  open() {
    if (this._window != null) {
      this._window.activate();
      return;
    }
    let avatarWindow = this.build("avatar_switcher_xml");
    if (avatarWindow != null) {
      this._window = avatarWindow;
      this._isFullscreenCreation = this._toolbar.getBoolean("classic.avatar.creation.fullscreen.enabled");
      this._avatarGrid = avatarWindow.findChildByName("avatar_grid");
      this._lookGrid = avatarWindow.findChildByName("look_grid");
      this._nameField = avatarWindow.findChildByName("avatar_name");
      this._nameField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, () => {
        if (this.finish("checkName")) {
          this.setStatus("");
        }
        this.showNameError();
      });
      this.styleScrollbar(avatarWindow.findChildByName("avatar_scrollbar"));
      this.styleScrollbar(avatarWindow.findChildByName("look_scrollbar"));
      avatarWindow.procedure = this.onWindowEvent;
      this.setCaption("look_label", this.text("login.create_avatar.choose_looks.title", "Choose a starter look."));
      this.setCaption("name_label", this.text("login.create_avatar.choose_name.title", "Name your Habbo."));
      this.setCaption("privacy_label", this.text("login.create_avatar.public_profile", "Make my profile public"));
      this.setCaption("cancel_creation", this.text("generic.cancel", "Cancel"));
      this.setCaption("confirm_creation", this.text("login.select_avatar.create_avatar", "Create avatar"));
      this.showCreation(false);
      this.requestAvatarRoster();
      avatarWindow.center();
      avatarWindow.activate();
    }
  }
  dispose() {
    this.close();
    this._pendingCreations.clear();
    for (let messageEvent of this._messages) this._communication.removeHabboConnectionMessageEvent(messageEvent);
  }
  close() {
    this.clearPending();
    this.disposeCreationFlow();
    this._window?.dispose();
    this._window = null;
    this._avatarGrid = null;
    this._lookGrid = null;
    this._nameField = null;
    this._selectedLook = null;
    this._selectedLookTile = null;
    this._createdAvatarId = null;
  }
  build(assetName) {
    let assetByName = this._toolbar.assets.getAssetByName(assetName);
    return assetByName instanceof XmlAsset && assetByName.content instanceof xmlFactory
      ? this._toolbar.windowManager.buildFromXML(assetByName.content)
      : null;
  }
  text(key, fallback) {
    return this._toolbar.localization?.getLocalization(key, fallback) ?? fallback;
  }
  setCaption(childName, caption) {
    let childByName = this._window?.findChildByName(childName);
    if (childByName != null) {
      childByName.caption = caption;
    }
  }
  styleScrollbar(scrollbar) {
    if (scrollbar == null) return;
    let sliderTrack = scrollbar.findChildByName("slider_track");
    let sliderBar = sliderTrack?.findChildByName("slider_bar");
    if (sliderTrack != null) {
      sliderTrack.color = 4292667361;
    }
    if (sliderBar != null) {
      sliderBar.color = 4290248696;
    }
    let updateScrollbarVisibility = __name(() => {
      scrollbar.visible = !scrollbar.testStateFlag(WindowState.WINDOW_STATE_DISABLED);
    }, "updateScrollbarVisibility");
    scrollbar.addEventListener(WindowEvent.WINDOW_EVENT_ENABLED, updateScrollbarVisibility);
    scrollbar.addEventListener(WindowEvent.WINDOW_EVENT_DISABLED, updateScrollbarVisibility);
    updateScrollbarVisibility();
  }
  setStatus(message, isError = false) {
    if (this._creationFlow != null) {
      this.updateCreationFlowStatus(message, this.getNameError(this.creationName), isError);
      return;
    }
    let status = this._window?.findChildByName("status");
    if (status != null) {
      status.textColor = isError ? 11225158 : 0;
      status.caption = message;
      status.visible = message !== "";
      this.resizeWindowToContent();
    }
  }
  resizeWindowToContent() {
    let window = this._window;
    let content = window?.content;
    let childByName = window?.findChildByName(this._isCreating ? "avatar_creation" : "avatar_selection");
    let status = window?.findChildByName("status");
    if (window == null || content == null || childByName == null || status == null) return;
    status.y = childByName.bottom + 6;
    let contentBottom = status.visible ? status.bottom : childByName.bottom;
    window.height += contentBottom + 10 - content.height;
  }
  get errorMessage() {
    return this.text("generic.error", "Something went wrong.");
  }
  showCreation(isCreating) {
    if (!isCreating) {
      this.disposeCreationFlow();
    }
    this._isCreating = isCreating;
    let window = this._window;
    if (window != null) {
      let avatarCreation = window.findChildByName("avatar_creation");
      let avatarSelection = window.findChildByName("avatar_selection");
      if (avatarCreation != null) {
        avatarCreation.visible = isCreating;
      }
      if (avatarSelection != null) {
        avatarSelection.visible = !isCreating;
      }
      window.caption = isCreating
        ? this.text("login.create_avatar.title", "Create your Habbo avatar")
        : this.text("login.select_avatar.title", "Select avatar");
    }
    this.resizeWindowToContent();
  }
  applyTileColors(tile, tileKind, isHovered = false) {
    let tileBackground = tile?.findChildByName("tile_background");
    let tileOutline = tile?.findChildByName("tile_outline");
    if (tileBackground == null || tileOutline == null) return;
    let colors = avatarTileColors[tileKind];
    tileBackground.color = isHovered ? colors.hover : colors.fill;
    tileOutline.color = colors.border;
    let inset = tileKind === "selected" ? 2 : 1;
    if (tileBackground.x !== inset) {
      tileBackground.rectangle = new FlashRectangle(
        inset,
        inset,
        tileOutline.width - 2 * inset,
        tileOutline.height - 2 * inset,
      );
    }
  }
  addTile(grid, figureString, label, tileKind, onClick, fitsWithoutScrolling = false) {
    let tile = this.build("avatar_switcher_tile_xml");
    if (tile == null) return;
    let tileOutline = tile.findChildByName("tile_outline");
    let avatarLabel = tile.findChildByName("avatar_label");
    if (tileOutline != null && grid === this._lookGrid) {
      tile.height = tileOutline.height;
    }
    if (tileOutline != null && fitsWithoutScrolling) {
      let columnCount = Math.max(1, Math.floor((grid.width + grid.spacing) / (tile.width + grid.spacing)));
      let lastRowStart = Math.floor(grid.numGridItems / columnCount) * columnCount;
      if (!grid.getGridItemAt(lastRowStart)?.findChildByName("avatar_label")?.visible) {
        tile.height = tileOutline.height;
      }
    }
    if (avatarLabel != null && label !== "") {
      let textFormat = avatarLabel.defaultTextFormat.clone();
      textFormat.align = TextFormatAlign.CENTER;
      avatarLabel.defaultTextFormat = textFormat;
      avatarLabel.bold = tileKind === "selected";
      avatarLabel.caption = label;
      avatarLabel.visible = true;
    }
    let plus = tile.findChildByName("plus");
    if (plus != null) {
      plus.visible = tileKind === "create";
    }
    let figure = tile.findChildByName("figure");
    let widget = figure?.widget;
    if (figureString !== "" && figure != null && widget != null) {
      widget.figure = figureString;
      figure.visible = true;
    }
    this.applyTileColors(tile, tileKind);
    if (onClick != null) {
      let setTileHover = __name((isHovered) => {
        this.applyTileColors(tile, this._selectedLookTile === tile ? "selected" : tileKind, isHovered);
      }, "setTileHover");
      tile.setMouseCursorForState(WindowState.WINDOW_STATE_HOVERING, MouseCursorType.ARROW_LINK);
      tile.addEventListener(WindowMouseEvent.OVER, () => setTileHover(true));
      tile.addEventListener(WindowMouseEvent.OUT, () => setTileHover(false));
      tile.addEventListener(WindowMouseEvent.CLICK, (clickEvent) => {
        if (
          clickEvent instanceof WindowEvent &&
          clickEvent.type === WindowMouseEvent.CLICK &&
          this._purchasePending == null
        ) {
          onClick(tile);
        }
      });
    } else tile.disable();
    grid.addGridItem(tile);
  }
  showAvatars(avatars, freeSlotCount, lockedSlotCount) {
    let avatarGrid = this._avatarGrid;
    if (avatarGrid == null) return;
    avatarGrid.destroyGridItems();
    for (let avatar of avatars) {
      let isCurrentAvatar = avatar.name === this._toolbar.sessionDataManager?.userName;
      this.addTile(avatarGrid, avatar.figure, avatar.name, isCurrentAvatar ? "selected" : "avatar", () =>
        isCurrentAvatar ? this.close() : this.switchToAvatar(avatar.id),
      );
    }
    if (freeSlotCount > 0) {
      this.addTile(avatarGrid, "", this.text("login.select_avatar.create_avatar", "Create avatar"), "create", () =>
        this.startCreation(),
      );
    }
    let firstTile = avatarGrid.getGridItemAt(0);
    let columnCount =
      firstTile == null
        ? 0
        : Math.floor((avatarGrid.width + avatarGrid.spacing) / (firstTile.width + avatarGrid.spacing));
    let fitsWithoutScrolling =
      avatars.length + lockedSlotCount + freeSlotCount <= columnCount * AvatarSwitcher.MAX_VISIBLE_ROWS;
    let emptyTileCount = lockedSlotCount + Math.max(0, freeSlotCount - 1);
    for (let i = 0; i < emptyTileCount; i++) this.addTile(avatarGrid, "", "", "empty", void 0, fitsWithoutScrolling);
    let lastVisibleRow = Math.min(avatarGrid.numRows, AvatarSwitcher.MAX_VISIBLE_ROWS) - 1;
    let lastRowTile = avatarGrid.getGridItemAt(lastVisibleRow * avatarGrid.numColumns);
    if (lastRowTile != null) {
      let lastRowHeight = lastRowTile.findChildByName("avatar_label")?.visible
        ? lastRowTile.height
        : lastRowTile.findChildByName("tile_outline")?.height;
      avatarGrid.height = lastRowTile.y + (lastRowHeight ?? lastRowTile.height);
      let avatarScrollbar = this._window?.findChildByName("avatar_scrollbar");
      let avatarSelection = this._window?.findChildByName("avatar_selection");
      if (avatarScrollbar != null) {
        avatarScrollbar.height = avatarGrid.height;
      }
      if (avatarSelection != null) {
        avatarSelection.height = avatarGrid.bottom;
      }
      this.resizeWindowToContent();
    }
  }
  requestAvatarRoster(rosterStatus = "") {
    this._rosterStatus = rosterStatus;
    this.request("list", () => new GetAvatarRosterMessageComposer());
  }
  startCreation() {
    if (this._isFullscreenCreation) {
      let displayObjectContainer_ = this._toolbar.context.displayObjectContainer_;
      let avatarRenderManager_ = this._toolbar.avatarRenderManager_;
      if (displayObjectContainer_ == null || !avatarRenderManager_?.isReady) {
        this.setStatus(this.errorMessage);
        return;
      }
      let onBoardingHcFlow = new OnBoardingHcFlow(
        avatarRenderManager_,
        this._toolbar.localization,
        this._communication,
      );
      this._creationFlow = onBoardingHcFlow;
      this._resumeInput = this._toolbar.windowManager.suspendInputProcessing();
      try {
        displayObjectContainer_.addChild(onBoardingHcFlow);
        onBoardingHcFlow.init([], {
          nameChanged: __name(() => this.showNameError(), "nameChanged"),
          cancel: __name(() => this.cancelCreation(), "cancel"),
          submit: __name((figure, gender, isProfilePublic) => {
            if (this._purchasePending == null) {
              this._submittedOutfit = { figure, gender, isProfilePublic };
              this.submitCreation();
            }
          }, "submit"),
        });
      } catch (error) {
        throw (this.disposeCreationFlow(), error);
      }
      if (this._window != null) {
        this._window.visible = false;
      }
    }
    this.showCreation(true);
    this._lookGrid?.destroyGridItems();
    this._selectedLook = null;
    this._selectedLookTile = null;
    if (this._nameField != null) {
      this._nameField.editable = true;
      this._nameField.text = "";
    }
    this.showNameError();
    this._window?.findChildByName("profile_visible")?.unselect();
    if (this._starterLooks != null) {
      this.showLooks(this._starterLooks);
    } else {
      this.request("looks", () => new GetHotLooksMessageComposer(20));
    }
  }
  disposeCreationFlow() {
    try {
      this._creationFlow?.dispose();
    } finally {
      this._creationFlow = null;
      this._resumeInput?.();
      this._resumeInput = null;
    }
    this._submittedOutfit = null;
    if (this._window != null) {
      this._window.visible = true;
    }
  }
  cancelCreation() {
    if (!(this._purchasePending?.operation === "create" || this._purchasePending?.operation === "switch")) {
      this.clearPending();
      this.showCreation(false);
      this.setStatus("");
    }
  }
  get creationName() {
    return this._creationFlow?.creationName ?? this._nameField?.text ?? "";
  }
  updateCreationFlowStatus(message, nameError = this.getNameError(this.creationName), isError = false) {
    let operation = this._purchasePending?.operation;
    let isBusy = operation === "checkName" || operation === "create" || operation === "switch";
    let canSave = this._purchasePending == null && !!this.creationName && !nameError && this._selectedLook != null;
    this._creationFlow?.updateCreationState(nameError || message, !!nameError || isError, canSave, isBusy);
  }
  getNameError(name) {
    if (name === "") return "";
    let minLength = this._toolbar.getInteger("register.name.min_length", 3);
    let maxLength = this._toolbar.getInteger("register.name.max_length", 15);
    if (name.length < minLength || name.length > maxLength) {
      let lengthMessage =
        name.length < minLength
          ? this.text("login.create_avatar.choose_name.name_too_short", "That name is too short.")
          : this.text("login.create_avatar.choose_name.name_too_long", "That name is too long.");
      let fallbackCountText = `${minLength}\u2013${maxLength} characters.`;
      let countMessage =
        this._toolbar.localization?.getLocalizationWithParams(
          "login.create_avatar.choose_name.character_count",
          fallbackCountText,
          "minLength",
          String(minLength),
          "maxLength",
          String(maxLength),
        ) ?? fallbackCountText;
      return lengthMessage + " " + countMessage;
    }
    let allowedCharacters = this._toolbar.propertyExists("register.allowed.characters")
      ? this._toolbar.getProperty("register.allowed.characters")
      : "_-=?!@:.,";
    let maxCharacterCode =
      !this._toolbar.propertyExists("register.check_illegal_character") ||
      this._toolbar.getBoolean("register.check_illegal_character")
        ? 127
        : 377;
    for (let character of name)
      if (
        !allowedCharacters.includes(character) &&
        (character.charCodeAt(0) > maxCharacterCode || !/[\p{L}\p{Nd}]/u.test(character))
      ) {
        let fallbackText = `Use letters, numbers or these characters: ${allowedCharacters}`;
        return (
          this._toolbar.localization?.getLocalizationWithParams(
            "login.create_avatar.choose_name.description",
            fallbackText,
            "allowedCharacters",
            allowedCharacters,
          ) ?? fallbackText
        );
      }
    return "";
  }
  showNameError(errorText = this.getNameError(this.creationName)) {
    if (this._creationFlow != null) {
      this.updateCreationFlowStatus("", errorText);
      return;
    }
    let avatarCreation = this._window?.findChildByName("avatar_creation");
    let nameBox = avatarCreation?.findChildByName("name_box");
    let nameError = avatarCreation?.findChildByName("name_error");
    let creationFooter = avatarCreation?.findChildByName("creation_footer");
    if (!avatarCreation || !nameBox || !nameError || !creationFooter) return;
    let hasError = errorText !== "";
    if (hasError !== nameError.visible) {
      nameBox.properties = [new PropertyStruct("stroke_color", hasError ? 4289415238 : 4288524199, PropertyStruct.HEX)];
    }
    nameError.visible = hasError;
    nameError.caption = errorText;
    if (hasError) {
      nameError.height = Math.ceil(nameError.textHeight) + 4;
    }
    creationFooter.y = hasError ? nameError.bottom : nameBox.bottom;
    let creationDetails = avatarCreation.findChildByName("creation_details");
    creationDetails.height = creationFooter.bottom;
    avatarCreation.height = creationDetails.bottom;
    let confirmCreation = creationFooter.findChildByName("confirm_creation");
    if (this._nameField?.text && !hasError) {
      confirmCreation?.enable();
    } else {
      confirmCreation?.disable();
    }
    this.resizeWindowToContent();
  }
  submitCreation() {
    let creationName = this.creationName;
    if (!(creationName === "" || this.getNameError(creationName) !== "")) {
      if (this._selectedLook == null) {
        this.setStatus(this.text("login.create_avatar.choose_looks.title", "Choose a starter look."));
        return;
      }
      this.request("checkName", () => new CheckUserNameMessageComposer(creationName));
    }
  }
  onNameChecked = __name((event) => {
    if (!(event instanceof CheckUserNameResultMessageEvent) || this._purchasePending?.operation !== "checkName") return;
    let { name: checkedName, resultCode } = event.getParser();
    if (this.creationName !== checkedName) return;
    this.finish("checkName");
    if (resultCode !== CheckUserNameResultMessageEvent.NAME_OK) {
      this.setStatus("");
      let errorText = this.text("login.create_avatar.choose_name.invalid_name", "That name cannot be used.");
      if (resultCode === CheckUserNameResultMessageEvent.ERROR_NAME_TOO_LONG) {
        errorText = this.text("login.create_avatar.choose_name.name_too_long", "That name is too long.");
      } else {
        if (
          resultCode === CheckUserNameResultMessageEvent.ERROR_NAME_TOO_SHORT ||
          resultCode === CheckUserNameResultMessageEvent.ERROR_NAME_REQUIRED
        ) {
          errorText = this.text("login.create_avatar.choose_name.name_too_short", "That name is too short.");
        }
      }
      this.showNameError(errorText);
      return;
    }
    let submittedOutfit = this._submittedOutfit;
    let starterLook = submittedOutfit
      ? (this._starterLooks?.find((look) => look.gender.toUpperCase() === submittedOutfit.gender) ?? this._selectedLook)
      : this._selectedLook;
    if (starterLook == null) return;
    let profileVisible = this._window?.findChildByName("profile_visible");
    if (this._nameField != null) {
      this._nameField.editable = false;
    }
    this.request("create", (requestId) => {
      this._pendingCreations.set(requestId, { name: checkedName, outfit: submittedOutfit });
      return new CreateAvatarMessageComposer(
        checkedName,
        starterLook.gender.toUpperCase(),
        starterLook.figureString,
        "",
        submittedOutfit?.isProfilePublic ?? profileVisible?.isSelected ?? false,
        requestId,
      );
    });
  }, "onNameChecked");
  switchToAvatar(avatarId) {
    this.request("switch", (requestId) => new SwitchAvatarMessageComposer(requestId, avatarId));
  }
  request(operation, createComposer) {
    if (this._window == null || this._purchasePending != null) return;
    let requestId = ++this._lastGroupListRequestId;
    let timeout = setTimeout(() => this.failRequest(operation), AvatarSwitcher.AVATAR_REQUEST_TIMEOUT_MS);
    this._purchasePending = { operation, id: requestId, timeout };
    this.setStatus(
      operation === "checkName"
        ? this.text("help.tutorial.name.wait_while_checking", "Checking name\u2026")
        : this.text("generic.loading", "Loading\u2026"),
    );
    let composer = createComposer(requestId);
    let isSent = this._communication.connection?.send(composer);
    composer.dispose();
    if (isSent !== true) {
      if (operation === "create") {
        this._pendingCreations.delete(requestId);
      }
      this.failRequest(operation);
    }
  }
  clearPending() {
    if (this._purchasePending != null) {
      clearTimeout(this._purchasePending.timeout);
    }
    this._purchasePending = null;
  }
  finish(operation, requestId) {
    return this._purchasePending?.operation !== operation ||
      (requestId != null && requestId !== this._purchasePending.id)
      ? false
      : (this.clearPending(), true);
  }
  failRequest(operation) {
    this.clearPending();
    if (operation === "create" || (operation === "switch" && this._createdAvatarId != null)) {
      this._createdAvatarId = null;
      this.showCreation(false);
      this.requestAvatarRoster(this.errorMessage);
    } else {
      this.setStatus(this.errorMessage);
    }
  }
  onAvatarRoster = __name((event) => {
    if (!(event instanceof AvatarRosterMessageEvent) || !this.finish("list")) return;
    let parser = event.getParser();
    if (parser.avatars.length > 0) {
      this.showAvatars(parser.avatars, parser.freeSlotCount, parser.lockedSlotCount);
      this.setStatus(this._rosterStatus);
    } else {
      this.setStatus(this.errorMessage);
    }
  }, "onAvatarRoster");
  onHotLooks = __name((event) => {
    if (!(event instanceof HotLooksMessageEvent)) return;
    let looks = event.getParser().hotLooks.filter((look) => {
      let gender = look.gender.toUpperCase();
      return (gender === "M" || gender === "F") && look.figureString !== "";
    });
    if (looks.length > 0) {
      this._starterLooks = looks;
    }
    if (this.finish("looks")) {
      this.showLooks(looks);
    }
  }, "onHotLooks");
  showLooks(looks) {
    if (
      this._lookGrid != null &&
      (this._creationFlow != null && (this._selectedLook = looks[0] ?? null),
      this.setStatus(looks.length > 0 ? "" : this.errorMessage),
      this._creationFlow == null)
    )
      for (let look of looks)
        this.addTile(this._lookGrid, look.figureString, "", "avatar", (selectedLookTile) => {
          this.applyTileColors(this._selectedLookTile, "avatar");
          this._selectedLookTile = selectedLookTile;
          this._selectedLook = look;
          this.applyTileColors(selectedLookTile, "selected");
        });
  }
  onAvatarCreated = __name((event) => {
    if (!(event instanceof AvatarCreatedMessageEvent) || event.avatar == null) return;
    let { avatar, requestId } = event;
    if (requestId == null) return;
    let pendingCreation = this._pendingCreations.get(requestId);
    let isAvatarCreated = /^[1-9]\d*$/.test(avatar.id);
    if (!(!pendingCreation || (isAvatarCreated && pendingCreation.name !== avatar.name))) {
      this._pendingCreations.delete(requestId);
      if (isAvatarCreated && pendingCreation.outfit) {
        rememberPendingOutfit(avatar.id, pendingCreation.outfit);
      }
      if (this.finish("create", requestId)) {
        if (this._nameField != null) {
          this._nameField.editable = true;
        }
        if (isAvatarCreated) {
          this._createdAvatarId = avatar.id;
          this.switchToAvatar(avatar.id);
        } else {
          if (avatar.id === AvatarCreationErrorEnum.IdentityNotVerified) {
            this.setStatus(
              this.text("AVATAR_CREATE_EMAIL_UNVERIFIED", "Verify your email address before creating another avatar."),
              true,
            );
          } else {
            if (avatar.id === AvatarCreationErrorEnum.InvalidName) {
              this.setStatus("");
              this.showNameError(
                this.text("login.create_avatar.choose_name.invalid_name", "That name cannot be used."),
              );
            } else {
              if (
                avatar.id === AvatarCreationErrorEnum.TooManyAvatars ||
                avatar.id === AvatarCreationErrorEnum.OutOfSlots
              ) {
                this.showCreation(false);
                this.requestAvatarRoster(
                  this.text("login.create_avatar.out_of_protos", "You have no free avatar slots."),
                );
              } else {
                if (avatar.id === AvatarCreationErrorEnum.InvalidFigure) {
                  this._starterLooks = null;
                  this._selectedLook = null;
                  this._selectedLookTile = null;
                  this._lookGrid?.destroyGridItems();
                  this.request("looks", () => new GetHotLooksMessageComposer(20));
                } else {
                  this.setStatus(this.errorMessage);
                }
              }
            }
          }
        }
      }
    }
  }, "onAvatarCreated");
  onAvatarSwitchResult = __name((event) => {
    let result = event instanceof AvatarSwitchResultMessageEvent ? event.result : null;
    if (result == null || !this.finish("switch", result.requestId)) return;
    let events = this._toolbar.context.events;
    if (
      result.status === "OK" &&
      result.value !== "" &&
      events?.dispatchEvent != null &&
      events.hasEventListener?.(AvatarSessionSwitchEvent.AVATAR_SESSION_SWITCH)
    ) {
      this.close();
      events.dispatchEvent(new AvatarSessionSwitchEvent(result.value));
    } else {
      this.failRequest("switch");
    }
  }, "onAvatarSwitchResult");
  onWindowEvent = __name((event, target) => {
    if (
      !(
        !(event instanceof WindowEvent) ||
        event.type !== WindowMouseEvent.CLICK ||
        typeof target != "object" ||
        target == null ||
        !("name" in target)
      ) &&
      !(this._purchasePending?.operation === "create" || this._purchasePending?.operation === "switch")
    )
      switch (target.name) {
        case "header_button_close":
          this.close();
          break;
        case "cancel_creation":
          this.cancelCreation();
          break;
        case "confirm_creation":
          if (this._isCreating && this._purchasePending == null) {
            this.submitCreation();
          }
          break;
      }
  }, "onWindowEvent");
};
