var ExternalImageWidget = class ExternalImageWidget extends RoomWidgetBase {
  static {
    __name(this, "ExternalImageWidget");
  }
  static TYPE_PHOTO_POSTER = "photo_poster";
  static TYPE_SELFIE = "selfie";
  static TYPE_LEGACY = "legacy";
  static HORIZONTAL_ITEM_SPACING = 10;
  static VERTICAL_SPACE = 71;
  _window;
  _bitmap_2;
  _moderationText;
  _inventory;
  _habboHelp;
  _roomEngine;
  _wallItemId = 0;
  _externalDataId = null;
  _senderId = 0;
  _shareUrl = null;
  _wallItemType = "";
  _currentWallItemIndex = 0;
  _shownFromInventory = false;
  _component;
  _drawnImageWidth = 1;
  _drawnImageHeight = 1;
  _photoLoader = null;
  _externalDataLoader = null;
  constructor(e, t, r, a, s, o, d, c) {
    super(e, t, r, a);
    let f = r.getAssetByName("stories_image_widget_xml");
    this._window = t.buildFromXML(f?.content);
    this._bitmap_2 = this._window?.findChildByName("imageLoader");
    this._moderationText = this._window?.findChildByName("moderationText");
    this._inventory = s;
    this._habboHelp = o;
    this._roomEngine = d;
    this._component = c;
    this.ownHandler.widget = this;
    this._moderationText?.addEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, this.onClickModerationInfoLink);
    if (this._window != null) {
      this._window.procedure = this.onWindowEvent;
      this._window.center();
      let l = this._window.findChildByName("shareArea");
      if (l != null) {
        l.visible = false;
      }
    }
    this.hide();
  }
  get ownHandler() {
    return this._handler;
  }
  showWithRoomObject(e) {
    this._wallItemId = e.getId();
    this._wallItemType = e.getType();
    this._shownFromInventory = false;
    let t = this._window?.findChildByName("removeButtonContainer");
    let r = this._window?.findChildByName("reportButtonContainer");
    if (t != null) {
      t.visible = this.ownHandler.hasRightsToRemove();
    }
    if (r != null) {
      r.visible =
        this.getType() === ExternalImageWidget.TYPE_PHOTO_POSTER || this.ownHandler.isSelfieReportingEnabled();
    }
    this.show(e.getModel()?.getString("furniture_data") ?? null);
    let s = this.getWallItemsOfCurrentTypeInRoom().indexOf(e);
    if (s >= 0) {
      this._currentWallItemIndex = s;
    }
  }
  showWithFurniID(e) {
    let t = this._inventory?.getWallItemById(e);
    if (t == null) return;
    this._wallItemId = e;
    this._wallItemType = this._roomEngine?.getWallItemType(t.type) ?? "";
    this._shownFromInventory = true;
    let r = this._window?.findChildByName("removeButtonContainer");
    let a = this._window?.findChildByName("reportButtonContainer");
    if (r != null) {
      r.visible = false;
    }
    if (a != null) {
      a.visible = false;
    }
    this.show(t.stuffData.getLegacyString());
  }
  hide() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  dispose() {
    this.removePhotoLoader();
    this.removeExternalDataLoader();
    this._bitmap_2 = null;
    this._moderationText = null;
    this._inventory = null;
    this._habboHelp = null;
    this._roomEngine = null;
    this._component = null;
    this._window?.dispose();
    this._window = null;
    super.dispose();
  }
  release() {
    this.hide();
    super.release();
  }
  show(e) {
    if (this.ownHandler.storiesImageUrlBase !== "disabled") {
      this.clearImage();
      if (e != null) {
        this.readFurniJson(e);
      }
    }
  }
  readFurniJson(e) {
    try {
      let t = JSON.parse(e);
      this._externalDataId = typeof t.id == "string" ? t.id : null;
      if (this._externalDataId != null && this._externalDataId.length > 0) {
        this.loadExternalData();
        return;
      }
      this.loadPhoto(e, this.getImageUrl(t));
    } catch {}
  }
  getImageUrl(e) {
    let t = this.getJsonValue(e, "w", "url");
    if (!t.startsWith("http")) {
      let r = "postcards/selfie/";
      if (this.getType() === ExternalImageWidget.TYPE_PHOTO_POSTER) {
        r = "";
      }
      if (!t.endsWith(".png")) {
        t += ".png";
      }
      t = this.ownHandler.storiesImageUrlBase + r + t;
    }
    return t;
  }
  loadPhoto(e, t) {
    let r;
    try {
      r = JSON.parse(e);
    } catch {
      return;
    }
    let a = t ?? this.getImageUrl(r);
    this.loadPhotoImage(a);
    let s = this.getJsonValue(r, "n", "creator_name");
    let o = this.getJsonValue(r, "s", "creator_id");
    let d = this.getJsonValue(r, "u", "unique_id");
    let c = this.getJsonValue(r, "t", "time");
    let f = new Date(Number(c));
    if (s.length > 0) {
      (this._window?.findChildByName("senderName")).caption = s;
      if (this._window?.findChildByName("senderNameButton")) {
        this._window.findChildByName("senderNameButton").visible = true;
      }
      this._senderId = Number.parseInt(o, 10) || 0;
      (this._window?.findChildByName("creationDate")).caption = `${f.getDate()}-${f.getMonth() + 1}-${f.getFullYear()}`;
    }
    if ((this.ownHandler.storiesImageShareUrl?.length ?? 0) > 4) {
      let _ = this.ownHandler.storiesImageShareUrl.replace("%id%", d);
      let u = this._window?.findChildByName("urlField");
      if (u) {
        u.caption = _;
      }
      this._shareUrl = _;
    }
    let l = this.getJsonValue(r, "m", "caption");
    let b = this._window?.findChildByName("captionText");
    if (b) {
      b.text = l;
    }
  }
  getJsonValue(e, t, r = null) {
    let a = __name(
      (o) => (typeof o == "string" ? o : typeof o == "number" || typeof o == "boolean" ? String(o) : ""),
      "valueAsString_",
    );
    let s = a(e[t]);
    return s.length > 0 ? s : r == null ? "" : a(e[r]);
  }
  loadPhotoImage(e) {
    if (!StringUtil.isBlank(e)) {
      this.removePhotoLoader();
      this._photoLoader = new BitmapFileLoader("image/png");
      this._photoLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onImageLoaded);
      this._photoLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onPhotoLoadError);
      this._photoLoader.load(new URLRequest(e));
    }
  }
  drawImage(e) {
    if (this._window == null || this._bitmap_2 == null) return;
    this._drawnImageWidth = e.width;
    this._drawnImageHeight = e.height;
    this._bitmap_2.width = e.width + 2;
    this._bitmap_2.height = e.height + 2;
    this._bitmap_2.bitmap?.dispose();
    this._bitmap_2.bitmap = new BitmapData(this._bitmap_2.width, this._bitmap_2.height, true, 0);
    let t = new FlashMatrix();
    let r = new ColorTransform();
    r.color = 0;
    t.ty += 1;
    this._bitmap_2.bitmap.draw(e, t, r);
    t.tx += 1;
    t.ty -= 1;
    this._bitmap_2.bitmap.draw(e, t, r);
    t.ty += 2;
    this._bitmap_2.bitmap.draw(e, t, r);
    t.ty -= 1;
    t.tx += 1;
    this._bitmap_2.bitmap.draw(e, t, r);
    t.tx -= 1;
    this._bitmap_2.bitmap.draw(e, t);
    this._window.visible = true;
    let a = this._window.findChildByName("previousButton");
    let s = this._window.findChildByName("nextButton");
    let o = this._window.findChildByName("bgBorder");
    let d = this._window.findChildByName("buttonContainer");
    let c = this._window.findChildByName("senderNameButton");
    let f = this._window.findChildByName("creationDate");
    if (!(a == null || s == null || o == null || d == null)) {
      a.x = ExternalImageWidget.HORIZONTAL_ITEM_SPACING;
      o.x = 0;
      o.y = 0;
      this._bitmap_2.x = ExternalImageWidget.HORIZONTAL_ITEM_SPACING * 2 + a.width;
      this._bitmap_2.y = ExternalImageWidget.VERTICAL_SPACE;
      o.height = this._window.height = this._bitmap_2.height + ExternalImageWidget.VERTICAL_SPACE * 2;
      o.width = this._window.width =
        this._bitmap_2.width + ExternalImageWidget.HORIZONTAL_ITEM_SPACING * 4 + a.width * 2;
      if (c) {
        c.x = this._bitmap_2.right - c.width - 3;
      }
      if (c) {
        c.y = this._bitmap_2.bottom;
      }
      if (f) {
        f.x = this._bitmap_2.x + 3;
      }
      if (f) {
        f.y = this._bitmap_2.bottom;
      }
      d.y = 0;
      d.x = o.right - d.width;
      s.x = this._bitmap_2.right + ExternalImageWidget.HORIZONTAL_ITEM_SPACING;
      if (this._shownFromInventory) {
        a.visible = false;
        s.visible = false;
      } else {
        let l = this.getWallItemsOfCurrentTypeInRoom().length > 1;
        a.visible = l;
        s.visible = l;
      }
      this._window.activate();
      this.updateWindowPosition();
    }
  }
  loadExternalData() {
    let e = this.ownHandler.extraDataServiceUrl + this._externalDataId;
    this.removeExternalDataLoader();
    this._externalDataLoader = new URLLoader();
    this._externalDataLoader.addEventListener(HTTPStatusEvent.HTTP_STATUS, this.onExternalDataHttpStatus);
    this._externalDataLoader.addEventListener(FlashEvent.COMPLETE, this.onExternalDataLoaded);
    this._externalDataLoader.addEventListener(IOErrorEvent.IO_ERROR, this.onExternalDataError);
    this._externalDataLoader.load(new URLRequest(e));
  }
  clearImage() {
    this._externalDataId = null;
    this._senderId = 0;
    this._shareUrl = null;
    (this._window?.findChildByName("captionText")).text = "";
    if (this._window?.findChildByName("senderNameButton")) {
      this._window.findChildByName("senderNameButton").visible = false;
    }
    (this._window?.findChildByName("senderName")).caption = "";
    (this._window?.findChildByName("creationDate")).caption = "";
    if (this._moderationText) {
      this._moderationText.visible = false;
    }
    this.drawImage(
      new BitmapData(
        Math.max((this._bitmap_2?.width ?? 3) - 2, 1),
        Math.max((this._bitmap_2?.height ?? 3) - 2, 1),
        false,
        0,
      ),
    );
  }
  removePhotoLoader() {
    this._photoLoader?.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onImageLoaded);
    this._photoLoader?.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onPhotoLoadError);
    this._photoLoader = null;
  }
  removeExternalDataLoader() {
    this._externalDataLoader?.removeEventListener(HTTPStatusEvent.HTTP_STATUS, this.onExternalDataHttpStatus);
    this._externalDataLoader?.removeEventListener(FlashEvent.COMPLETE, this.onExternalDataLoaded);
    this._externalDataLoader?.removeEventListener(IOErrorEvent.IO_ERROR, this.onExternalDataError);
    this._externalDataLoader = null;
  }
  updateWindowPosition() {
    if (this._window == null || this._component?.context?.displayObjectContainer_?.stage == null) {
      this._window?.center();
      return;
    }
    let e = this._component.context.displayObjectContainer_.stage;
    let t = (e.stageWidth - 100) / this._drawnImageWidth;
    let r = (e.stageHeight - 200) / this._drawnImageHeight;
    this._window.x = t < 1 ? 50 : (e.stageWidth - this._window.width) * 0.5;
    this._window.y = r < 1 ? 50 : (e.stageHeight - this._window.height) * 0.5;
    let a = this._window.findChildByName("previousButton");
    let s = this._window.findChildByName("nextButton");
    let o = this._window.findChildByName("bgBorder");
    if (a != null && s != null && o != null) {
      let d = o.height > e.stageHeight ? e.stageHeight / 2 - a.height / 2 : o.height / 2 - a.height / 2;
      a.y = d;
      s.y = d;
    }
  }
  onWindowEvent = __name((e, t) => {
    if (t === this._window && e.type === WindowEvent.WINDOW_EVENT_PARENT_RESIZED) {
      this.updateWindowPosition();
    }
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "closebutton":
          this.hide();
          break;
        case "removebutton": {
          this.windowManager
            ?.confirm(
              this.localizations?.getLocalization("inventory.remove.external_image_wallitem_header") ?? "",
              this.localizations?.getLocalization("inventory.remove.external_image_wallitem_body") ?? "",
              0,
              this.onDeleteConfirm,
            )
            ?.setButtonCaption(
              HabboAlertDialogFlag.BUTTON_OK,
              new AlertDialogCaption(
                this.localizations?.getLocalization("inventory.remove.external_image_wallitem_delete") ?? "",
                "",
                true,
              ),
            );
          break;
        }
        case "makeOwnButton":
          if (this.getType() === ExternalImageWidget.TYPE_PHOTO_POSTER) {
            let r = new HabboToolbarEvent(HabboToolbarEvent.CAMERA_TOGGLE);
            r.iconName = HabboToolbarEvent.CAMERA_LAUNCH_ORIGIN_EIW_MAKE_OWN;
            this.ownHandler.container?.toolbar?.events?.dispatchEvent?.(r);
            this.hide();
          } else if ((this._component?.getInteger("spaweb", 0) ?? 0) === 1) {
            HabboWebTools.openPage("/stories/cards/selfie/edit");
          } else {
            this._component?.context.createLinkEvent("games/play/elisa_habbo_stories?ref=btn_selfie_myo");
          }
          break;
        case "shareButton":
          if (this._window?.findChildByName("shareArea")) {
            this._window.findChildByName("shareArea").visible = true;
          }
          this.ownHandler.container?.habboTracking?.trackEventLog(
            "Stories",
            "shareopened",
            "stories.share.clicked",
            this._wallItemType,
          );
          break;
        case "twitterShare":
          if (this._shareUrl) {
            navigateToURL(new URLRequest("http://www.twitter.com/share?url=" + this._shareUrl), "_blank");
          }
          this.ownHandler.container?.habboTracking?.trackEventLog(
            "Stories",
            "twitter",
            "stories.share.clicked",
            this._wallItemType,
          );
          break;
        case "fbShare":
          if (this._shareUrl) {
            navigateToURL(new URLRequest("https://www.facebook.com/sharer/sharer.php?u=" + this._shareUrl), "_blank");
          }
          this.ownHandler.container?.habboTracking?.trackEventLog(
            "Stories",
            "facebook",
            "stories.share.clicked",
            this._wallItemType,
          );
          break;
        case "senderNameButton":
          this.ownHandler.sendMessage(new GetExtendedProfileMessageComposer(this._senderId));
          break;
        case "urlField": {
          let r = this._window?.findChildByName("urlField");
          r?.setSelection(0, r.length);
          this.ownHandler.container?.habboTracking?.trackEventLog(
            "Stories",
            "fieldselected",
            "stories.share.clicked",
            this._wallItemType,
          );
          break;
        }
        case "reportButton":
          this.openReportImage();
          break;
        case "nextButton":
          this.showNext();
          break;
        case "previousButton":
          this.showPrevious();
          break;
      }
  }, "onWindowEvent");
  onImageLoaded = __name((e) => {
    let t = e.target;
    if (!(t == null || t !== this._photoLoader))
      try {
        let r = new PngBitmapDataDecoder().decode(t.bytes);
        if (r != null) {
          this.drawImage(r);
        }
      } catch {
      } finally {
        this.removePhotoLoader();
      }
  }, "onImageLoaded");
  onPhotoLoadError = __name((e) => {
    this.removePhotoLoader();
  }, "onPhotoLoadError");
  onClickModerationInfoLink = __name((e) => {
    if (e != null && !StringUtil.isBlank(e.link)) {
      navigateToURL(new URLRequest(e.link), "_blank");
    }
  }, "onClickModerationInfoLink");
  onExternalDataHttpStatus = __name((e) => {
    if (e.status === 403 && this.ownHandler.hasRightsToRemove() && this._moderationText != null) {
      this._moderationText.visible = true;
    }
  }, "onExternalDataHttpStatus");
  onExternalDataError = __name((e) => {
    this._moderationText?.visible;
    this.removeExternalDataLoader();
  }, "onExternalDataError");
  onExternalDataLoaded = __name((e) => {
    let t = e.target;
    let r = typeof t?.data == "string" ? t.data : "";
    this.removeExternalDataLoader();
    if (r.length > 0) {
      this.loadPhoto(r, null);
    }
  }, "onExternalDataLoaded");
  openReportImage() {
    this._habboHelp?.startPhotoReportingInNewCfhFlow(
      this._senderId,
      this._window?.findChildByName("senderName")?.caption ?? "",
      this._externalDataId ?? "",
      this._wallItemId,
    );
  }
  getType() {
    switch (this._wallItemType) {
      case "external_image_wallitem_poster":
      case "external_image_wallitem_poster_small":
        return ExternalImageWidget.TYPE_PHOTO_POSTER;
      case "external_image_wallitem":
        return ExternalImageWidget.TYPE_SELFIE;
      default:
        return ExternalImageWidget.TYPE_LEGACY;
    }
  }
  onDeleteConfirm = __name((e, t) => {
    e.dispose();
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
      this.ownHandler.deleteCard(this._wallItemId);
    }
  }, "onDeleteConfirm");
  showNext() {
    let e = this.getWallItemsOfCurrentTypeInRoom();
    if (e.length > 0) {
      this._currentWallItemIndex++;
      if (this._currentWallItemIndex > e.length - 1) {
        this._currentWallItemIndex = 0;
      }
      this.showWithRoomObject(e[this._currentWallItemIndex]);
    }
  }
  showPrevious() {
    let e = this.getWallItemsOfCurrentTypeInRoom();
    if (e.length > 0) {
      this._currentWallItemIndex--;
      if (this._currentWallItemIndex < 0) {
        this._currentWallItemIndex = e.length - 1;
      }
      this.showWithRoomObject(e[this._currentWallItemIndex]);
    }
  }
  getWallItemsOfCurrentTypeInRoom() {
    let e = [];
    let t = this._roomEngine?.getObjectsByCategory(RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) ?? [];
    for (let r of t)
      if (r.getType() === this._wallItemType) {
        e.push(r);
      }
    return e;
  }
};
