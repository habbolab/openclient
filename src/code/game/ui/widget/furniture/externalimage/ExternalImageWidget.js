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
    let storiesImageWidgetXml = assetLibraryCollection.getAssetByName("stories_image_widget_xml");
    this._window = windowManagerComponent.buildFromXML(storiesImageWidgetXml?.content);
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
      let shareArea = this._window.findChildByName("shareArea");
      if (shareArea != null) {
        shareArea.visible = false;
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
    let removeButtonContainer = this._window?.findChildByName("removeButtonContainer");
    let reportButtonContainer = this._window?.findChildByName("reportButtonContainer");
    if (removeButtonContainer != null) {
      removeButtonContainer.visible = this.ownHandler.hasRightsToRemove();
    }
    if (reportButtonContainer != null) {
      reportButtonContainer.visible =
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
    let removeButtonContainer = this._window?.findChildByName("removeButtonContainer");
    let reportButtonContainer = this._window?.findChildByName("reportButtonContainer");
    if (removeButtonContainer != null) {
      removeButtonContainer.visible = false;
    }
    if (reportButtonContainer != null) {
      reportButtonContainer.visible = false;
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
  show(furniJson) {
    if (this.ownHandler.storiesImageUrlBase !== "disabled") {
      this.clearImage();
      if (furniJson != null) {
        this.readFurniJson(furniJson);
      }
    }
  }
  readFurniJson(furniJson) {
    try {
      let furniData = JSON.parse(furniJson);
      this._externalDataId = typeof furniData.id == "string" ? furniData.id : null;
      if (this._externalDataId != null && this._externalDataId.length > 0) {
        this.loadExternalData();
        return;
      }
      this.loadPhoto(furniJson, this.getImageUrl(furniData));
    } catch {}
  }
  getImageUrl(photoData) {
    let url = this.getJsonValue(photoData, "w", "url");
    if (!url.startsWith("http")) {
      let pathPrefix = "postcards/selfie/";
      if (this.getType() === ExternalImageWidget.TYPE_PHOTO_POSTER) {
        pathPrefix = "";
      }
      if (!url.endsWith(".png")) {
        url += ".png";
      }
      url = this.ownHandler.storiesImageUrlBase + pathPrefix + url;
    }
    return url;
  }
  loadPhoto(furniJson, imageUrl) {
    let photoData;
    try {
      photoData = JSON.parse(furniJson);
    } catch {
      return;
    }
    let resolvedUrl = imageUrl ?? this.getImageUrl(photoData);
    this.loadPhotoImage(resolvedUrl);
    let creatorName = this.getJsonValue(photoData, "n", "creator_name");
    let creatorId = this.getJsonValue(photoData, "s", "creator_id");
    let uniqueId = this.getJsonValue(photoData, "u", "unique_id");
    let timestamp = this.getJsonValue(photoData, "t", "time");
    let date = new Date(Number(timestamp));
    if (creatorName.length > 0) {
      (this._window?.findChildByName("senderName")).caption = creatorName;
      if (this._window?.findChildByName("senderNameButton")) {
        this._window.findChildByName("senderNameButton").visible = true;
      }
      this._senderId = Number.parseInt(creatorId, 10) || 0;
      (this._window?.findChildByName("creationDate")).caption =
        `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;
    }
    if ((this.ownHandler.storiesImageShareUrl?.length ?? 0) > 4) {
      let shareUrl = this.ownHandler.storiesImageShareUrl.replace("%id%", uniqueId);
      let urlField = this._window?.findChildByName("urlField");
      if (urlField) {
        urlField.caption = shareUrl;
      }
      this._shareUrl = shareUrl;
    }
    let caption = this.getJsonValue(photoData, "m", "caption");
    let captionText = this._window?.findChildByName("captionText");
    if (captionText) {
      captionText.text = caption;
    }
  }
  getJsonValue(photoData, key, fallbackKey = null) {
    let valueAsString = __name(
      (value) =>
        typeof value == "string" ? value : typeof value == "number" || typeof value == "boolean" ? String(value) : "",
      "valueAsString_",
    );
    let stringValue = valueAsString(photoData[key]);
    return stringValue.length > 0 ? stringValue : fallbackKey == null ? "" : valueAsString(photoData[fallbackKey]);
  }
  loadPhotoImage(url) {
    if (!StringUtil.isBlank(url)) {
      this.removePhotoLoader();
      this._photoLoader = new BitmapFileLoader("image/png");
      this._photoLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onImageLoaded);
      this._photoLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onPhotoLoadError);
      this._photoLoader.load(new URLRequest(url));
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
    let previousButton = this._window.findChildByName("previousButton");
    let nextButton = this._window.findChildByName("nextButton");
    let backgroundBorder = this._window.findChildByName("bgBorder");
    let buttonContainer = this._window.findChildByName("buttonContainer");
    let senderNameButton = this._window.findChildByName("senderNameButton");
    let creationDate = this._window.findChildByName("creationDate");
    if (!(previousButton == null || nextButton == null || backgroundBorder == null || buttonContainer == null)) {
      previousButton.x = ExternalImageWidget.HORIZONTAL_ITEM_SPACING;
      backgroundBorder.x = 0;
      backgroundBorder.y = 0;
      this._bitmap_2.x = ExternalImageWidget.HORIZONTAL_ITEM_SPACING * 2 + previousButton.width;
      this._bitmap_2.y = ExternalImageWidget.VERTICAL_SPACE;
      backgroundBorder.height = this._window.height = this._bitmap_2.height + ExternalImageWidget.VERTICAL_SPACE * 2;
      backgroundBorder.width = this._window.width =
        this._bitmap_2.width + ExternalImageWidget.HORIZONTAL_ITEM_SPACING * 4 + previousButton.width * 2;
      if (senderNameButton) {
        senderNameButton.x = this._bitmap_2.right - senderNameButton.width - 3;
      }
      if (senderNameButton) {
        senderNameButton.y = this._bitmap_2.bottom;
      }
      if (creationDate) {
        creationDate.x = this._bitmap_2.x + 3;
      }
      if (creationDate) {
        creationDate.y = this._bitmap_2.bottom;
      }
      buttonContainer.y = 0;
      buttonContainer.x = backgroundBorder.right - buttonContainer.width;
      nextButton.x = this._bitmap_2.right + ExternalImageWidget.HORIZONTAL_ITEM_SPACING;
      if (this._shownFromInventory) {
        previousButton.visible = false;
        nextButton.visible = false;
      } else {
        let hasMultipleItems = this.getWallItemsOfCurrentTypeInRoom().length > 1;
        previousButton.visible = hasMultipleItems;
        nextButton.visible = hasMultipleItems;
      }
      this._window.activate();
      this.updateWindowPosition();
    }
  }
  loadExternalData() {
    let url = this.ownHandler.extraDataServiceUrl + this._externalDataId;
    this.removeExternalDataLoader();
    this._externalDataLoader = new URLLoader();
    this._externalDataLoader.addEventListener(HTTPStatusEvent.HTTP_STATUS, this.onExternalDataHttpStatus);
    this._externalDataLoader.addEventListener(FlashEvent.COMPLETE, this.onExternalDataLoaded);
    this._externalDataLoader.addEventListener(IOErrorEvent.IO_ERROR, this.onExternalDataError);
    this._externalDataLoader.load(new URLRequest(url));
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
    let horizontalFit = (stage.stageWidth - 100) / this._drawnImageWidth;
    let verticalFit = (stage.stageHeight - 200) / this._drawnImageHeight;
    this._window.x = horizontalFit < 1 ? 50 : (stage.stageWidth - this._window.width) * 0.5;
    this._window.y = verticalFit < 1 ? 50 : (stage.stageHeight - this._window.height) * 0.5;
    let previousButton = this._window.findChildByName("previousButton");
    let nextButton = this._window.findChildByName("nextButton");
    let backgroundBorder = this._window.findChildByName("bgBorder");
    if (previousButton != null && nextButton != null && backgroundBorder != null) {
      let buttonY =
        backgroundBorder.height > stage.stageHeight
          ? stage.stageHeight / 2 - previousButton.height / 2
          : backgroundBorder.height / 2 - previousButton.height / 2;
      previousButton.y = buttonY;
      nextButton.y = buttonY;
    }
  }
  onWindowEvent = __name((windowEvent, windowModel) => {
    if (windowModel === this._window && windowEvent.type === WindowEvent.WINDOW_EVENT_PARENT_RESIZED) {
      this.updateWindowPosition();
    }
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (windowModel.name) {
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
          let urlField = this._window?.findChildByName("urlField");
          urlField?.setSelection(0, urlField.length);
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
  onImageLoaded = __name((event) => {
    let target = event.target;
    if (!(target == null || target !== this._photoLoader))
      try {
        let bitmapData = new PngBitmapDataDecoder().decode(target.bytes);
        if (bitmapData != null) {
          this.drawImage(bitmapData);
        }
      } catch {
      } finally {
        this.removePhotoLoader();
      }
  }, "onImageLoaded");
  onPhotoLoadError = __name((event) => {
    this.removePhotoLoader();
  }, "onPhotoLoadError");
  onClickModerationInfoLink = __name((event) => {
    if (event != null && !StringUtil.isBlank(event.link)) {
      navigateToURL(new URLRequest(event.link), "_blank");
    }
  }, "onClickModerationInfoLink");
  onExternalDataHttpStatus = __name((event) => {
    if (event.status === 403 && this.ownHandler.hasRightsToRemove() && this._moderationText != null) {
      this._moderationText.visible = true;
    }
  }, "onExternalDataHttpStatus");
  onExternalDataError = __name((event) => {
    this._moderationText?.visible;
    this.removeExternalDataLoader();
  }, "onExternalDataError");
  onExternalDataLoaded = __name((event) => {
    let target = event.target;
    let responseText = typeof target?.data == "string" ? target.data : "";
    this.removeExternalDataLoader();
    if (responseText.length > 0) {
      this.loadPhoto(responseText, null);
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
  onDeleteConfirm = __name((dialog, event) => {
    dialog.dispose();
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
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
    let wallItems = [];
    let objectsByCategory =
      this._roomEngine?.getObjectsByCategory(RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) ?? [];
    for (let roomObject of objectsByCategory)
      if (roomObject.getType() === this._wallItemType) {
        wallItems.push(roomObject);
      }
    return wallItems;
  }
};
