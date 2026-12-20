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
  constructor(
    roomWidgetHandler,
    windowManagerComponent,
    assetLibraryCollection,
    localizationManager,
    inventory,
    habboHelp,
    roomEngine,
    component,
  ) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    let assetByName = assetLibraryCollection.getAssetByName("stories_image_widget_xml");
    this._window = windowManagerComponent.buildFromXML(assetByName?.content);
    this._bitmap_2 = this._window?.findChildByName("imageLoader");
    this._moderationText = this._window?.findChildByName("moderationText");
    this._inventory = inventory;
    this._habboHelp = habboHelp;
    this._roomEngine = roomEngine;
    this._component = component;
    this.ownHandler.widget = this;
    this._moderationText?.addEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, this.onClickModerationInfoLink);
    if (this._window != null) {
      this._window.procedure = this.onWindowEvent;
      this._window.center();
      let childByName = this._window.findChildByName("shareArea");
      if (childByName != null) {
        childByName.visible = false;
      }
    }
    this.hide();
  }
  get ownHandler() {
    return this._handler;
  }
  showWithRoomObject(roomObject) {
    this._wallItemId = roomObject.getId();
    this._wallItemType = roomObject.getType();
    this._shownFromInventory = false;
    let childByName = this._window?.findChildByName("removeButtonContainer");
    let childByName2 = this._window?.findChildByName("reportButtonContainer");
    if (childByName != null) {
      childByName.visible = this.ownHandler.hasRightsToRemove();
    }
    if (childByName2 != null) {
      childByName2.visible =
        this.getType() === ExternalImageWidget.TYPE_PHOTO_POSTER || this.ownHandler.isSelfieReportingEnabled();
    }
    this.show(roomObject.getModel()?.getString("furniture_data") ?? null);
    let index = this.getWallItemsOfCurrentTypeInRoom().indexOf(roomObject);
    if (index >= 0) {
      this._currentWallItemIndex = index;
    }
  }
  showWithFurniID(wallItemId) {
    let wallItemById = this._inventory?.getWallItemById(wallItemId);
    if (wallItemById == null) return;
    this._wallItemId = wallItemId;
    this._wallItemType = this._roomEngine?.getWallItemType(wallItemById.type) ?? "";
    this._shownFromInventory = true;
    let childByName = this._window?.findChildByName("removeButtonContainer");
    let childByName2 = this._window?.findChildByName("reportButtonContainer");
    if (childByName != null) {
      childByName.visible = false;
    }
    if (childByName2 != null) {
      childByName2.visible = false;
    }
    this.show(wallItemById.stuffData.getLegacyString());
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
    let jsonValue = this.getJsonValue(r, "n", "creator_name");
    let jsonValue2 = this.getJsonValue(r, "s", "creator_id");
    let jsonValue3 = this.getJsonValue(r, "u", "unique_id");
    let c = this.getJsonValue(r, "t", "time");
    let date = new Date(Number(c));
    if (jsonValue.length > 0) {
      (this._window?.findChildByName("senderName")).caption = jsonValue;
      if (this._window?.findChildByName("senderNameButton")) {
        this._window.findChildByName("senderNameButton").visible = true;
      }
      this._senderId = Number.parseInt(jsonValue2, 10) || 0;
      (this._window?.findChildByName("creationDate")).caption =
        `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;
    }
    if ((this.ownHandler.storiesImageShareUrl?.length ?? 0) > 4) {
      let _ = this.ownHandler.storiesImageShareUrl.replace("%id%", jsonValue3);
      let childByName = this._window?.findChildByName("urlField");
      if (childByName) {
        childByName.caption = _;
      }
      this._shareUrl = _;
    }
    let l = this.getJsonValue(r, "m", "caption");
    let childByName = this._window?.findChildByName("captionText");
    if (childByName) {
      childByName.text = l;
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
  drawImage(bitmap) {
    if (this._window == null || this._bitmap_2 == null) return;
    this._drawnImageWidth = bitmap.width;
    this._drawnImageHeight = bitmap.height;
    this._bitmap_2.width = bitmap.width + 2;
    this._bitmap_2.height = bitmap.height + 2;
    this._bitmap_2.bitmap?.dispose();
    this._bitmap_2.bitmap = new BitmapData(this._bitmap_2.width, this._bitmap_2.height, true, 0);
    let flashMatrix = new FlashMatrix();
    let colorTransform = new ColorTransform();
    colorTransform.color = 0;
    flashMatrix.ty += 1;
    this._bitmap_2.bitmap.draw(bitmap, flashMatrix, colorTransform);
    flashMatrix.tx += 1;
    flashMatrix.ty -= 1;
    this._bitmap_2.bitmap.draw(bitmap, flashMatrix, colorTransform);
    flashMatrix.ty += 2;
    this._bitmap_2.bitmap.draw(bitmap, flashMatrix, colorTransform);
    flashMatrix.ty -= 1;
    flashMatrix.tx += 1;
    this._bitmap_2.bitmap.draw(bitmap, flashMatrix, colorTransform);
    flashMatrix.tx -= 1;
    this._bitmap_2.bitmap.draw(bitmap, flashMatrix);
    this._window.visible = true;
    let childByName = this._window.findChildByName("previousButton");
    let childByName2 = this._window.findChildByName("nextButton");
    let childByName3 = this._window.findChildByName("bgBorder");
    let d = this._window.findChildByName("buttonContainer");
    let c = this._window.findChildByName("senderNameButton");
    let f = this._window.findChildByName("creationDate");
    if (!(childByName == null || childByName2 == null || childByName3 == null || d == null)) {
      childByName.x = ExternalImageWidget.HORIZONTAL_ITEM_SPACING;
      childByName3.x = 0;
      childByName3.y = 0;
      this._bitmap_2.x = ExternalImageWidget.HORIZONTAL_ITEM_SPACING * 2 + childByName.width;
      this._bitmap_2.y = ExternalImageWidget.VERTICAL_SPACE;
      childByName3.height = this._window.height = this._bitmap_2.height + ExternalImageWidget.VERTICAL_SPACE * 2;
      childByName3.width = this._window.width =
        this._bitmap_2.width + ExternalImageWidget.HORIZONTAL_ITEM_SPACING * 4 + childByName.width * 2;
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
      d.x = childByName3.right - d.width;
      childByName2.x = this._bitmap_2.right + ExternalImageWidget.HORIZONTAL_ITEM_SPACING;
      if (this._shownFromInventory) {
        childByName.visible = false;
        childByName2.visible = false;
      } else {
        let l = this.getWallItemsOfCurrentTypeInRoom().length > 1;
        childByName.visible = l;
        childByName2.visible = l;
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
    let stage = this._component.context.displayObjectContainer_.stage;
    let t = (stage.stageWidth - 100) / this._drawnImageWidth;
    let r = (stage.stageHeight - 200) / this._drawnImageHeight;
    this._window.x = t < 1 ? 50 : (stage.stageWidth - this._window.width) * 0.5;
    this._window.y = r < 1 ? 50 : (stage.stageHeight - this._window.height) * 0.5;
    let childByName = this._window.findChildByName("previousButton");
    let childByName2 = this._window.findChildByName("nextButton");
    let childByName3 = this._window.findChildByName("bgBorder");
    if (childByName != null && childByName2 != null && childByName3 != null) {
      let d =
        childByName3.height > stage.stageHeight
          ? stage.stageHeight / 2 - childByName.height / 2
          : childByName3.height / 2 - childByName.height / 2;
      childByName.y = d;
      childByName2.y = d;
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
            let habboToolbarEvent = new HabboToolbarEvent(HabboToolbarEvent.CAMERA_TOGGLE);
            habboToolbarEvent.iconName = HabboToolbarEvent.CAMERA_LAUNCH_ORIGIN_EIW_MAKE_OWN;
            this.ownHandler.container?.toolbar?.events?.dispatchEvent?.(habboToolbarEvent);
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
          let childByName = this._window?.findChildByName("urlField");
          childByName?.setSelection(0, childByName.length);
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
    let target = e.target;
    if (!(target == null || target !== this._photoLoader))
      try {
        let r = new PngBitmapDataDecoder().decode(target.bytes);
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
    let target = e.target;
    let r = typeof target?.data == "string" ? target.data : "";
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
    let wallItemsOfCurrentTypeInRoom = this.getWallItemsOfCurrentTypeInRoom();
    if (wallItemsOfCurrentTypeInRoom.length > 0) {
      this._currentWallItemIndex++;
      if (this._currentWallItemIndex > wallItemsOfCurrentTypeInRoom.length - 1) {
        this._currentWallItemIndex = 0;
      }
      this.showWithRoomObject(wallItemsOfCurrentTypeInRoom[this._currentWallItemIndex]);
    }
  }
  showPrevious() {
    let wallItemsOfCurrentTypeInRoom = this.getWallItemsOfCurrentTypeInRoom();
    if (wallItemsOfCurrentTypeInRoom.length > 0) {
      this._currentWallItemIndex--;
      if (this._currentWallItemIndex < 0) {
        this._currentWallItemIndex = wallItemsOfCurrentTypeInRoom.length - 1;
      }
      this.showWithRoomObject(wallItemsOfCurrentTypeInRoom[this._currentWallItemIndex]);
    }
  }
  getWallItemsOfCurrentTypeInRoom() {
    let e = [];
    let objectsByCategory =
      this._roomEngine?.getObjectsByCategory(RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) ?? [];
    for (let r of objectsByCategory)
      if (r.getType() === this._wallItemType) {
        e.push(r);
      }
    return e;
  }
};
