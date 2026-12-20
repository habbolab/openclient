var BreedPetsResultView = class BreedPetsResultView {
  constructor(widget) {
    this._widget = widget;
  }
  static {
    __name(this, "BreedPetsResultView");
  }
  static ELEM_LIST = "element_list";
  static PREVIEW_LIST = "preview_list";
  static PREVIEW_BUTTONLIST = "preview_buttonlist";
  static ELEM_SEED1_ITEMLIST = "seed1_itemlist";
  static ELEM_SEED2_ITEMLIST = "seed2_itemlist";
  static ELEM_SEED1_BUTTONLIST = "seed1_buttonlist";
  static ELEM_SEED2_BUTTONLIST = "seed2_buttonlist";
  static ELEM_HEADER_CLOSE_BUTTON = "header_button_close";
  static ELEM_CLOSE_BUTTON = "close_button";
  static ELEM_SAVE_BUTTON = "save_button";
  static ELEM_PLACE_BUTTON1 = "place_button1";
  static ELEM_PLACE_BUTTON2 = "place_button2";
  static ELEM_PICK_BUTTON1 = "pick_button1";
  static ELEM_PICK_BUTTON2 = "pick_button2";
  static ELEM_PREVIEW_IMAGE = "preview_image";
  static ELEM_PREVIEW_IMAGE2 = "preview_image2";
  static ELEM_PREVIEW_IMAGE_REGION = "preview_image_region";
  static ELEM_PREVIEW_IMAGE_REGION2 = "preview_image_region2";
  static ELEM_BUTTON_LIST = "button_list";
  static ELEM_DESCRIPTION = "description";
  static ELEM_DESCRIPTION_SORRY = "description_sorry";
  static ELEM_INFO = "info";
  static ELEM_INFO_SORRY = "info_sorry";
  static ELEM_INFO_MUTATE1 = "info_mutate1";
  static ELEM_INFO_MUTATE2 = "info_mutate2";
  static ELEM_OK_BUTTON = "ok_button";
  _window = null;
  _previewerDisposed = false;
  _resultData = null;
  _resultData2 = null;
  _placingItemToRoom = false;
  get disposed() {
    return this._previewerDisposed;
  }
  dispose() {
    if (!this.disposed) {
      this._previewerDisposed = true;
      this._window?.dispose();
      this._window = null;
    }
  }
  open(resultData, resultData2) {
    this._resultData = resultData;
    this._resultData2 = resultData2;
    this.setWindowContent();
    this.show();
  }
  imageReady(imageId, bitmapData) {
    if (!this.disposed) {
      this.updatePreviewImage(
        bitmapData,
        imageId === 1 ? BreedPetsResultView.ELEM_PREVIEW_IMAGE2 : BreedPetsResultView.ELEM_PREVIEW_IMAGE,
      );
    }
  }
  imageFailed(imageId) {}
  close() {
    this._widget.removeBreedPetsResultView(this);
  }
  show() {
    this._placingItemToRoom = false;
    if (this._window != null) {
      this._window.visible = true;
    }
  }
  roomObjectRemoved(stuffId) {
    if (!(this._resultData == null || this._resultData2 == null)) {
      if (this._resultData.stuffId === stuffId || this._resultData2.stuffId === stuffId) {
        this.updatePlacingButtons();
        this.show();
      }
    }
  }
  roomObjectAdded(stuffId) {
    if (!(this._resultData == null || this._resultData2 == null)) {
      if (this._resultData.stuffId === stuffId || this._resultData2.stuffId === stuffId) {
        this.updatePlacingButtons();
        this.show();
      }
    }
  }
  updatePlacingButtons() {
    this.updateButtons(this._resultData, BreedPetsResultView.ELEM_PLACE_BUTTON1, BreedPetsResultView.ELEM_PICK_BUTTON1);
    this.updateButtons(
      this._resultData2,
      BreedPetsResultView.ELEM_PLACE_BUTTON2,
      BreedPetsResultView.ELEM_PICK_BUTTON2,
    );
    this.arrangeListItems();
  }
  setWindowContent() {
    if (this._resultData == null || this._resultData2 == null) return;
    let sessionDataManager = this._widget.handler?.container?.sessionDataManager ?? null;
    let floorItemData = sessionDataManager?.getFloorItemData(this._resultData.classId) ?? null;
    let floorItemData2 = sessionDataManager?.getFloorItemData(this._resultData2.classId) ?? null;
    this._widget.localization?.registerParameter(
      "breedpetsresult.widget.seed1.name",
      "name",
      floorItemData?.localizedName ?? "",
    );
    this._widget.localization?.registerParameter(
      "breedpetsresult.widget.seed2.name",
      "name",
      floorItemData2?.localizedName ?? "",
    );
    this._widget.localization?.registerParameter(
      "breedpetsresult.widget.seed1.description",
      "name",
      this._resultData.userName,
    );
    this._widget.localization?.registerParameter(
      "breedpetsresult.widget.seed2.description",
      "name",
      this._resultData2.userName,
    );
    this._widget.localization?.registerParameter(
      "breedpetsresult.widget.seed1.raritylevel",
      "level",
      this._resultData.rarityLevel.toString(),
    );
    this._widget.localization?.registerParameter(
      "breedpetsresult.widget.seed2.raritylevel",
      "level",
      this._resultData2.rarityLevel.toString(),
    );
    let userId = sessionDataManager?.userId ?? 0;
    let ownsFirstResult = this._resultData.userId === userId;
    let ownsSecondResult = this._resultData2.userId === userId;
    let ownsEither = ownsFirstResult || ownsSecondResult;
    if (!ownsEither) {
      let ownerName = this._resultData.userName !== "" ? this._resultData.userName : (this._resultData2.userName ?? "");
      this._widget.localization?.registerParameter("breedpetsresult.widget.text.sorry", "name", ownerName);
    }
    if (this._window == null) {
      let content = this._widget.assets?.getAssetByName("breed_pets_result_xml")?.content ?? null;
      this._window = content != null ? this._widget.windowManager?.buildFromXML(content) : null;
      if (this._window == null) return;
      this.addClickListener(BreedPetsResultView.ELEM_HEADER_CLOSE_BUTTON);
    }
    this._window.center();
    this._window.visible = true;
    this.enableElement(BreedPetsResultView.ELEM_SEED1_BUTTONLIST, false);
    this.enableElement(BreedPetsResultView.ELEM_SEED2_BUTTONLIST, false);
    this.enableElement(BreedPetsResultView.ELEM_PLACE_BUTTON1, false);
    this.enableElement(BreedPetsResultView.ELEM_PICK_BUTTON1, false);
    this.enableElement(BreedPetsResultView.ELEM_PLACE_BUTTON2, false);
    this.enableElement(BreedPetsResultView.ELEM_PICK_BUTTON2, false);
    this.enableElement(BreedPetsResultView.ELEM_CLOSE_BUTTON, false);
    if (ownsFirstResult) {
      this.enableElement(BreedPetsResultView.ELEM_PLACE_BUTTON1, true);
      this.enableElement(BreedPetsResultView.ELEM_SEED1_BUTTONLIST, true);
    }
    if (ownsSecondResult) {
      this.enableElement(BreedPetsResultView.ELEM_PLACE_BUTTON2, true);
      this.enableElement(BreedPetsResultView.ELEM_SEED2_BUTTONLIST, true);
    }
    if (ownsEither) {
      this.enableElement(BreedPetsResultView.PREVIEW_BUTTONLIST, true);
    }
    this.enableElement(BreedPetsResultView.ELEM_SEED2_ITEMLIST, true);
    if (this._resultData2.stuffId === -1) {
      this.enableElement(BreedPetsResultView.ELEM_SEED2_ITEMLIST, false);
    }
    this.enableElement(BreedPetsResultView.ELEM_DESCRIPTION, true);
    this.enableElement(BreedPetsResultView.ELEM_INFO, true);
    this.enableElement(BreedPetsResultView.ELEM_DESCRIPTION_SORRY, false);
    this.enableElement(BreedPetsResultView.ELEM_INFO, false);
    this.enableElement(BreedPetsResultView.ELEM_BUTTON_LIST, false);
    this.enableElement(BreedPetsResultView.ELEM_CLOSE_BUTTON, false);
    if (!ownsEither) {
      this.enableElement(BreedPetsResultView.PREVIEW_BUTTONLIST, false);
      this.enableElement(BreedPetsResultView.ELEM_DESCRIPTION, false);
      this.enableElement(BreedPetsResultView.ELEM_INFO, false);
      this.enableElement(BreedPetsResultView.ELEM_SAVE_BUTTON, false);
      this.enableElement(BreedPetsResultView.ELEM_PLACE_BUTTON1, false);
      this.enableElement(BreedPetsResultView.ELEM_PICK_BUTTON1, false);
      this.enableElement(BreedPetsResultView.ELEM_PLACE_BUTTON2, false);
      this.enableElement(BreedPetsResultView.ELEM_PICK_BUTTON2, false);
      this.enableElement(BreedPetsResultView.ELEM_BUTTON_LIST, true);
      this.enableElement(BreedPetsResultView.ELEM_DESCRIPTION_SORRY, true);
      this.enableElement(BreedPetsResultView.ELEM_INFO_SORRY, true);
      this.enableElement(BreedPetsResultView.ELEM_CLOSE_BUTTON, true);
    }
    this.enableElement(BreedPetsResultView.ELEM_INFO_MUTATE1, this._resultData.hasMutation);
    this.enableElement(BreedPetsResultView.ELEM_INFO_MUTATE2, this._resultData2.hasMutation);
    this.addClickListener(BreedPetsResultView.ELEM_SAVE_BUTTON);
    this.addClickListener(BreedPetsResultView.ELEM_CLOSE_BUTTON);
    this.addClickListener(BreedPetsResultView.ELEM_PLACE_BUTTON1);
    this.addClickListener(BreedPetsResultView.ELEM_PLACE_BUTTON2);
    this.addClickListener(BreedPetsResultView.ELEM_PICK_BUTTON1);
    this.addClickListener(BreedPetsResultView.ELEM_PICK_BUTTON2);
    this.addClickListener(BreedPetsResultView.ELEM_PREVIEW_IMAGE_REGION);
    this.addClickListener(BreedPetsResultView.ELEM_PREVIEW_IMAGE_REGION2);
    let firstPreviewImage = this.resolvePreviewImage(floorItemData?.id ?? 0);
    this.updatePreviewImage(firstPreviewImage ?? new BitmapData(10, 10), BreedPetsResultView.ELEM_PREVIEW_IMAGE);
    let secondPreviewImage = this.resolvePreviewImage(floorItemData2?.id ?? 0);
    this.updatePreviewImage(secondPreviewImage ?? new BitmapData(10, 10), BreedPetsResultView.ELEM_PREVIEW_IMAGE2);
    this.arrangeListItems();
    this._window.invalidate();
  }
  resolvePreviewImage(typeId) {
    return (
      (
        this._widget.handler?.container?.roomEngine?.getFurnitureImage(
          typeId,
          new Vector3d(90, 0, 0),
          64,
          this,
          0,
          null,
          -1,
          -1,
          null,
        ) ?? null
      )?.data ?? null
    );
  }
  arrangeListItems() {
    this.arrangeListItem(BreedPetsResultView.ELEM_SEED1_ITEMLIST);
    this.arrangeListItem(BreedPetsResultView.ELEM_SEED2_ITEMLIST);
    this.arrangeListItem(BreedPetsResultView.ELEM_SEED1_BUTTONLIST);
    this.arrangeListItem(BreedPetsResultView.ELEM_SEED2_BUTTONLIST);
    this.arrangeListItem(BreedPetsResultView.PREVIEW_BUTTONLIST);
    this.arrangeListItem(BreedPetsResultView.ELEM_BUTTON_LIST);
    this.arrangeListItem(BreedPetsResultView.PREVIEW_LIST);
    this.arrangeListItem(BreedPetsResultView.ELEM_LIST);
    this._window?.resizeToFitContent();
  }
  arrangeListItem(elementName) {
    this._window?.findChildByName(elementName)?.arrangeListItems();
  }
  updatePreviewImage(bitmapData, elementName) {
    if (this._window == null || bitmapData == null) return;
    let previewElement = this._window.findChildByName(elementName);
    if (previewElement == null) return;
    previewElement.bitmap = new BitmapData(previewElement.width, previewElement.height);
    let content = this._widget.assets?.getAssetByName("breed_pets_preview_bg_png")?.content;
    if (content != null) {
      previewElement.bitmap.copyPixels(content, content.rect, new FlashPoint(0, 0));
    }
    let flashPoint = new FlashPoint(
      (previewElement.width - bitmapData.width) / 2,
      (previewElement.height - bitmapData.height) / 2,
    );
    previewElement.bitmap.copyPixels(bitmapData, bitmapData.rect, flashPoint, null, null, true);
  }
  enableElement(elementName, visible) {
    let element = this._window?.findChildByName(elementName);
    if (element != null) {
      element.visible = visible;
    }
  }
  addClickListener(elementName) {
    this._window?.findChildByName(elementName)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  hide() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  onMouseClick = __name((event) => {
    if (!(this._resultData == null || this._resultData2 == null))
      switch (event.target?.name) {
        case BreedPetsResultView.ELEM_HEADER_CLOSE_BUTTON:
        case BreedPetsResultView.ELEM_CLOSE_BUTTON:
          this.close();
          break;
        case BreedPetsResultView.ELEM_PLACE_BUTTON1:
          this._placingItemToRoom = this.placeItemToRoom(this._resultData.stuffId);
          if (this._placingItemToRoom) {
            this.close();
          }
          break;
        case BreedPetsResultView.ELEM_PLACE_BUTTON2:
          this._placingItemToRoom = this.placeItemToRoom(this._resultData2.stuffId);
          if (this._placingItemToRoom) {
            this.close();
          }
          break;
        case BreedPetsResultView.ELEM_PICK_BUTTON1:
          this.pickItemFromRoom(this._resultData.stuffId);
          break;
        case BreedPetsResultView.ELEM_PICK_BUTTON2:
          this.pickItemFromRoom(this._resultData2.stuffId);
          break;
        case BreedPetsResultView.ELEM_PREVIEW_IMAGE_REGION:
          this.selectItemFromInventoryOrRoom(this._resultData.stuffId);
          break;
        case BreedPetsResultView.ELEM_PREVIEW_IMAGE_REGION2:
          this.selectItemFromInventoryOrRoom(this._resultData2.stuffId);
          break;
        case BreedPetsResultView.ELEM_OK_BUTTON:
        case BreedPetsResultView.ELEM_SAVE_BUTTON:
          this.hide();
          break;
      }
  }, "onMouseClick");
  selectItemFromInventoryOrRoom(stuffId) {
    if (this.findInventoryFloorItemById(stuffId) != null) {
      this._widget.handler?.container?.inventory?.toggleInventoryPage(InventoryCategory.FURNITURE);
      return true;
    }
    let roomObject = this.findRoomObject(stuffId);
    if (roomObject != null) {
      let roomId = this._widget.handler?.container?.roomSession?.roomId ?? 0;
      this._widget.handler?.container?.roomEngine?.selectRoomObject(
        roomId,
        roomObject.getId(),
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      );
      return true;
    }
    return false;
  }
  pickItemFromRoom(stuffId) {
    let roomObject = this.findRoomObject(stuffId);
    return roomObject != null
      ? (this._widget.handler?.container?.roomEngine?.modifyRoomObject(
          roomObject.getId(),
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
          RoomObjectOperationEnum.OBJECT_PICKUP,
        ),
        true)
      : false;
  }
  placeItemToRoom(stuffId) {
    let inventoryFloorItemById = this.findInventoryFloorItemById(stuffId);
    return this.requestSelectedFurniPlacement(inventoryFloorItemById);
  }
  findRoomObject(stuffId) {
    let roomId = this._widget.handler?.container?.roomSession?.roomId ?? 0;
    return (
      this._widget.handler?.container?.roomEngine?.getRoomObject(
        roomId,
        stuffId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      ) ?? null
    );
  }
  findInventoryFloorItemById(stuffId) {
    return (this._widget.handler?.container?.inventory ?? null)?.getFloorItemById(-stuffId) ?? null;
  }
  requestSelectedFurniPlacement(furnitureItem) {
    let inventory = this._widget.handler?.container?.inventory ?? null;
    return furnitureItem == null ||
      inventory == null ||
      furnitureItem.category === FurniCategory.FLOOR ||
      furnitureItem.category === FurniCategory.WALL_PAPER ||
      furnitureItem.category === FurniCategory.LANDSCAPE
      ? false
      : inventory.requestSelectedFurniToMover(furnitureItem);
  }
  updateButtons(breedPetsResultData, placeButtonName, pickButtonName) {
    if (this._window == null || breedPetsResultData == null) return;
    let userId = this._widget.handler?.container?.sessionDataManager?.userId ?? 0;
    let isOwnItem = breedPetsResultData.userId === userId;
    let isInInventory = false;
    let isInRoom = false;
    if (this.findRoomObject(breedPetsResultData.stuffId) != null) {
      isInRoom = true;
    }
    if (!isInRoom) {
      isInInventory = this.findInventoryFloorItemById(breedPetsResultData.stuffId) != null;
    }
    let placeButton = this._window.findChildByName(placeButtonName);
    let pickButton = this._window.findChildByName(pickButtonName);
    if (placeButton != null) {
      placeButton.visible = false;
      if (isOwnItem && (isInInventory || (!isInInventory && !isInRoom))) {
        placeButton.visible = true;
      }
    }
    if (pickButton != null) {
      pickButton.visible = false;
      if (isOwnItem && isInRoom) {
        pickButton.visible = true;
      }
    }
  }
};
