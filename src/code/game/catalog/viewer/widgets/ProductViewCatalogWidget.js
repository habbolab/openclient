var ProductViewCatalogWidget = class ProductViewCatalogWidget extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
    this._catalog = catalog;
  }
  static {
    __name(this, "ProductViewCatalogWidget");
  }
  static WALL_PAPER = 2;
  static FLOOR = 3;
  static LANDSCAPE = 4;
  static PREVIEW_DEFAULT_AVATAR_DIRECTION = 2;
  static PREVIEW_DEFAULT_HEAD_DIRECTION = 3;
  static PREVIEW_AVATAR_DIRECTION_COUNT = 8;
  static PREVIEW_MODE_NONE = 0;
  static PREVIEW_MODE_AVATAR = 1;
  static PREVIEW_MODE_FLOOR_FURNITURE = 2;
  static PREVIEW_MODE_WALL_ITEM = 3;
  static PREVIEW_ACTION_STAND = 0;
  static PREVIEW_ACTION_WALK = 1;
  static PREVIEW_ACTION_DANCE = 2;
  static PREVIEW_ACTION_SIT = 3;
  static PREVIEW_ACTION_LAY = 4;
  static PREVIEW_ACTION_WAVE = 5;
  static PREVIEW_ACTION_COUNT = 6;
  static PREVIEW_SIT_LOCATION = new Vector3d(2, 2, 0.55);
  static PREVIEW_LAY_LOCATION = new Vector3d(1, 1, 0.8);
  static PREVIEW_ZOOM_LEVEL_NORMAL = 1;
  static PREVIEW_ZOOM_LEVEL_CLOSE = 2;
  static PREVIEW_ZOOM_IN_CAMERA_OFFSET_Y = 41;
  static PREVIEW_ZOOM_MOVE_SPEED_DENOMINATOR = 9;
  static PREVIEW_ZOOM_SPEED_SLOW = 0.12;
  _dynDealBackground = null;
  _productName = null;
  _productDescription = null;
  _tradeableIcon = null;
  _recyclableIcon = null;
  _teaserImage = null;
  _roomCanvasContainer = null;
  _rotateAvatarLeftButton = null;
  _rotateAvatarRightButton = null;
  _togglePreviewMagicButton = null;
  _togglePreviewZoomButton = null;
  _productImageWidgetWindow = null;
  _productImageWidget = null;
  _roomCanvas = null;
  _roomCanvasSprite = null;
  _roomCanvasDisplayObject = null;
  _teaserImagePosition = new FlashPoint();
  _bundleGrid = null;
  _gridItemLayout = null;
  _effectSprites = [];
  _overrideStuffData = null;
  _previewProductEvent = null;
  _priceOnProductWindow = null;
  _showPriceOnProduct = true;
  _totalPriceWidgetInitialized = false;
  _roomCanvasEnabled = true;
  _offer = null;
  _mouseDownOnRoomCanvas = false;
  _previewMode = ProductViewCatalogWidget.PREVIEW_MODE_NONE;
  _canRotateFloorFurniture = false;
  _previewAvatarDirection = ProductViewCatalogWidget.PREVIEW_DEFAULT_AVATAR_DIRECTION;
  _previewAvatarHeadDirection = ProductViewCatalogWidget.PREVIEW_DEFAULT_HEAD_DIRECTION;
  _previewAvatarAction = ProductViewCatalogWidget.PREVIEW_ACTION_STAND;
  _previewZoomLevel = ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_NORMAL;
  _previewZoomAnimationProgress = 0;
  _previewZoomAnimationTargetProgress = 0;
  _previewZoomAnimationDistance = 0;
  _previewZoomAnimationSpeed = 0;
  _previewZoomAnimationStarting = false;
  dispose() {
    if (!this.disposed) {
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.ROOM_CHANGED, this.onRoomChanged);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SET_PREVIEWER_STUFFDATA, this.onStuffDataSet);
      this.events?.removeEventListener?.(CatalogWidgetSpinnerEvent.VALUE_CHANGED, this.onSpinnerEvent);
      this.events?.removeEventListener?.(
        CatalogWidgetEventEnum.TOTAL_PRICE_WIDGET_INITIALIZED,
        this.onTotalPriceWidgetInitialized,
      );
      HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onProductHabbiconAssetsLoaded);
      this._rotateAvatarLeftButton?.removeEventListener(WindowMouseEvent.CLICK, this.onRotateAvatarLeft);
      this._rotateAvatarRightButton?.removeEventListener(WindowMouseEvent.CLICK, this.onRotateAvatarRight);
      this._togglePreviewMagicButton?.removeEventListener(WindowMouseEvent.CLICK, this.onTogglePreviewMagic);
      this._togglePreviewZoomButton?.removeEventListener(WindowMouseEvent.CLICK, this.onTogglePreviewZoom);
      this.setFloorFurnitureRotationAvailabilityMonitorEnabled(false);
      this.stopPreviewZoomAnimation();
      this.removeEffectSprites();
      this._dynDealBackground = null;
      this._productName = null;
      this._productDescription = null;
      this._tradeableIcon = null;
      this._recyclableIcon = null;
      this._teaserImage = null;
      this._roomCanvasContainer = null;
      this._rotateAvatarLeftButton = null;
      this._rotateAvatarRightButton = null;
      this._togglePreviewMagicButton = null;
      this._togglePreviewZoomButton = null;
      this._productImageWidgetWindow = null;
      this._productImageWidget = null;
      this._roomCanvas = null;
      this._roomCanvasSprite = null;
      this._roomCanvasDisplayObject = null;
      this._bundleGrid = null;
      this._gridItemLayout = null;
      this._overrideStuffData = null;
      this._previewProductEvent = null;
      this._priceOnProductWindow = null;
      this._catalog = null;
      this._offer = null;
      super.dispose();
    }
  }
  init() {
    if (!super.init()) return false;
    this.attachWidgetView(CatalogWidgetEnum.PRODUCT_VIEW);
    if (!this._isEmbedded && this._window?.getChildAt(0) != null) {
      let firstChild = this._window.getChildAt(0);
      firstChild.width = this._window.width;
      firstChild.height = this._window.height;
    }
    this._roomCanvasEnabled = this._window?.tags.indexOf("NO_ROOM_CANVAS") === -1;
    this._productName = this._window?.findChildByName("ctlg_product_name") ?? null;
    this._productDescription = this._window?.findChildByName("ctlg_description") ?? null;
    this._tradeableIcon = this._window?.findChildByName("tradeable_icon");
    if (this._tradeableIcon != null) {
      this._tradeableIcon.visible = false;
    }
    this._recyclableIcon = this._window?.findChildByName("recyclable_icon");
    if (this._recyclableIcon != null) {
      this._recyclableIcon.visible = false;
    }
    this._teaserImage = this._window?.findChildByName("ctlg_teaserimg_1");
    this._roomCanvasContainer = this._window?.findChildByName("room_canvas_container");
    this._productImageWidgetWindow = this._window?.findChildByName("product_image_widget");
    this._bundleGrid = this._window?.findChildByName("bundleGrid");
    if (this._productName != null) {
      this._productName.caption = "";
      let productName = this._productName;
      if (productName != null) {
        productName.textColor = 0;
      }
    }
    if (this._productDescription != null) {
      this._productDescription.caption = "";
      let productDescription = this._productDescription;
      if (productDescription != null) {
        productDescription.textColor = 0;
      }
    }
    if (this._teaserImage != null) {
      this._teaserImagePosition = new FlashPoint(this._teaserImage.x, this._teaserImage.y);
    }
    if (this._roomCanvasContainer != null) {
      this._roomCanvasContainer.visible = false;
      this._roomCanvas = this._roomCanvasContainer.findChildByName("room_canvas");
      if (this._roomCanvas != null && this._catalog?.roomPreviewer != null) {
        this._roomCanvasContainer.procedure = this.roomCanvasContainerProcedure;
        this.refreshRoomCanvasBinding(true);
      } else {
        this._roomCanvasContainer = null;
        this._roomCanvas = null;
      }
    }
    this._rotateAvatarLeftButton = this._window?.findChildByName("rotate_avatar_left") ?? null;
    if (this._rotateAvatarLeftButton != null) {
      this._rotateAvatarLeftButton.visible = false;
      this._rotateAvatarLeftButton.addEventListener(WindowMouseEvent.CLICK, this.onRotateAvatarLeft);
    }
    this._rotateAvatarRightButton = this._window?.findChildByName("rotate_avatar_right") ?? null;
    if (this._rotateAvatarRightButton != null) {
      this._rotateAvatarRightButton.visible = false;
      this._rotateAvatarRightButton.addEventListener(WindowMouseEvent.CLICK, this.onRotateAvatarRight);
    }
    this._togglePreviewMagicButton = this._window?.findChildByName("toggle_preview_magic") ?? null;
    if (this._togglePreviewMagicButton != null) {
      this._togglePreviewMagicButton.visible = false;
      this._togglePreviewMagicButton.addEventListener(WindowMouseEvent.CLICK, this.onTogglePreviewMagic);
    }
    this._togglePreviewZoomButton = this._window?.findChildByName("toggle_preview_zoom") ?? null;
    if (this._togglePreviewZoomButton != null) {
      this._togglePreviewZoomButton.visible = false;
      this._togglePreviewZoomButton.addEventListener(WindowMouseEvent.CLICK, this.onTogglePreviewZoom);
    }
    if (this._productImageWidgetWindow != null) {
      this._productImageWidget = this._productImageWidgetWindow.widget;
      this._productImageWidgetWindow.visible = false;
    }
    let gridItem = this._catalog?.assets.getAssetByName("gridItem");
    this._gridItemLayout = gridItem?.content ?? null;
    let ctlgDyndealBackground = this._catalog?.assets.getAssetByName("ctlg_dyndeal_background");
    this._dynDealBackground = ctlgDyndealBackground?.content?.clone() ?? null;
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.ROOM_CHANGED, this.onRoomChanged);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SET_PREVIEWER_STUFFDATA, this.onStuffDataSet);
    this.events?.addEventListener?.(CatalogWidgetSpinnerEvent.VALUE_CHANGED, this.onSpinnerEvent);
    this.events?.addEventListener?.(
      CatalogWidgetEventEnum.TOTAL_PRICE_WIDGET_INITIALIZED,
      this.onTotalPriceWidgetInitialized,
    );
    return true;
  }
  imageReady(callbackId, bitmapData) {
    if (!(this.disposed || this.page?.offers == null)) {
      for (let offer of this.page.offers)
        if (offer.previewCallbackId === callbackId) {
          this.setPreviewImage(bitmapData, true);
          offer.previewCallbackId = 0;
          break;
        }
    }
  }
  imageFailed(callbackId) {}
  closed() {
    if (this._catalog?.roomPreviewer != null) {
      this._catalog.roomPreviewer.disableUpdate = true;
    }
    this.setPreviewMode(ProductViewCatalogWidget.PREVIEW_MODE_NONE);
  }
  onDragAndDropDone(placed, userName) {}
  refreshRoomCanvasBinding(resetRoom = false) {
    if (this._roomCanvas == null) return;
    let roomPreviewer = this._catalog?.roomPreviewer ?? null;
    if (roomPreviewer == null) return;
    roomPreviewer.disableUpdate = false;
    if (resetRoom) {
      roomPreviewer.reset(false);
    }
    let roomCanvas = roomPreviewer.getRoomCanvas(this._roomCanvas.width, this._roomCanvas.height);
    if (roomCanvas != null) {
      this.bindRoomCanvasDisplayObject(roomCanvas);
      this.applyRoomCanvasZoom();
    }
  }
  bindRoomCanvasDisplayObject(roomCanvasDisplayObject) {
    if (!(this._roomCanvas == null || roomCanvasDisplayObject == null)) {
      if (this._roomCanvasSprite == null) {
        this._roomCanvasSprite = new FlashSprite();
        this._roomCanvasSprite.mouseEnabled = false;
        this._roomCanvasSprite.mouseChildren = false;
        this._roomCanvas.setDisplayObject(this._roomCanvasSprite);
        if (this._previewZoomAnimationProgress !== this._previewZoomAnimationTargetProgress) {
          this.startPreviewZoomAnimation();
        }
        this.setFloorFurnitureRotationAvailabilityMonitorEnabled(
          this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE,
        );
      }
      this._roomCanvasSprite.scrollRect = new FlashRectangle(0, 0, this._roomCanvas.width, this._roomCanvas.height);
      if (
        this._roomCanvasDisplayObject !== roomCanvasDisplayObject ||
        roomCanvasDisplayObject.parent !== this._roomCanvasSprite
      ) {
        if (this._roomCanvasDisplayObject != null && this._roomCanvasDisplayObject.parent === this._roomCanvasSprite) {
          this._roomCanvasSprite.removeChild(this._roomCanvasDisplayObject);
        }
        if (roomCanvasDisplayObject.parent != null) {
          roomCanvasDisplayObject.parent.removeChild(roomCanvasDisplayObject);
        }
        this._roomCanvasSprite.addChild(roomCanvasDisplayObject);
        this._roomCanvasDisplayObject = roomCanvasDisplayObject;
      }
    }
  }
  onRoomChanged = __name((event) => {
    this.refreshRoomCanvasBinding();
    if (this._previewProductEvent != null) {
      this.onPreviewProduct(this._previewProductEvent);
    }
  }, "onRoomChanged");
  onRotateAvatarLeft = __name((event) => {
    this.rotateCurrentPreview(1);
    event.stopPropagation();
  }, "onRotateAvatarLeft");
  onRotateAvatarRight = __name((event) => {
    this.rotateCurrentPreview(-1);
    event.stopPropagation();
  }, "onRotateAvatarRight");
  onTogglePreviewMagic = __name((event) => {
    this.cyclePreviewAvatarAction();
    event.stopPropagation();
  }, "onTogglePreviewMagic");
  onTogglePreviewZoom = __name((event) => {
    this.togglePreviewZoom();
    event.stopPropagation();
  }, "onTogglePreviewZoom");
  roomCanvasContainerProcedure = __name((event, window) => {
    switch (event.type) {
      case WindowMouseEvent.CLICK:
        this._catalog?.roomPreviewer?.changeRoomObjectState();
        break;
      case WindowMouseEvent.UP:
      case WindowMouseEvent.OVER:
        this._mouseDownOnRoomCanvas = false;
        break;
      case WindowMouseEvent.DOWN:
        this._mouseDownOnRoomCanvas = true;
        break;
      case WindowMouseEvent.OUT:
        if (this._mouseDownOnRoomCanvas && this._offer != null && this._catalog?.isDraggable(this._offer)) {
          let offer = this._offer;
          this._catalog.requestSelectedItemToMover(this, offer);
        }
        this._mouseDownOnRoomCanvas = false;
        break;
    }
  }, "roomCanvasContainerProcedure");
  _rdce9acb0854ff8() {
    if (this._productName == null || this._offer == null) return;
    let localizationName = this._offer.localizationName;
    if (this._productName.caption !== localizationName) {
      this._productName.caption = localizationName;
      if (this._productDescription != null) {
        this._productDescription.y = this._productName.y + this._productName.height;
      }
    }
  }
  onPreviewProduct = __name((previewProductEvent) => {
    let previewMode = ProductViewCatalogWidget.PREVIEW_MODE_NONE;
    let rotationAvailable = false;
    if (previewProductEvent == null) return;
    this._previewProductEvent = previewProductEvent;
    this.removeEffectSprites();
    this._offer = previewProductEvent.offer;
    if (this._bundleGrid != null) {
      this._bundleGrid.visible = false;
      this._bundleGrid.destroyGridItems();
    }
    if (this._productName != null) {
      this._productName.caption = previewProductEvent.offer.localizationName;
    }
    if (this._productDescription != null) {
      this._productDescription.caption = previewProductEvent.offer.localizationDescription;
      this._productDescription.y =
        this._productName != null ? this._productName.y + this._productName.height : this._productDescription.y;
    }
    this.updateAvailabilityIndicators(previewProductEvent.offer);
    if (
      this._catalog?.multiplePurchaseEnabled &&
      previewProductEvent.offer.bundlePurchaseAllowed &&
      this._totalPriceWidgetInitialized
    ) {
      this.setSpinnerToBundleRuleset();
      this._showPriceOnProduct = false;
      this.setBundleInfoWidgetToOffer(previewProductEvent.offer);
    } else {
      this.events?.dispatchEvent?.(new CatalogWidgetSpinnerEvent(CatalogWidgetSpinnerEvent.HIDE));
      this.events?.dispatchEvent?.(
        new CatalogWidgetBundleDisplayExtraInfoEvent(CatalogWidgetBundleDisplayExtraInfoEvent.HIDE),
      );
      this._showPriceOnProduct = true;
    }
    if (this._showPriceOnProduct && this._catalog?.utils != null && this._window != null) {
      this._priceOnProductWindow = this._catalog.utils.showPriceOnProduct(
        previewProductEvent.offer,
        this._window,
        this._priceOnProductWindow,
        this._teaserImage,
        -6,
        false,
        6,
        this.page?.acceptSeasonCurrencyAsCredits ?? false,
        this.page?.acceptSeasonCurrencyAsCredits ?? false,
      );
    } else {
      if (this._priceOnProductWindow != null && this._window != null) {
        this._window.removeChild(this._priceOnProductWindow);
        this._priceOnProductWindow.dispose();
        this._priceOnProductWindow = null;
      }
    }
    if (this._catalog?.utils != null && this._window != null) {
      if (previewProductEvent.offer.badgeCode != null && previewProductEvent.offer.badgeCode !== "") {
        this._catalog.utils.showExtraOnProduct(
          ProductCategoryEnum.BADGE,
          previewProductEvent.offer.badgeCode,
          this._window,
          6,
          44,
          false,
          false,
        );
      } else {
        if (
          previewProductEvent.offer.extraChatStyleCode != null &&
          previewProductEvent.offer.extraChatStyleCode !== ""
        ) {
          this._catalog.utils.showExtraOnProduct(
            ProductCategoryEnum.CHAT_STYLE,
            previewProductEvent.offer.extraChatStyleCode,
            this._window,
            6,
            44,
            false,
            false,
          );
        } else {
          if (ProductViewCatalogWidget.ninjaEffectBundled(previewProductEvent)) {
            this._catalog.utils.showAssetImageAsBadgeOnProduct(
              "catalogue_effects_ninja",
              this._window,
              6,
              44,
              true,
              false,
            );
          } else {
            this._catalog.utils.hideExtraFromProduct(this._window);
          }
        }
      }
    }
    if (this._productImageWidgetWindow != null) {
      this._productImageWidgetWindow.visible = false;
    }
    if (ProductImageConfiguration.hasProductImage(previewProductEvent.offer.localizationId)) {
      this.setPreviewFromAsset(ProductImageConfiguration.PRODUCT_IMAGES[previewProductEvent.offer.localizationId]);
      if (this._roomCanvasContainer != null) {
        this._roomCanvasContainer.visible = false;
      }
    } else {
      ({ previewMode, rotationAvailable } = this.getOfferPreview(previewProductEvent.offer));
    }
    this.setPreviewMode(previewMode, rotationAvailable);
    let isRoomCanvasVisible =
      this._roomCanvasEnabled && this._roomCanvas != null && this._roomCanvasContainer?.visible === true;
    if (this._productName) {
      this._productName.textColor = isRoomCanvasVisible ? 4294967295 : 4278190080;
    }
    if (this._productDescription) {
      this._productDescription.textColor = isRoomCanvasVisible ? 4294967295 : 4278190080;
    }
    this._window?.invalidate();
  }, "onPreviewProduct");
  getOfferPreview(offer) {
    let image = null;
    let offset = null;
    let previewMode = ProductViewCatalogWidget.PREVIEW_MODE_NONE;
    let rotationAvailable = false;
    switch (offer.pricingModel) {
      case Offer.PRICING_MODEL_BUNDLE:
        image = this._dynDealBackground?.clone() ?? null;
        if (this._bundleGrid != null) {
          this._bundleGrid.visible = true;
          let productContainer = offer.productContainer;
          if (productContainer != null && this._gridItemLayout != null) {
            productContainer.populateItemGrid(this._bundleGrid, this._gridItemLayout);
            this._bundleGrid.scrollV = 0;
          }
        }
        if (this._roomCanvasContainer != null) {
          this._roomCanvasContainer.visible = false;
        }
        break;
      case Offer.PRICING_MODEL_SINGLE:
      case Offer.PRICING_MODEL_MULTI:
      case Offer.PRICING_MODEL_FURNI:
        ({ image, offset, previewMode, rotationAvailable } = this.getProductPreview(offer.product, offer));
        break;
      default:
        break;
    }
    this.setPreviewImage(image, image != null, offset);
    return { previewMode, rotationAvailable };
  }
  getProductPreview(product, offer) {
    let imageResult = null;
    let previewMode = ProductViewCatalogWidget.PREVIEW_MODE_NONE;
    let rotationAvailable = false;
    if (product == null) return { image: null, offset: null, previewMode, rotationAvailable };
    let roomPreviewer = this._catalog?.roomPreviewer ?? null;
    switch (
      (this._roomCanvasContainer != null &&
        this._roomCanvasEnabled &&
        (this._roomCanvasContainer.visible =
          product.productType === ProductTypeEnum.PRODUCT_TYPE_STUFF ||
          product.productType === ProductTypeEnum.PRODUCT_TYPE_ITEM ||
          product.productType === ProductTypeEnum.PRODUCT_TYPE_EFFECT),
      product.productType)
    ) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        if (roomPreviewer != null && this._roomCanvas != null) {
          roomPreviewer.addViewOffset.y = product.isUniqueLimitedItem ? -15 : 0;
          roomPreviewer.disableUpdate = false;
          if (product.furnitureData == null) break;
          if (
            product.furnitureData?.category === FurniCategory.FIGURE_PURCHASABLE_SET &&
            this._catalog?.avatarRenderManager_ != null &&
            this._catalog.sessionDataManager != null
          ) {
            let floorItemData = this._catalog.sessionDataManager.getFloorItemData(product.furnitureData.id);
            let figureSetIds = [];
            for (let figureSetText of floorItemData?.customParams.split(",") ?? []) {
              let figureSetId = Number.parseInt(figureSetText, 10);
              if (!Number.isNaN(figureSetId)) {
                if (
                  this._catalog.avatarRenderManager_.isValidFigureSetForGender(
                    figureSetId,
                    this._catalog.sessionDataManager.gender,
                  )
                ) {
                  figureSetIds.push(figureSetId);
                }
              }
            }
            let figureStringWithFigureIds = this._catalog.avatarRenderManager_.getFigureStringWithFigureIds(
              this._catalog.sessionDataManager.figure,
              this._catalog.sessionDataManager.gender,
              figureSetIds,
            );
            roomPreviewer.addAvatarIntoRoom(figureStringWithFigureIds, 0);
            this.applyPreviewAvatarDirection(roomPreviewer);
            this.applyPreviewAvatarAction(roomPreviewer);
            previewMode = ProductViewCatalogWidget.PREVIEW_MODE_AVATAR;
          } else {
            roomPreviewer.addFurnitureIntoRoom(product.productClassId, new Vector3d(90, 0, 0), this._overrideStuffData);
            previewMode = ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE;
            rotationAvailable = roomPreviewer.canRotatePreviewFurniture();
          }
        } else {
          imageResult =
            this.page?.viewer.roomEngine?.getFurnitureImage(
              product.productClassId,
              new Vector3d(90, 0, 0),
              64,
              this,
              0,
              product.extraParam,
              -1,
              -1,
              this._overrideStuffData,
            ) ?? null;
          offer.previewCallbackId = imageResult?.id ?? 0;
        }
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        if (
          roomPreviewer != null &&
          this._roomCanvas != null &&
          product.furnitureData != null &&
          [
            ProductViewCatalogWidget.WALL_PAPER,
            ProductViewCatalogWidget.FLOOR,
            ProductViewCatalogWidget.LANDSCAPE,
          ].indexOf(product.furnitureData.category) !== -1
        ) {
          let activeRoomId = this._catalog?.roomEngine?.activeRoomId ?? 0;
          let roomStringValue =
            this._catalog?.roomEngine?.getRoomStringValue(activeRoomId, RoomObjectVariableEnum.ROOM_WALL_TYPE) || "101";
          let roomFloorType =
            this._catalog?.roomEngine?.getRoomStringValue(activeRoomId, RoomObjectVariableEnum.ROOM_FLOOR_TYPE) ||
            "101";
          let roomLandscapeType =
            this._catalog?.roomEngine?.getRoomStringValue(activeRoomId, RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE) ||
            "1.1";
          let floorType =
            product.furnitureData.category === ProductViewCatalogWidget.FLOOR ? product.extraParam : roomFloorType;
          let wallType =
            product.furnitureData.category === ProductViewCatalogWidget.WALL_PAPER
              ? product.extraParam
              : roomStringValue;
          let landscapeType =
            product.furnitureData.category === ProductViewCatalogWidget.LANDSCAPE
              ? product.extraParam
              : roomLandscapeType;
          roomPreviewer.updateRoomWallsAndFloorVisibility(true, true);
          roomPreviewer.updateObjectRoom(floorType, wallType, landscapeType);
          if (product.furnitureData.category === ProductViewCatalogWidget.LANDSCAPE) {
            let furnitureDataByName =
              this._catalog?.getFurnitureDataByName("window_double_default", ProductTypeEnum.PRODUCT_TYPE_ITEM) ?? null;
            if (furnitureDataByName != null) {
              roomPreviewer.addWallItemIntoRoom(
                furnitureDataByName.id,
                new Vector3d(90, 0, 0),
                furnitureDataByName.customParams,
              );
            }
          }
        } else if (roomPreviewer != null && this._roomCanvas != null) {
          roomPreviewer.disableUpdate = false;
          roomPreviewer.addWallItemIntoRoom(product.productClassId, new Vector3d(90, 0, 0), product.extraParam);
          previewMode = roomPreviewer.hasPreviewWallItem()
            ? ProductViewCatalogWidget.PREVIEW_MODE_WALL_ITEM
            : ProductViewCatalogWidget.PREVIEW_MODE_NONE;
        } else {
          imageResult =
            this.page?.viewer.roomEngine?.getWallItemImage(
              product.productClassId,
              new Vector3d(90, 0, 0),
              64,
              this,
              0,
              product.extraParam,
            ) ?? null;
          offer.previewCallbackId = imageResult?.id ?? 0;
        }
        break;
      case ProductTypeEnum.PRODUCT_TYPE_RENTABLE_BOT: {
        let avatarImage =
          this._catalog?.avatarRenderManager_?.createAvatarImage(product.extraParam, AvatarScaleType.LARGE, null) ??
          null;
        if (avatarImage != null) {
          avatarImage.appendAction(AvatarAction.GESTURE, AvatarAction.GESTURE_SMILE);
          avatarImage.setDirection(AvatarSetType.FULL, 4);
          avatarImage.setDirection(AvatarSetType.HEAD, 3);
          let croppedImage = avatarImage.getCroppedImage(AvatarSetType.FULL);
          avatarImage.dispose();
          return { image: croppedImage, offset: null, previewMode, rotationAvailable };
        }
        break;
      }
      case ProductTypeEnum.PRODUCT_TYPE_EFFECT:
        if (roomPreviewer != null && this._roomCanvas != null) {
          roomPreviewer.disableUpdate = false;
          roomPreviewer.addAvatarIntoRoom(this._catalog?.sessionDataManager?.figure ?? "", product.productClassId);
          this.applyPreviewAvatarDirection(roomPreviewer);
          this.applyPreviewAvatarAction(roomPreviewer);
          previewMode = ProductViewCatalogWidget.PREVIEW_MODE_AVATAR;
          break;
        }
        return { ...this.getEffectPreviewImage(product.productClassId), previewMode, rotationAvailable };
      case ProductTypeEnum.PRODUCT_TYPE_CLUB:
        break;
      case ProductTypeEnum.PRODUCT_TYPE_HABBICON: {
        let habbiconImage = this.getHabbiconPreviewBitmap(product.extraParam);
        if (habbiconImage == null) {
          HabbiconAssetManager.addEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onProductHabbiconAssetsLoaded);
          habbiconImage = new BitmapData(40, 40, false, 9408399);
        }
        return { image: habbiconImage, offset: null, previewMode, rotationAvailable };
      }
      default:
        if (
          ProductDisplayWrapper.isSupported(product.productType) &&
          this._productImageWidgetWindow != null &&
          this._productImageWidget != null
        ) {
          this._productImageWidgetWindow.visible = true;
          this._productImageWidget.productInfo = new ProductDisplayWrapper(product);
          if (this._roomCanvasContainer != null) {
            this._roomCanvasContainer.visible = false;
          }
          // patch 017-chat-style-preview-once
          imageResult = { data: null };
          // end patch 017-chat-style-preview-once
        }
        break;
    }
    return imageResult != null
      ? { image: imageResult.data, offset: null, previewMode, rotationAvailable }
      : {
          image: product.initIcon(offer.productContainer ?? {}, this, null, offer, null, this._overrideStuffData),
          offset: null,
          previewMode,
          rotationAvailable,
        };
  }
  rotateCurrentPreview(direction) {
    let roomPreviewer = this._catalog?.roomPreviewer ?? null;
    if (roomPreviewer != null)
      switch (this._previewMode) {
        case ProductViewCatalogWidget.PREVIEW_MODE_AVATAR:
          this.rotatePreviewAvatar(direction, roomPreviewer);
          break;
        case ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE:
          roomPreviewer.rotatePreviewFurniture(direction > 0);
          break;
        case ProductViewCatalogWidget.PREVIEW_MODE_WALL_ITEM:
          roomPreviewer.rotatePreviewWallItem();
          break;
      }
  }
  rotatePreviewAvatar(directionDelta, roomPreviewer) {
    if (!(this._previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_AVATAR || roomPreviewer == null)) {
      if (
        this._previewAvatarAction === ProductViewCatalogWidget.PREVIEW_ACTION_SIT &&
        this.isDiagonalAvatarDirection(this._previewAvatarDirection + directionDelta)
      ) {
        directionDelta *= 2;
      } else {
        if (
          this._previewAvatarAction === ProductViewCatalogWidget.PREVIEW_ACTION_LAY &&
          !this.isValidLayingDirection(this._previewAvatarDirection + directionDelta)
        ) {
          if (this._previewAvatarDirection === 0) {
            directionDelta = 2;
          } else {
            directionDelta = -this._previewAvatarDirection;
          }
        }
      }
      this._previewAvatarDirection = this.normalizeAvatarDirection(this._previewAvatarDirection + directionDelta);
      this._previewAvatarHeadDirection = this._previewAvatarDirection;
      this.applyPreviewAvatarDirection(roomPreviewer);
    }
  }
  cyclePreviewAvatarAction() {
    let roomPreviewer = this._catalog?.roomPreviewer ?? null;
    if (!(this._previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_AVATAR || roomPreviewer == null)) {
      this._previewAvatarAction = this.getNextPreviewAvatarAction(this._previewAvatarAction);
      this.applyPreviewAvatarAction(roomPreviewer);
    }
  }
  togglePreviewZoom() {
    if (this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_AVATAR) {
      this._previewZoomLevel =
        this._previewZoomLevel === ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_NORMAL
          ? ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_CLOSE
          : ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_NORMAL;
      this.animatePreviewZoomToSelection();
      this.updatePreviewControls();
    }
  }
  applyPreviewAvatarDirection(roomPreviewer) {
    if (roomPreviewer != null) {
      roomPreviewer.updateAvatarDirectionAndLocation(
        this._previewAvatarDirection,
        this._previewAvatarHeadDirection,
        this.getPreviewAvatarLocation(),
      );
      roomPreviewer.updatePreviewRoomView(true);
      roomPreviewer.updateRoomEngine();
    }
  }
  setPreviewMode(requestedMode, rotationAvailable = false) {
    let previewMode = requestedMode;
    if (!this._roomCanvasEnabled || this._roomCanvasContainer == null || !this._roomCanvasContainer.visible) {
      previewMode = ProductViewCatalogWidget.PREVIEW_MODE_NONE;
    }
    if (
      this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_AVATAR &&
      previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_AVATAR
    ) {
      this.resetPreviewAvatarDirection();
      this.resetPreviewAvatarAction();
      this.resetPreviewZoom();
      this.setPreviewZoomAnimationTarget(0, true);
    }
    if (
      this._previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_AVATAR &&
      previewMode === ProductViewCatalogWidget.PREVIEW_MODE_AVATAR
    ) {
      this._previewZoomLevel = ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_CLOSE;
      this.setPreviewZoomAnimationTarget(1, true);
    }
    this._previewMode = previewMode;
    this._canRotateFloorFurniture =
      this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE && rotationAvailable;
    this.setFloorFurnitureRotationAvailabilityMonitorEnabled(
      this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE,
    );
    if (
      this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_AVATAR &&
      this._previewZoomAnimationProgress !== this._previewZoomAnimationTargetProgress
    ) {
      this.animatePreviewZoomToSelection();
    }
    this.updatePreviewControls();
  }
  setFloorFurnitureRotationAvailabilityMonitorEnabled(enabled) {
    if (this._roomCanvasSprite != null) {
      if (enabled) {
        if (!this._roomCanvasSprite.hasEventListener(FlashEvent.ENTER_FRAME)) {
          this._roomCanvasSprite.addEventListener(
            FlashEvent.ENTER_FRAME,
            this.onFloorFurnitureRotationAvailabilityFrame,
          );
        }
      } else {
        this._roomCanvasSprite.removeEventListener(
          FlashEvent.ENTER_FRAME,
          this.onFloorFurnitureRotationAvailabilityFrame,
        );
      }
    }
  }
  onFloorFurnitureRotationAvailabilityFrame = __name((event) => {
    let roomPreviewer = this._catalog?.roomPreviewer ?? null;
    if (this._previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE || roomPreviewer == null) {
      this.setFloorFurnitureRotationAvailabilityMonitorEnabled(false);
      return;
    }
    let canRotate = roomPreviewer.canRotatePreviewFurniture();
    if (this._canRotateFloorFurniture !== canRotate) {
      this._canRotateFloorFurniture = canRotate;
      this.updatePreviewControls();
    }
  }, "onFloorFurnitureRotationAvailabilityFrame");
  updatePreviewControls() {
    let isAvatarMode = this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_AVATAR;
    let hasPreview = this._previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_NONE;
    let canRotate =
      hasPreview &&
      (this._previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE || this._canRotateFloorFurniture);
    this.setPreviewButtonState(this._rotateAvatarLeftButton, hasPreview, canRotate);
    this.setPreviewButtonState(this._rotateAvatarRightButton, hasPreview, canRotate);
    this.setPreviewButtonState(this._togglePreviewMagicButton, isAvatarMode, isAvatarMode);
    this.setPreviewButtonState(this._togglePreviewZoomButton, isAvatarMode, isAvatarMode);
  }
  setPreviewButtonState(windowModel, visible, enabled) {
    if (windowModel != null) {
      windowModel.visible = visible;
      if (enabled) {
        windowModel.enable();
      } else {
        windowModel.disable();
      }
    }
  }
  resetPreviewAvatarDirection() {
    this._previewAvatarDirection = ProductViewCatalogWidget.PREVIEW_DEFAULT_AVATAR_DIRECTION;
    this._previewAvatarHeadDirection = ProductViewCatalogWidget.PREVIEW_DEFAULT_HEAD_DIRECTION;
  }
  resetPreviewAvatarAction() {
    this._previewAvatarAction = ProductViewCatalogWidget.PREVIEW_ACTION_STAND;
  }
  getPreviewAvatarLocation() {
    switch (this._previewAvatarAction) {
      case ProductViewCatalogWidget.PREVIEW_ACTION_SIT:
        return ProductViewCatalogWidget.PREVIEW_SIT_LOCATION;
      case ProductViewCatalogWidget.PREVIEW_ACTION_LAY:
        return ProductViewCatalogWidget.PREVIEW_LAY_LOCATION;
      default:
        return null;
    }
  }
  applyPreviewAvatarAction(roomPreviewer) {
    if (roomPreviewer != null) {
      switch (
        (roomPreviewer.updateObjectUserAction(RoomObjectVariableEnum.AVATAR_DANCE, 0),
        roomPreviewer.updateObjectUserAction(RoomObjectVariableEnum.AVATAR_EXPRESSION, 0),
        this._previewAvatarAction)
      ) {
        case ProductViewCatalogWidget.PREVIEW_ACTION_WALK:
          roomPreviewer.updateUserPosture(AvatarAction.POSTURE_WALK);
          break;
        case ProductViewCatalogWidget.PREVIEW_ACTION_DANCE:
          roomPreviewer.updateUserPosture(AvatarAction.POSTURE_STAND);
          roomPreviewer.updateObjectUserAction(RoomObjectVariableEnum.AVATAR_DANCE, 1);
          break;
        case ProductViewCatalogWidget.PREVIEW_ACTION_SIT:
          roomPreviewer.updateUserPosture(AvatarAction.POSTURE_SIT);
          break;
        case ProductViewCatalogWidget.PREVIEW_ACTION_LAY:
          roomPreviewer.updateUserPosture(AvatarAction.POSTURE_LAY);
          break;
        case ProductViewCatalogWidget.PREVIEW_ACTION_WAVE:
          roomPreviewer.updateUserPosture(AvatarAction.POSTURE_STAND);
          roomPreviewer.updateObjectUserAction(
            RoomObjectVariableEnum.AVATAR_EXPRESSION,
            AvatarAction.getExpressionId(AvatarAction.EXPRESSION_WAVE),
          );
          break;
        case ProductViewCatalogWidget.PREVIEW_ACTION_STAND:
        default:
          roomPreviewer.updateUserPosture(AvatarAction.POSTURE_STAND);
          break;
      }
      roomPreviewer.updateAvatarDirectionAndLocation(
        this._previewAvatarDirection,
        this._previewAvatarHeadDirection,
        this.getPreviewAvatarLocation(),
      );
      roomPreviewer.updatePreviewRoomView(true);
      roomPreviewer.updateRoomEngine();
    }
  }
  getNextPreviewAvatarAction(action) {
    let nextAction = action;
    do nextAction = (nextAction + 1) % ProductViewCatalogWidget.PREVIEW_ACTION_COUNT;
    while (this.isPreviewAvatarActionSkippedForDirection(nextAction, this._previewAvatarDirection));
    return nextAction;
  }
  isPreviewAvatarActionSkippedForDirection(action, direction) {
    return (
      (action === ProductViewCatalogWidget.PREVIEW_ACTION_SIT && this.isDiagonalAvatarDirection(direction)) ||
      (action === ProductViewCatalogWidget.PREVIEW_ACTION_LAY && !this.isValidLayingDirection(direction))
    );
  }
  resetPreviewZoom() {
    this._previewZoomLevel = ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_NORMAL;
  }
  animatePreviewZoomToSelection() {
    this.setPreviewZoomAnimationTarget(
      this._previewZoomLevel === ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_CLOSE ? 1 : 0,
    );
  }
  setPreviewZoomAnimationTarget(targetProgress, immediate = false) {
    targetProgress = Math.max(0, Math.min(1, targetProgress));
    this._previewZoomAnimationTargetProgress = targetProgress;
    if (immediate) {
      this.stopPreviewZoomAnimation();
      this._previewZoomAnimationProgress = targetProgress;
      this._previewZoomAnimationDistance = 0;
      this._previewZoomAnimationSpeed = 0;
      this._previewZoomAnimationStarting = false;
      this.applyRoomCanvasZoom();
      return;
    }
    let distance = Math.abs(this._previewZoomAnimationTargetProgress - this._previewZoomAnimationProgress);
    if (distance <= 0) {
      this.stopPreviewZoomAnimation();
      this._previewZoomAnimationProgress = this._previewZoomAnimationTargetProgress;
      this._previewZoomAnimationSpeed = 0;
      this._previewZoomAnimationStarting = false;
      this.applyRoomCanvasZoom();
      return;
    }
    this._previewZoomAnimationDistance = distance;
    this._previewZoomAnimationStarting = true;
    this.startPreviewZoomAnimation();
  }
  startPreviewZoomAnimation() {
    if (!(this._roomCanvasSprite == null || this._roomCanvasSprite.hasEventListener(FlashEvent.ENTER_FRAME))) {
      this._roomCanvasSprite.addEventListener(FlashEvent.ENTER_FRAME, this.onPreviewZoomAnimationFrame);
    }
  }
  stopPreviewZoomAnimation() {
    if (this._roomCanvasSprite != null && this._roomCanvasSprite.hasEventListener(FlashEvent.ENTER_FRAME)) {
      this._roomCanvasSprite.removeEventListener(FlashEvent.ENTER_FRAME, this.onPreviewZoomAnimationFrame);
    }
  }
  onPreviewZoomAnimationFrame = __name((event) => {
    let remaining = this._previewZoomAnimationTargetProgress - this._previewZoomAnimationProgress;
    let distance = Math.abs(remaining);
    if (distance <= ProductViewCatalogWidget.PREVIEW_ZOOM_SPEED_SLOW) {
      this._previewZoomAnimationProgress = this._previewZoomAnimationTargetProgress;
      this._previewZoomAnimationSpeed = 0;
      this._previewZoomAnimationStarting = false;
      this.stopPreviewZoomAnimation();
      this.applyRoomCanvasZoom();
      return;
    }
    if (distance > this._previewZoomAnimationDistance) {
      this._previewZoomAnimationDistance = distance;
    }
    let sine = Math.sin((Math.PI * distance) / this._previewZoomAnimationDistance);
    let minSpeed = ProductViewCatalogWidget.PREVIEW_ZOOM_SPEED_SLOW * 0.5;
    let maxSpeed = this._previewZoomAnimationDistance / ProductViewCatalogWidget.PREVIEW_ZOOM_MOVE_SPEED_DENOMINATOR;
    let speed = minSpeed + (maxSpeed - minSpeed) * sine;
    if (this._previewZoomAnimationStarting) {
      if (speed < this._previewZoomAnimationSpeed) {
        speed = this._previewZoomAnimationSpeed;
        if (speed > distance) {
          speed = distance;
        }
      } else {
        this._previewZoomAnimationStarting = false;
      }
    }
    this._previewZoomAnimationSpeed = speed;
    this._previewZoomAnimationProgress += remaining > 0 ? speed : -speed;
    this.applyRoomCanvasZoom();
  }, "onPreviewZoomAnimationFrame");
  applyRoomCanvasZoom() {
    if (this._roomCanvas == null || this._roomCanvasDisplayObject == null) return;
    if (this._roomCanvasSprite != null) {
      this._roomCanvasSprite.scrollRect = new FlashRectangle(0, 0, this._roomCanvas.width, this._roomCanvas.height);
    }
    let scale =
      ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_NORMAL +
      (ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_CLOSE - ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_NORMAL) *
        this._previewZoomAnimationProgress;
    let cameraOffsetY = ProductViewCatalogWidget.PREVIEW_ZOOM_IN_CAMERA_OFFSET_Y * this._previewZoomAnimationProgress;
    this._roomCanvasDisplayObject.scaleX = scale;
    this._roomCanvasDisplayObject.scaleY = scale;
    this._roomCanvasDisplayObject.x = -(this._roomCanvas.width * scale - this._roomCanvas.width) / 2;
    this._roomCanvasDisplayObject.y = -(this._roomCanvas.height * scale - this._roomCanvas.height) / 2 - cameraOffsetY;
  }
  normalizeAvatarDirection(direction) {
    direction %= ProductViewCatalogWidget.PREVIEW_AVATAR_DIRECTION_COUNT;
    if (direction < 0) {
      direction += ProductViewCatalogWidget.PREVIEW_AVATAR_DIRECTION_COUNT;
    }
    return direction;
  }
  isDiagonalAvatarDirection(direction) {
    return this.normalizeAvatarDirection(direction) % 2 !== 0;
  }
  isValidLayingDirection(direction) {
    let normalizedDirection = this.normalizeAvatarDirection(direction);
    return normalizedDirection === 0 || normalizedDirection === 2;
  }
  updateAvailabilityIndicators(unknownIHabboCatalog1) {
    let product = unknownIHabboCatalog1?.product ?? null;
    let furnitureData = product?.furnitureData ?? null;
    let isNotBuilderPage = this.page == null || !this.page.isBuilderPage;
    let isFurnitureProduct =
      product != null &&
      furnitureData != null &&
      (product.productType === ProductTypeEnum.PRODUCT_TYPE_STUFF ||
        product.productType === ProductTypeEnum.PRODUCT_TYPE_ITEM);
    if (this._tradeableIcon != null) {
      this._tradeableIcon.visible = isNotBuilderPage && isFurnitureProduct && !furnitureData.tradeable;
    }
    if (this._recyclableIcon != null) {
      this._recyclableIcon.visible =
        isNotBuilderPage && isFurnitureProduct && (!furnitureData.recyclable || !furnitureData.tradeable);
    }
  }
  setSpinnerToBundleRuleset() {
    if (this._catalog != null) {
      if (this._catalog.bundleDiscountEnabled) {
        this.events?.dispatchEvent?.(
          new CatalogWidgetSpinnerEvent(CatalogWidgetSpinnerEvent.RESET, 1, this._catalog.bundleDiscountFlatPriceSteps),
        );
      } else {
        this.events?.dispatchEvent?.(new CatalogWidgetSpinnerEvent(CatalogWidgetSpinnerEvent.RESET, 1));
      }
      this.events?.dispatchEvent?.(new CatalogWidgetSpinnerEvent(CatalogWidgetSpinnerEvent.SHOW));
      if (this._catalog.bundleDiscountRuleset != null) {
        this.events?.dispatchEvent?.(
          new CatalogWidgetSpinnerEvent(
            CatalogWidgetSpinnerEvent.SET_MAX,
            this._catalog.bundleDiscountRuleset.maxPurchaseSize,
          ),
        );
      }
      this.events?.dispatchEvent?.(new CatalogWidgetSpinnerEvent(CatalogWidgetSpinnerEvent.SET_MIN, 1));
    }
  }
  setBundleInfoWidgetToOffer(unknownIHabboCatalog1) {
    let extraInfoItemData = new ExtraInfoItemData(ExtraInfoItemData.TYPE_RESET_MESSAGE);
    extraInfoItemData.activityPointType = unknownIHabboCatalog1.activityPointType;
    extraInfoItemData.priceActivityPoints = unknownIHabboCatalog1.priceInActivityPoints;
    extraInfoItemData.priceCredits = unknownIHabboCatalog1.priceInCredits;
    extraInfoItemData.priceSilver = unknownIHabboCatalog1.priceInSilver;
    extraInfoItemData.badgeCode = unknownIHabboCatalog1.badgeCode ?? "";
    this.events?.dispatchEvent?.(
      new CatalogWidgetBundleDisplayExtraInfoEvent(CatalogWidgetBundleDisplayExtraInfoEvent.RESET, extraInfoItemData),
    );
  }
  getEffectPreviewImage(effectId) {
    if (this._teaserImage == null) return { image: null, offset: null };
    let backgroundColor = 4291611852;
    let pixelsBackground = this._window?.findChildByName("pixelsBackground");
    if (pixelsBackground != null) {
      pixelsBackground.visible = true;
      backgroundColor = pixelsBackground.color;
    }
    let bitmapData = new BitmapData(this._teaserImage.width, this._teaserImage.height, false, backgroundColor);
    let figure = this._catalog?.sessionDataManager?.figure ?? "";
    let avatarImage = this._catalog?.avatarRenderManager_?.createAvatarImage(figure, AvatarScaleType.LARGE) ?? null;
    if (avatarImage == null) return { image: bitmapData, offset: null };
    let avatarBitmap = null;
    try {
      avatarImage.setDirection(AvatarSetType.HEAD, 3);
      avatarImage.initActionAppends();
      avatarImage.appendAction(AvatarAction.GESTURE, AvatarAction.GESTURE_SMILE);
      avatarImage.appendAction(AvatarAction.EFFECT, effectId);
      avatarImage.endActionAppends();
      avatarImage.updateAnimationByFrames(1);
      avatarImage.updateAnimationByFrames(1);
      avatarBitmap = avatarImage.getImage(AvatarSetType.FULL, true);
      let flashPoint = new FlashPoint(0, 0);
      let avatarDrawPoint = new FlashPoint(0, 0);
      if (avatarBitmap != null) {
        avatarDrawPoint.x = (bitmapData.width - avatarBitmap.width) / 2;
        avatarDrawPoint.y = (bitmapData.height - avatarBitmap.height) / 2;
        for (let sprite of avatarImage.getSprites()) {
          if (sprite.id !== "avatar") continue;
          let layerData = avatarImage.getLayerData(sprite);
          if (layerData != null) {
            flashPoint.x = layerData.dx;
            flashPoint.y = layerData.dy;
          }
        }
        let avatarSize = 64;
        let avatarEffectAnchor = new FlashPoint(
          (avatarBitmap.width - avatarSize) / 2,
          avatarBitmap.height - avatarSize / 4,
        );
        let effectOrigin = avatarDrawPoint.add(avatarEffectAnchor);
        this.addEffectSprites(bitmapData, avatarImage, flashPoint, effectOrigin, false);
        bitmapData.copyPixels(avatarBitmap, avatarBitmap.rect, avatarDrawPoint, null, null, true);
        this.addEffectSprites(bitmapData, avatarImage, flashPoint, effectOrigin, true);
      }
      return { image: bitmapData, offset: flashPoint };
    } finally {
      avatarBitmap?.dispose();
      avatarImage.dispose();
    }
  }
  addEffectSprites(bitmapData, avatarImage, offset, origin, drawFront = true) {
    for (let sprite of avatarImage.getSprites()) {
      let animationFrame = 0;
      let offsetX = sprite.getDirectionOffsetX(avatarImage.getDirection());
      let offsetY = sprite.getDirectionOffsetY(avatarImage.getDirection());
      let directionOffsetZ = sprite.getDirectionOffsetZ(avatarImage.getDirection());
      let direction = 0;
      if (drawFront) {
        if (directionOffsetZ < 0) continue;
      } else if (directionOffsetZ >= 0) continue;
      if (sprite.hasDirections) {
        direction = avatarImage.getDirection();
      }
      let layerData = avatarImage.getLayerData(sprite);
      if (layerData != null) {
        animationFrame = layerData.animationFrame;
        offsetX += layerData.dx;
        offsetY += layerData.dy;
        direction += layerData.directionOffset;
      }
      if (direction < 0) {
        direction += 8;
      }
      if (direction > 7) {
        direction -= 8;
      }
      let assetName = `${avatarImage.getScale()}_${sprite.member}_${direction}_${animationFrame}`;
      let asset = avatarImage.getAsset(assetName);
      if (asset == null || !(asset.content instanceof BitmapData)) continue;
      let spriteBitmap = asset.content.clone();
      let drawX = origin.x - asset.offset.x + offsetX;
      let drawY = origin.y - asset.offset.y + offsetY;
      if (sprite.ink === 33) {
        bitmapData.draw(
          spriteBitmap,
          new FlashMatrix(1, 0, 0, 1, drawX - offset.x, drawY - offset.y),
          null,
          BlendMode.ADD,
          null,
          false,
        );
      } else {
        bitmapData.copyPixels(spriteBitmap, spriteBitmap.rect, new FlashPoint(drawX - offset.x, drawY - offset.y));
      }
      spriteBitmap.dispose();
    }
  }
  removeEffectSprites() {
    for (let sprite of this._effectSprites) {
      if (sprite.parent === this._window) {
        this._window?.removeChild(sprite);
      }
      sprite.dispose();
    }
    this._effectSprites = [];
  }
  setPreviewImage(bitmapData, disposeImage, offset = null) {
    let image = bitmapData ?? new BitmapData(1, 1);
    let disposeAfterDraw = disposeImage || bitmapData == null;
    if (this._teaserImage != null && !this.window?.disposed) {
      if (this._teaserImage.bitmap == null) {
        this._teaserImage.bitmap = new BitmapData(this._teaserImage.width, this._teaserImage.height, true, 16777215);
      }
      this._teaserImage.bitmap.fillRect(this._teaserImage.bitmap.rect, 16777215);
      let flashPoint = new FlashPoint(
        (this._teaserImage.width - image.width) / 2,
        (this._teaserImage.height - image.height) / 2,
      );
      this._teaserImage.bitmap.copyPixels(image, image.rect, flashPoint, null, null, true);
      this._teaserImage.invalidate();
      this._teaserImage.x = this._teaserImagePosition.x + (offset?.x ?? 0);
      this._teaserImage.y = this._teaserImagePosition.y + (offset?.y ?? 0);
    }
    if (disposeAfterDraw) {
      image.dispose();
    }
  }
  setPreviewFromAsset(assetName) {
    if (assetName === "" || this._catalog?.assets == null) return;
    let asset = this._catalog.assets.getAssetByName(assetName);
    if (asset == null) {
      this.retrievePreviewAsset(assetName);
      return;
    }
    this.setPreviewImage(asset.content, false);
  }
  retrievePreviewAsset(assetName) {
    if (assetName === "" || this._catalog == null) return;
    let assetFromFile = this._catalog.assets.loadAssetFromFile(
      assetName,
      new URLRequest(`${this._catalog.imageGalleryHost}${assetName}.gif`),
      "image/gif",
    );
    assetFromFile?.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onPreviewImageReady);
  }
  onPreviewImageReady = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.setPreviewFromAsset(target.assetName);
      target.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onPreviewImageReady);
    }
  }, "onPreviewImageReady");
  onStuffDataSet = __name((event) => {
    this._overrideStuffData = event.stuffData;
    if (this._previewProductEvent != null) {
      this._catalog?.roomPreviewer?.reset(false);
      this.onPreviewProduct(this._previewProductEvent);
    }
  }, "onStuffDataSet");
  onSpinnerEvent = __name((event) => {
    if (event.type !== CatalogWidgetSpinnerEvent.VALUE_CHANGED || this._previewProductEvent == null) return;
    let priceBoxNew = this.window?.findChildByName("price_box_new");
    if (priceBoxNew != null && this._catalog?.utils != null) {
      this._catalog.utils.showPriceInContainer(priceBoxNew, this._previewProductEvent.offer);
    }
  }, "onSpinnerEvent");
  onTotalPriceWidgetInitialized = __name((event) => {
    this._totalPriceWidgetInitialized = true;
  }, "onTotalPriceWidgetInitialized");
  static ninjaEffectBundled(selectProductEvent) {
    return selectProductEvent.offer.productContainer?.products.length !== 2
      ? false
      : selectProductEvent.offer.productContainer.products.some(
          (product) =>
            product.productType === ProductTypeEnum.PRODUCT_TYPE_EFFECT &&
            product.productClassId === Product.EFFECT_CLASSID_NINJA_DISAPPEAR,
        );
  }
  getHabbiconPreviewBitmap(extraParam) {
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(Number(extraParam) | 0, false);
    return previewBitmap != null ? previewBitmap.clone() : null;
  }
  onProductHabbiconAssetsLoaded = __name((event) => {
    HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onProductHabbiconAssetsLoaded);
    if (!this.disposed && this._previewProductEvent != null) {
      this.onPreviewProduct(this._previewProductEvent);
    }
  }, "onProductHabbiconAssetsLoaded");
};
