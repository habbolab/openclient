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
  constructor(e, t, r = null, a = null) {
    super(e, t, r, a);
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
  open(e, t, r, a) {
    this._furniId = e;
    this._mannequinFigure = t;
    this._mannequinGender = r;
    this._savedOutfitName = a;
    let s = this.handler.container?.roomSession;
    let o = this.handler.container?.sessionDataManager;
    let d = this.handler.container?.avatarRenderManager_;
    let c = d?.createFigureContainer(t);
    let f =
      (s?.isRoomOwner ?? false) ||
      (s?.roomControllerLevel ?? 0) >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
      (o?.isAnyRoomController ?? false);
    this._mannequinClubLevel = d?.resolveClubLevel(c, r, MannequinWidget.MANNEQUIN_CLOTHING_PART_TYPES) ?? 0;
    let l = this.resolveFirstWindowContent(f, o?.gender ?? "", o?.clubLevel ?? 0, r, this._mannequinClubLevel);
    this.setWindowContent(l);
    let b = this._savedOutfitName !== "" ? MannequinWidget.NAME_STATE_SAVED : MannequinWidget.NAME_STATE_HINT;
    this.setOutfitNameState(b);
    if (this._window != null) {
      this._window.visible = true;
    }
  }
  resolveFirstWindowContent(e, t, r, a, s) {
    return e
      ? MannequinWidget.CONTENT_CONTROLLER_MAIN
      : t.toLowerCase() !== a.toLowerCase()
        ? MannequinWidget.CONTENT_WRONG_GENDER
        : r < s
          ? MannequinWidget.CONTENT_NO_CLUB
          : MannequinWidget.CONTENT_PEER_MAIN;
  }
  setWindowContent(e) {
    let t = this.handler.container?.sessionDataManager;
    let r = this.handler.container?.avatarRenderManager_;
    let a = t?.figure ?? "";
    let s = this._savedOutfitName !== "" ? MannequinWidget.NAME_STATE_SAVED : MannequinWidget.NAME_STATE_HINT;
    if (this._window == null) {
      this._window = this.windowManager?.buildFromXML(
        this.assets?.getAssetByName("mannequin_widget_frame_xml")?.content,
      );
      this.addClickListener(MannequinWidget.ELEM_CLOSE_BUTTON);
      this._window?.center();
    }
    let d = this._window?.content;
    if (d == null) return;
    if (d.numChildren > 0) {
      d.removeChildAt(0);
    }
    let c = this.createWindow(e);
    d.addChild(c);
    let f = null;
    let l = null;
    switch (e) {
      case MannequinWidget.CONTENT_CONTROLLER_MAIN:
        this.addClickListener(MannequinWidget.ELEM_CONFIGURE_BUTTON);
        this.addClickListener(MannequinWidget.ELEM_WEAR_BUTTON);
        this.addTextFieldListener(MannequinWidget.ELEM_OUTFIT_NAME_SET);
        this.addClickListener(MannequinWidget.ELEM_OUTFIT_NAME_SET);
        l = r?.createFigureContainer(this._mannequinFigure) ?? null;
        this.transformAsMannequinFigure(l);
        f = this.createAvatarImage(l?.getFigureString() ?? "");
        this.updateClubLevelView(this._mannequinClubLevel);
        this.setOutfitNameState(s);
        this.updateDecorations();
        break;
      case MannequinWidget.CONTENT_CONTROLLER_UPDATE:
        this.addClickListener(MannequinWidget.ELEM_SAVE_BUTTON);
        this.addClickListener(MannequinWidget.ELEM_BACK_REGION);
        l = r?.createFigureContainer(a) ?? null;
        this.transformAsMannequinFigure(l);
        f = this.createAvatarImage(l?.getFigureString() ?? "");
        this.updateClubLevelView(
          r?.resolveClubLevel(l, t?.gender ?? "", MannequinWidget.MANNEQUIN_CLOTHING_PART_TYPES) ?? 0,
        );
        this.setOutfitNameState(s);
        break;
      case MannequinWidget.CONTENT_PEER_MAIN:
        this.addClickListener(MannequinWidget.ELEM_WEAR_BUTTON);
        l = this.applyMannequinOutfit(a, this._mannequinFigure);
        f = this.createAvatarImage(l?.getFigureString() ?? "");
        this.updateClubLevelView(this._mannequinClubLevel);
        this.setOutfitNameState(s);
        break;
      case MannequinWidget.CONTENT_NO_CLUB:
        this.addClickListener(MannequinWidget.ELEM_GET_CLUB_BUTTON);
        l = this.applyMannequinOutfit(a, this._mannequinFigure);
        f = this.createAvatarImage(l?.getFigureString() ?? "");
        this.updateClubLevelView(this._mannequinClubLevel);
        break;
      case MannequinWidget.CONTENT_WRONG_GENDER:
        this.addClickListener(MannequinWidget.ELEM_OK_BUTTON);
        l = r?.createFigureContainer(this._mannequinFigure) ?? null;
        this.transformAsMannequinFigure(l);
        f = this.createAvatarImage(l?.getFigureString() ?? "");
        this.updateClubLevelView(this._mannequinClubLevel);
        break;
      default:
        throw new Error(`Invalid type for mannequin widget content apply: ${e}`);
    }
    this.updatePreviewImage(c, f);
  }
  createWindow(e) {
    let t = null;
    switch (e) {
      case MannequinWidget.CONTENT_CONTROLLER_MAIN:
        t = this._assets?.getAssetByName("mannequin_controller_main_xml") ?? null;
        break;
      case MannequinWidget.CONTENT_CONTROLLER_UPDATE:
        t = this._assets?.getAssetByName("mannequin_controller_save_xml") ?? null;
        break;
      case MannequinWidget.CONTENT_PEER_MAIN:
        t = this._assets?.getAssetByName("mannequin_peer_main_xml") ?? null;
        break;
      case MannequinWidget.CONTENT_NO_CLUB:
        t = this._assets?.getAssetByName("mannequin_no_club_xml") ?? null;
        break;
      case MannequinWidget.CONTENT_WRONG_GENDER:
        t = this._assets?.getAssetByName("mannequin_wrong_gender_xml") ?? null;
        break;
      default:
        throw new Error(`Invalid type for mannequin widget content creation: ${e}`);
    }
    return this.handler.container?.windowManager?.buildFromXML(t?.content);
  }
  transformAsMannequinFigure(e) {
    for (let t of e?.getPartTypeIds() ?? [])
      if (MannequinWidget.MANNEQUIN_CLOTHING_PART_TYPES.indexOf(t) === -1) {
        e?.removePart(t);
      }
    e?.updatePart(
      MannequinWidget.MANNEQUIN_FIGURE[0],
      MannequinWidget.MANNEQUIN_FIGURE[1],
      MannequinWidget.MANNEQUIN_FIGURE[2],
    );
  }
  createAvatarImage(e) {
    let t = this.handler.container?.avatarRenderManager_?.createAvatarImage(e, AvatarScaleType.LARGE);
    let r = t?.getCroppedImage(AvatarSetType.FULL) ?? null;
    t?.dispose();
    return r;
  }
  applyMannequinOutfit(e, t) {
    let r = this.handler.container?.avatarRenderManager_;
    let a = r?.createFigureContainer(e) ?? null;
    let s = r?.createFigureContainer(t) ?? null;
    for (let o of MannequinWidget.MANNEQUIN_CLOTHING_PART_TYPES) a?.removePart(o);
    for (let o of s?.getPartTypeIds() ?? []) a?.updatePart(o, s?.getPartSetId(o) ?? 0, s?.getPartColorIds(o) ?? []);
    return a;
  }
  updateClubLevelView(e) {
    let t = this._window?.findChildByName("club_icon");
    if (t != null)
      switch (e) {
        case HabboClubLevelEnum.NO_CLUB:
          t.visible = false;
          break;
        case HabboClubLevelEnum.CLUB:
          t.style = MannequinWidget.ICON_STYLE_CLUB;
          t.visible = true;
          break;
        case HabboClubLevelEnum.VIP:
          t.style = MannequinWidget.ICON_STYLE_VIP;
          t.visible = true;
          break;
      }
  }
  updatePreviewImage(e, t) {
    if (e == null || t == null) return;
    let r = e.findChildByName("preview_image");
    if (r == null) return;
    if (r.bitmap == null) {
      r.bitmap = new BitmapData(r.width, r.height);
    }
    let s = this.assets?.getAssetByName("mannequin_preview_bg_png")?.content;
    if (s != null) {
      r.bitmap.copyPixels(s, s.rect, new FlashPoint(0, 0));
    }
    let o = new FlashPoint((r.width - t.width) / 2, (r.height - t.height) / 2);
    r.bitmap.copyPixels(t, t.rect, o, null, null, true);
  }
  updateDecorations() {
    let e = this._window?.findChildByName("write_deco");
    if (e != null) {
      let t = this._assets?.getAssetByName("small_pen");
      e.bitmap = t?.content;
      e.disposesBitmap = false;
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  setOutfitNameState(e) {
    this._nameState = e;
    let t = this._window?.findChildByName(MannequinWidget.ELEM_OUTFIT_NAME_SET);
    if (t != null)
      switch (e) {
        case MannequinWidget.NAME_STATE_HINT:
          t.text = this.handler.container?.localization?.getLocalization("mannequin.widget.set_name_hint") ?? "";
          t.textColor = MannequinWidget.NAME_TEXT_COLOR_HINT;
          t.italic = true;
          break;
        case MannequinWidget.NAME_STATE_WRITING:
          t.textColor = MannequinWidget.NAME_TEXT_COLOR_WRITING;
          t.italic = false;
          break;
        case MannequinWidget.NAME_STATE_SAVED:
          t.text = this._savedOutfitName;
          t.textColor = MannequinWidget.NAME_TEXT_COLOR_SAVED;
          t.italic = false;
          break;
        default:
          t.text = this.handler.container?.localization?.getLocalization("mannequin.widget.set_name_hint") ?? "";
          t.textColor = MannequinWidget.NAME_TEXT_COLOR_HINT;
          break;
      }
    let r = this._window?.findChildByName(MannequinWidget.ELEM_OUTFIT_NAME_SHOW);
    if (r != null && this._savedOutfitName !== "") {
      r.text = `'${this._savedOutfitName}'`;
    }
  }
  clearNameField() {
    let e = this._window?.findChildByName(MannequinWidget.ELEM_OUTFIT_NAME_SET);
    if (e != null) {
      e.text = "";
    }
  }
  saveOutfit() {
    this.handler.container?.connection?.send(new SetMannequinFigureComposer(this._furniId));
  }
  saveOutfitName() {
    let e = this.getNameFromView();
    this.handler.container?.connection?.send(new SetMannequinNameComposer(this._furniId, e));
    this._savedOutfitName = e;
    this.setOutfitNameState(MannequinWidget.NAME_STATE_SAVED);
  }
  getNameFromView() {
    let e = this._window?.findChildByName(MannequinWidget.ELEM_OUTFIT_NAME_SET)?.text ?? "";
    let t = this.handler.container?.localization?.getLocalization("mannequin.widget.set_name_hint") ?? "";
    return e === t ? "" : e;
  }
  addClickListener(e) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  addTextFieldListener(e) {
    this._window?.findChildByName(e)?.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onKeyTyped);
  }
  onKeyTyped = __name((e) => {
    if (e.keyCode === 13) {
      this.saveOutfitName();
    } else {
      if (this._nameState !== MannequinWidget.NAME_STATE_WRITING) {
        this.setOutfitNameState(MannequinWidget.NAME_STATE_WRITING);
      }
    }
  }, "onKeyTyped");
  onMouseClick = __name((e) => {
    let t = this.handler.container?.sessionDataManager;
    switch (e.target?.name) {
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
        if ((t?.clubLevel ?? 0) < this._mannequinClubLevel) {
          this.setWindowContent(MannequinWidget.CONTENT_NO_CLUB);
        } else {
          if ((t?.gender ?? "").toLowerCase() !== this._mannequinGender.toLowerCase()) {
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
