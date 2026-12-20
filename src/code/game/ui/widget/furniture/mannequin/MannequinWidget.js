var MannequinWidget = class MannequinWidget extends RoomWidgetBase {
  static {
    __name(this, "MannequinWidget");
  }
  static CONTENT_CONTROLLER_MAIN = 0;
  static CONTENT_CONTROLLER_UPDATE = 1;
  static CONTENT_PEER_MAIN = 2;
  static CONTENT_NO_CLUB = 3;
  static CONTENT_WRONG_GENDER = 4;
  static ELEM_CLOSE_BUTTON = "header_button_close";
  static ELEM_SAVE_BUTTON = "save_button";
  static ELEM_WEAR_BUTTON = "wear_button";
  static ELEM_CONFIGURE_BUTTON = "configure_button";
  static ELEM_GET_CLUB_BUTTON = "get_club_button";
  static ELEM_CANCEL = "cancel_text";
  static ELEM_BACK_REGION = "back_region";
  static ELEM_OK_BUTTON = "ok_button";
  static ELEM_OUTFIT_NAME_SET = "outfit_name_set";
  static ELEM_OUTFIT_NAME_SHOW = "outfit_name_show";
  static NAME_STATE_HINT = 0;
  static NAME_STATE_WRITING = 1;
  static NAME_STATE_SAVED = 2;
  static NAME_TEXT_COLOR_SAVED = 0;
  static NAME_TEXT_COLOR_WRITING = 8956552;
  static NAME_TEXT_COLOR_HINT = 7829367;
  static MANNEQUIN_CLOTHING_PART_TYPES = [
    AvatarFigurePartType.CHEST_ACCESSORY,
    AvatarFigurePartType.COAT_CHEST,
    AvatarFigurePartType.CHEST,
    AvatarFigurePartType.LEGS,
    AvatarFigurePartType.SHOES,
    AvatarFigurePartType.WAIST_ACCESSORY,
  ];
  static MANNEQUIN_FIGURE = ["hd", 99999, [99998]];
  static ICON_STYLE_CLUB = 13;
  static ICON_STYLE_VIP = 14;
  _window = null;
  _furniId = 0;
  _mannequinFigure = "";
  _mannequinGender = "";
  _mannequinClubLevel = 0;
  _savedOutfitName = "";
  _nameState = -1;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null, localizationManager = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this.handler.widget = this;
  }
  get handler() {
    return this._handler;
  }
  dispose() {
    if (!this.disposed) {
      this._window?.dispose();
      this._window = null;
      super.dispose();
    }
  }
  open(furniId, mannequinFigure, mannequinGender, savedOutfitName) {
    this._furniId = furniId;
    this._mannequinFigure = mannequinFigure;
    this._mannequinGender = mannequinGender;
    this._savedOutfitName = savedOutfitName;
    let roomSession = this.handler.container?.roomSession;
    let sessionDataManager = this.handler.container?.sessionDataManager;
    let avatarRenderManager_ = this.handler.container?.avatarRenderManager_;
    let figureContainer = avatarRenderManager_?.createFigureContainer(mannequinFigure);
    let isRoomOwner =
      (roomSession?.isRoomOwner ?? false) ||
      (roomSession?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
      (sessionDataManager?.isAnyRoomController ?? false);
    this._mannequinClubLevel =
      avatarRenderManager_?.resolveClubLevel(
        figureContainer,
        mannequinGender,
        MannequinWidget.MANNEQUIN_CLOTHING_PART_TYPES,
      ) ?? 0;
    let contentType = this.resolveFirstWindowContent(
      isRoomOwner,
      sessionDataManager?.gender ?? "",
      sessionDataManager?.clubLevel ?? 0,
      mannequinGender,
      this._mannequinClubLevel,
    );
    this.setWindowContent(contentType);
    let nameState = this._savedOutfitName !== "" ? MannequinWidget.NAME_STATE_SAVED : MannequinWidget.NAME_STATE_HINT;
    this.setOutfitNameState(nameState);
    if (this._window != null) {
      this._window.visible = true;
    }
  }
  resolveFirstWindowContent(isRoomOwner, userGender, userClubLevel, mannequinGender, mannequinClubLevel) {
    return isRoomOwner
      ? MannequinWidget.CONTENT_CONTROLLER_MAIN
      : userGender.toLowerCase() !== mannequinGender.toLowerCase()
        ? MannequinWidget.CONTENT_WRONG_GENDER
        : userClubLevel < mannequinClubLevel
          ? MannequinWidget.CONTENT_NO_CLUB
          : MannequinWidget.CONTENT_PEER_MAIN;
  }
  setWindowContent(contentType) {
    let sessionDataManager = this.handler.container?.sessionDataManager;
    let avatarRenderManager_ = this.handler.container?.avatarRenderManager_;
    let figure = sessionDataManager?.figure ?? "";
    let nameState = this._savedOutfitName !== "" ? MannequinWidget.NAME_STATE_SAVED : MannequinWidget.NAME_STATE_HINT;
    if (this._window == null) {
      this._window = this.windowManager?.buildFromXML(
        this.assets?.getAssetByName("mannequin_widget_frame_xml")?.content,
      );
      this.addClickListener(MannequinWidget.ELEM_CLOSE_BUTTON);
      this._window?.center();
    }
    let content = this._window?.content;
    if (content == null) return;
    if (content.numChildren > 0) {
      content.removeChildAt(0);
    }
    let window = this.createWindow(contentType);
    content.addChild(window);
    let previewImage = null;
    let figureContainer = null;
    switch (contentType) {
      case MannequinWidget.CONTENT_CONTROLLER_MAIN:
        this.addClickListener(MannequinWidget.ELEM_CONFIGURE_BUTTON);
        this.addClickListener(MannequinWidget.ELEM_WEAR_BUTTON);
        this.addTextFieldListener(MannequinWidget.ELEM_OUTFIT_NAME_SET);
        this.addClickListener(MannequinWidget.ELEM_OUTFIT_NAME_SET);
        figureContainer = avatarRenderManager_?.createFigureContainer(this._mannequinFigure) ?? null;
        this.transformAsMannequinFigure(figureContainer);
        previewImage = this.createAvatarImage(figureContainer?.getFigureString() ?? "");
        this.updateClubLevelView(this._mannequinClubLevel);
        this.setOutfitNameState(nameState);
        this.updateDecorations();
        break;
      case MannequinWidget.CONTENT_CONTROLLER_UPDATE:
        this.addClickListener(MannequinWidget.ELEM_SAVE_BUTTON);
        this.addClickListener(MannequinWidget.ELEM_BACK_REGION);
        figureContainer = avatarRenderManager_?.createFigureContainer(figure) ?? null;
        this.transformAsMannequinFigure(figureContainer);
        previewImage = this.createAvatarImage(figureContainer?.getFigureString() ?? "");
        this.updateClubLevelView(
          avatarRenderManager_?.resolveClubLevel(
            figureContainer,
            sessionDataManager?.gender ?? "",
            MannequinWidget.MANNEQUIN_CLOTHING_PART_TYPES,
          ) ?? 0,
        );
        this.setOutfitNameState(nameState);
        break;
      case MannequinWidget.CONTENT_PEER_MAIN:
        this.addClickListener(MannequinWidget.ELEM_WEAR_BUTTON);
        figureContainer = this.applyMannequinOutfit(figure, this._mannequinFigure);
        previewImage = this.createAvatarImage(figureContainer?.getFigureString() ?? "");
        this.updateClubLevelView(this._mannequinClubLevel);
        this.setOutfitNameState(nameState);
        break;
      case MannequinWidget.CONTENT_NO_CLUB:
        this.addClickListener(MannequinWidget.ELEM_GET_CLUB_BUTTON);
        figureContainer = this.applyMannequinOutfit(figure, this._mannequinFigure);
        previewImage = this.createAvatarImage(figureContainer?.getFigureString() ?? "");
        this.updateClubLevelView(this._mannequinClubLevel);
        break;
      case MannequinWidget.CONTENT_WRONG_GENDER:
        this.addClickListener(MannequinWidget.ELEM_OK_BUTTON);
        figureContainer = avatarRenderManager_?.createFigureContainer(this._mannequinFigure) ?? null;
        this.transformAsMannequinFigure(figureContainer);
        previewImage = this.createAvatarImage(figureContainer?.getFigureString() ?? "");
        this.updateClubLevelView(this._mannequinClubLevel);
        break;
      default:
        throw new Error(`Invalid type for mannequin widget content apply: ${contentType}`);
    }
    this.updatePreviewImage(window, previewImage);
  }
  createWindow(contentType) {
    let windowAsset = null;
    switch (contentType) {
      case MannequinWidget.CONTENT_CONTROLLER_MAIN:
        windowAsset = this._assets?.getAssetByName("mannequin_controller_main_xml") ?? null;
        break;
      case MannequinWidget.CONTENT_CONTROLLER_UPDATE:
        windowAsset = this._assets?.getAssetByName("mannequin_controller_save_xml") ?? null;
        break;
      case MannequinWidget.CONTENT_PEER_MAIN:
        windowAsset = this._assets?.getAssetByName("mannequin_peer_main_xml") ?? null;
        break;
      case MannequinWidget.CONTENT_NO_CLUB:
        windowAsset = this._assets?.getAssetByName("mannequin_no_club_xml") ?? null;
        break;
      case MannequinWidget.CONTENT_WRONG_GENDER:
        windowAsset = this._assets?.getAssetByName("mannequin_wrong_gender_xml") ?? null;
        break;
      default:
        throw new Error(`Invalid type for mannequin widget content creation: ${contentType}`);
    }
    return this.handler.container?.windowManager?.buildFromXML(windowAsset?.content);
  }
  transformAsMannequinFigure(avatarFigureContainer) {
    for (let partType of avatarFigureContainer?.getPartTypeIds() ?? [])
      if (MannequinWidget.MANNEQUIN_CLOTHING_PART_TYPES.indexOf(partType) === -1) {
        avatarFigureContainer?.removePart(partType);
      }
    avatarFigureContainer?.updatePart(
      MannequinWidget.MANNEQUIN_FIGURE[0],
      MannequinWidget.MANNEQUIN_FIGURE[1],
      MannequinWidget.MANNEQUIN_FIGURE[2],
    );
  }
  createAvatarImage(figure) {
    let avatarImage = this.handler.container?.avatarRenderManager_?.createAvatarImage(figure, AvatarScaleType.LARGE);
    let croppedImage = avatarImage?.getCroppedImage(AvatarSetType.FULL) ?? null;
    avatarImage?.dispose();
    return croppedImage;
  }
  applyMannequinOutfit(figure, mannequinFigure) {
    let avatarRenderManager_ = this.handler.container?.avatarRenderManager_;
    let figureContainer = avatarRenderManager_?.createFigureContainer(figure) ?? null;
    let figureContainer2 = avatarRenderManager_?.createFigureContainer(mannequinFigure) ?? null;
    for (let o of MannequinWidget.MANNEQUIN_CLOTHING_PART_TYPES) figureContainer?.removePart(o);
    for (let o of figureContainer2?.getPartTypeIds() ?? [])
      figureContainer?.updatePart(
        o,
        figureContainer2?.getPartSetId(o) ?? 0,
        figureContainer2?.getPartColorIds(o) ?? [],
      );
    return figureContainer;
  }
  updateClubLevelView(clubLevel) {
    let childByName = this._window?.findChildByName("club_icon");
    if (childByName != null)
      switch (clubLevel) {
        case HabboClubLevelEnum.NO_CLUB:
          childByName.visible = false;
          break;
        case HabboClubLevelEnum.CLUB:
          childByName.style = MannequinWidget.ICON_STYLE_CLUB;
          childByName.visible = true;
          break;
        case HabboClubLevelEnum.VIP:
          childByName.style = MannequinWidget.ICON_STYLE_VIP;
          childByName.visible = true;
          break;
      }
  }
  updatePreviewImage(contentWindow, bitmapData) {
    if (contentWindow == null || bitmapData == null) return;
    let childByName = contentWindow.findChildByName("preview_image");
    if (childByName == null) return;
    if (childByName.bitmap == null) {
      childByName.bitmap = new BitmapData(childByName.width, childByName.height);
    }
    let content = this.assets?.getAssetByName("mannequin_preview_bg_png")?.content;
    if (content != null) {
      childByName.bitmap.copyPixels(content, content.rect, new FlashPoint(0, 0));
    }
    let flashPoint = new FlashPoint(
      (childByName.width - bitmapData.width) / 2,
      (childByName.height - bitmapData.height) / 2,
    );
    childByName.bitmap.copyPixels(bitmapData, bitmapData.rect, flashPoint, null, null, true);
  }
  updateDecorations() {
    let childByName = this._window?.findChildByName("write_deco");
    if (childByName != null) {
      let assetByName = this._assets?.getAssetByName("small_pen");
      childByName.bitmap = assetByName?.content;
      childByName.disposesBitmap = false;
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  setOutfitNameState(nameState) {
    this._nameState = nameState;
    let childByName = this._window?.findChildByName(MannequinWidget.ELEM_OUTFIT_NAME_SET);
    if (childByName != null)
      switch (nameState) {
        case MannequinWidget.NAME_STATE_HINT:
          childByName.text =
            this.handler.container?.localization?.getLocalization("mannequin.widget.set_name_hint") ?? "";
          childByName.textColor = MannequinWidget.NAME_TEXT_COLOR_HINT;
          childByName.italic = true;
          break;
        case MannequinWidget.NAME_STATE_WRITING:
          childByName.textColor = MannequinWidget.NAME_TEXT_COLOR_WRITING;
          childByName.italic = false;
          break;
        case MannequinWidget.NAME_STATE_SAVED:
          childByName.text = this._savedOutfitName;
          childByName.textColor = MannequinWidget.NAME_TEXT_COLOR_SAVED;
          childByName.italic = false;
          break;
        default:
          childByName.text =
            this.handler.container?.localization?.getLocalization("mannequin.widget.set_name_hint") ?? "";
          childByName.textColor = MannequinWidget.NAME_TEXT_COLOR_HINT;
          break;
      }
    let childByName2 = this._window?.findChildByName(MannequinWidget.ELEM_OUTFIT_NAME_SHOW);
    if (childByName2 != null && this._savedOutfitName !== "") {
      childByName2.text = `'${this._savedOutfitName}'`;
    }
  }
  clearNameField() {
    let childByName = this._window?.findChildByName(MannequinWidget.ELEM_OUTFIT_NAME_SET);
    if (childByName != null) {
      childByName.text = "";
    }
  }
  saveOutfit() {
    this.handler.container?.connection?.send(new SetMannequinFigureComposer(this._furniId));
  }
  saveOutfitName() {
    let nameFromView = this.getNameFromView();
    this.handler.container?.connection?.send(new SetMannequinNameComposer(this._furniId, nameFromView));
    this._savedOutfitName = nameFromView;
    this.setOutfitNameState(MannequinWidget.NAME_STATE_SAVED);
  }
  getNameFromView() {
    let text = this._window?.findChildByName(MannequinWidget.ELEM_OUTFIT_NAME_SET)?.text ?? "";
    let localization = this.handler.container?.localization?.getLocalization("mannequin.widget.set_name_hint") ?? "";
    return text === localization ? "" : text;
  }
  addClickListener(elementName) {
    this._window?.findChildByName(elementName)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  addTextFieldListener(elementName) {
    this._window
      ?.findChildByName(elementName)
      ?.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onKeyTyped);
  }
  onKeyTyped = __name((event) => {
    if (event.keyCode === 13) {
      this.saveOutfitName();
    } else {
      if (this._nameState !== MannequinWidget.NAME_STATE_WRITING) {
        this.setOutfitNameState(MannequinWidget.NAME_STATE_WRITING);
      }
    }
  }, "onKeyTyped");
  onMouseClick = __name((event) => {
    let sessionDataManager = this.handler.container?.sessionDataManager;
    switch (event.target?.name) {
      case MannequinWidget.ELEM_CLOSE_BUTTON:
      case MannequinWidget.ELEM_CANCEL:
      case MannequinWidget.ELEM_OK_BUTTON:
        this.close();
        break;
      case MannequinWidget.ELEM_SAVE_BUTTON:
        this.saveOutfit();
        this.close();
        break;
      case MannequinWidget.ELEM_WEAR_BUTTON:
        if ((sessionDataManager?.clubLevel ?? 0) < this._mannequinClubLevel) {
          this.setWindowContent(MannequinWidget.CONTENT_NO_CLUB);
        } else {
          if ((sessionDataManager?.gender ?? "").toLowerCase() !== this._mannequinGender.toLowerCase()) {
            this.setWindowContent(MannequinWidget.CONTENT_WRONG_GENDER);
          } else {
            this.handler.container?.connection?.send(new UseFurnitureMessageComposer(this._furniId));
            this.close();
          }
        }
        break;
      case MannequinWidget.ELEM_CONFIGURE_BUTTON:
        this.saveOutfitName();
        this.setWindowContent(MannequinWidget.CONTENT_CONTROLLER_UPDATE);
        break;
      case MannequinWidget.ELEM_BACK_REGION:
        this.setWindowContent(MannequinWidget.CONTENT_CONTROLLER_MAIN);
        break;
      case MannequinWidget.ELEM_GET_CLUB_BUTTON:
        this.handler.container?.catalog?.openClubCenter();
        this.close();
        break;
      case MannequinWidget.ELEM_OUTFIT_NAME_SET:
        if (this._nameState === MannequinWidget.NAME_STATE_HINT) {
          this.clearNameField();
          this.setOutfitNameState(MannequinWidget.NAME_STATE_WRITING);
        } else {
          if (this._nameState === MannequinWidget.NAME_STATE_SAVED) {
            this.setOutfitNameState(MannequinWidget.NAME_STATE_WRITING);
          }
        }
        break;
    }
  }, "onMouseClick");
};
