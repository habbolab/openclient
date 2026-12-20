var AvatarImageWidget = class AvatarImageWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("avatar_image_xml")?.content,
    );
    this._bitmap_ = this._widgetRoot?.findChildByName("bitmap");
    this._region = this._widgetRoot?.findChildByName("region");
    this._region?.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this.refresh();
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
      if (this._widgetRoot != null) {
        this._widgetRoot.width = this._widgetWindow.width;
        this._widgetRoot.height = this._widgetWindow.height;
      }
    }
  }
  static {
    __name(this, "AvatarImageWidget");
  }
  static TYPE = "avatar_image";
  static FIGURE_KEY = `${AvatarImageWidget.TYPE}:figure`;
  static SCALE_KEY = `${AvatarImageWidget.TYPE}:scale`;
  static ONLY_HEAD_KEY = `${AvatarImageWidget.TYPE}:only_head`;
  static CROPPED_KEY = `${AvatarImageWidget.TYPE}:cropped`;
  static DIRECTION_KEY = `${AvatarImageWidget.TYPE}:direction`;
  static ZOOM_X_KEY = `${AvatarImageWidget.TYPE}:zoomX`;
  static ZOOM_Y_KEY = `${AvatarImageWidget.TYPE}:zoomY`;
  static DIRECTIONS = ["northeast", "east", "southeast", "south", "southwest", "west", "northwest", "north"];
  static FIGURE_DEFAULT = new PropertyStruct(
    AvatarImageWidget.FIGURE_KEY,
    "hd-180-1.ch-210-66.lg-270-82.sh-290-81",
    PropertyStruct.STRING,
  );
  static SCALE_DEFAULT = new PropertyStruct(
    AvatarImageWidget.SCALE_KEY,
    AvatarScaleType.LARGE,
    PropertyStruct.STRING,
    false,
    [AvatarScaleType.SMALL, AvatarScaleType.LARGE],
  );
  static ONLY_HEAD_DEFAULT = new PropertyStruct(AvatarImageWidget.ONLY_HEAD_KEY, false, PropertyStruct.BOOLEAN);
  static CROPPED_DEFAULT = new PropertyStruct(AvatarImageWidget.CROPPED_KEY, false, PropertyStruct.BOOLEAN);
  static ZOOM_X_DEFAULT = new PropertyStruct(AvatarImageWidget.ZOOM_X_KEY, 1, PropertyStruct.NUMBER);
  static ZOOM_Y_DEFAULT = new PropertyStruct(AvatarImageWidget.ZOOM_Y_KEY, 1, PropertyStruct.NUMBER);
  static DIRECTION_DEFAULT = new PropertyStruct(
    AvatarImageWidget.DIRECTION_KEY,
    AvatarImageWidget.DIRECTIONS[ImageDirectionEnum.SOUTH_EAST],
    PropertyStruct.STRING,
    false,
    AvatarImageWidget.DIRECTIONS,
  );
  static EMPTY_FIGURE_GREYSCALE_FILTER = new FlashColorMatrixFilter([
    1 / 3,
    1 / 3,
    1 / 3,
    0,
    0,
    1 / 3,
    1 / 3,
    1 / 3,
    0,
    0,
    1 / 3,
    1 / 3,
    1 / 3,
    0,
    0,
    0,
    0,
    0,
    1,
    0,
  ]);
  _disposed = false;
  _widgetRoot = null;
  _bitmap_ = null;
  _region = null;
  _figure = String(AvatarImageWidget.FIGURE_DEFAULT.value);
  _figureIsEmpty = false;
  _scale = String(AvatarImageWidget.SCALE_DEFAULT.value);
  _onlyHead = !!AvatarImageWidget.ONLY_HEAD_DEFAULT.value;
  _cropped = !!AvatarImageWidget.CROPPED_DEFAULT.value;
  _direction = AvatarImageWidget.DIRECTIONS.indexOf(String(AvatarImageWidget.DIRECTION_DEFAULT.value));
  _zoomX = Number(AvatarImageWidget.ZOOM_X_DEFAULT.value);
  _zoomY = Number(AvatarImageWidget.ZOOM_Y_DEFAULT.value);
  _userId = 0;
  _avatarListenerAdded = false;
  dispose() {
    if (!this._disposed) {
      this._region?.removeEventListener(WindowMouseEvent.CLICK, this.onClick);
      this._region?.dispose();
      this._region = null;
      this._bitmap_ = null;
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      if (this._avatarListenerAdded) {
        this._windowManager?.avatarRenderer?.events?.removeEventListener?.(
          AvatarRenderEvent.AVATAR_RENDER_READY,
          this.onAvatarRendererReady,
        );
      }
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get properties() {
    return this._disposed
      ? []
      : [
          AvatarImageWidget.FIGURE_DEFAULT.withValue(this._figure),
          AvatarImageWidget.SCALE_DEFAULT.withValue(this._scale),
          AvatarImageWidget.ONLY_HEAD_DEFAULT.withValue(this._onlyHead),
          AvatarImageWidget.CROPPED_DEFAULT.withValue(this._cropped),
          AvatarImageWidget.DIRECTION_DEFAULT.withValue(
            AvatarImageWidget.DIRECTIONS[this._direction] ?? AvatarImageWidget.DIRECTIONS[0],
          ),
          AvatarImageWidget.ZOOM_X_DEFAULT.withValue(this._zoomX),
          AvatarImageWidget.ZOOM_Y_DEFAULT.withValue(this._zoomY),
        ];
  }
  set properties(properties) {
    for (let property of properties)
      switch (property.key) {
        case AvatarImageWidget.FIGURE_KEY:
          this.figure = String(property.value);
          break;
        case AvatarImageWidget.SCALE_KEY:
          this.scale = String(property.value);
          break;
        case AvatarImageWidget.ONLY_HEAD_KEY:
          this.onlyHead = !!property.value;
          break;
        case AvatarImageWidget.CROPPED_KEY:
          this.cropped = !!property.value;
          break;
        case AvatarImageWidget.DIRECTION_KEY:
          this.direction = AvatarImageWidget.DIRECTIONS.indexOf(String(property.value));
          break;
        case AvatarImageWidget.ZOOM_X_KEY:
          this.zoomX = Number(property.value);
          break;
        case AvatarImageWidget.ZOOM_Y_KEY:
          this.zoomY = Number(property.value);
          break;
      }
  }
  get figure() {
    return this._figure;
  }
  set figure(figure) {
    let isEmpty = figure == null || figure.length === 0;
    let cleanedFigure = AvatarImageWidget.cleanupAvatarString(figure);
    if (!(cleanedFigure === this._figure && isEmpty === this._figureIsEmpty)) {
      this._figureIsEmpty = isEmpty;
      this._figure = cleanedFigure;
      this.refresh();
    }
  }
  get scale() {
    return this._scale;
  }
  set scale(scale) {
    if (scale !== this._scale) {
      this._scale = scale;
      this.refresh();
    }
  }
  get onlyHead() {
    return this._onlyHead;
  }
  set onlyHead(onlyHead) {
    if (onlyHead !== this._onlyHead) {
      this._onlyHead = onlyHead;
      this.refresh();
    }
  }
  get cropped() {
    return this._cropped;
  }
  set cropped(cropped) {
    if (cropped !== this._cropped) {
      this._cropped = cropped;
      this.refresh();
    }
  }
  get direction() {
    return this._direction;
  }
  set direction(direction) {
    if (direction !== this._direction) {
      this._direction = direction;
      this.refresh();
    }
  }
  get userId() {
    return this._userId;
  }
  get zoomX() {
    return this._zoomX;
  }
  set zoomX(zoomX) {
    if (zoomX !== this._zoomX) {
      this._zoomX = zoomX;
      this.refresh();
    }
  }
  get zoomY() {
    return this._zoomY;
  }
  set zoomY(zoomY) {
    if (zoomY !== this._zoomY) {
      this._zoomY = zoomY;
      this.refresh();
    }
  }
  set userId(userId) {
    if (userId !== this._userId) {
      this._userId = userId;
      if (this._region != null) {
        this._region.visible = this._userId > 0;
      }
    }
  }
  avatarImageReady(figure) {
    if (AvatarImageWidget.cleanupAvatarString(figure) === this._figure) {
      this.refresh();
    }
  }
  onAvatarRendererReady = __name(() => {
    this._avatarListenerAdded = false;
    this._windowManager?.avatarRenderer?.events?.removeEventListener?.(
      AvatarRenderEvent.AVATAR_RENDER_READY,
      this.onAvatarRendererReady,
    );
    this.refresh();
  }, "onAvatarRendererReady");
  refresh() {
    if (this._bitmap_ == null) return;
    this._bitmap_.bitmap = null;
    let avatarRenderer = this._windowManager?.avatarRenderer ?? null;
    if (avatarRenderer != null)
      if (!avatarRenderer.isReady) {
        if (!this._avatarListenerAdded) {
          avatarRenderer.events?.addEventListener?.(AvatarRenderEvent.AVATAR_RENDER_READY, this.onAvatarRendererReady);
          this._avatarListenerAdded = true;
        }
      } else {
        let scaleFactor = this._scale === AvatarScaleType.LARGE ? 1 : 0.5;
        let avatarImage = avatarRenderer.createAvatarImage(this._figure, AvatarScaleType.LARGE, null, this);
        if (avatarImage != null) {
          this.updateBitmapFromAvatarImage(avatarImage, scaleFactor);
          avatarImage.dispose();
        }
      }
    let bitmap = this._bitmap_.bitmap;
    if (bitmap == null || bitmap.width < 2) {
      let placeholderName = `placeholder_avatar${this._scale === AvatarScaleType.SMALL ? "_small" : ""}${this._onlyHead ? "_head" : ""}${this._cropped ? "_cropped" : ""}_png`;
      this._bitmap_.bitmap = this._windowManager?.assets.getAssetByName(placeholderName)?.content;
      this._bitmap_.disposesBitmap = false;
      this.applyGreyscaleFilter();
    }
    if ((this._zoomX !== 1 || this._zoomY !== 1) && this._bitmap_.bitmap != null) {
      this._bitmap_.bitmap = this.zoomBitmapData(this._bitmap_.bitmap, this._zoomX, this._zoomY);
      this._bitmap_.disposesBitmap = true;
    }
    this._bitmap_.invalidate();
    let finalBitmap = this._bitmap_.bitmap;
    if (finalBitmap != null && this._widgetWindow != null) {
      this._widgetWindow.width = finalBitmap.width;
      this._widgetWindow.height = finalBitmap.height;
    }
  }
  updateBitmapFromAvatarImage(avatarImage, scaleFactor) {
    if (this._bitmap_ != null) {
      avatarImage.setDirection(this._onlyHead ? AvatarSetType.HEAD : AvatarSetType.FULL, this._direction);
      this._bitmap_.bitmap = this._cropped
        ? avatarImage.getCroppedImage(this._onlyHead ? AvatarSetType.HEAD : AvatarSetType.FULL, scaleFactor)
        : avatarImage.getImage(this._onlyHead ? AvatarSetType.HEAD : AvatarSetType.FULL, true, scaleFactor);
      if (this._figureIsEmpty) {
        this.applyGreyscaleFilter();
      }
      this._bitmap_.disposesBitmap = true;
    }
  }
  zoomBitmapData(bitmapData, zoomX, zoomY) {
    let zoomedBitmap = new BitmapData(
      Math.trunc(bitmapData.width * zoomX),
      Math.trunc(bitmapData.height * zoomY),
      true,
      0,
    );
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(zoomX, zoomY);
    zoomedBitmap.draw(bitmapData, flashMatrix);
    return zoomedBitmap;
  }
  applyGreyscaleFilter() {
    let bitmap = this._bitmap_?.bitmap ?? null;
    bitmap?.applyFilter(bitmap, bitmap.rect, new FlashPoint(), AvatarImageWidget.EMPTY_FIGURE_GREYSCALE_FILTER);
  }
  static cleanupAvatarString(figure) {
    return figure == null || figure.length === 0
      ? String(AvatarImageWidget.FIGURE_DEFAULT.value)
      : figure.replace(/NaN/g, "");
  }
  onClick = __name(() => {
    if (this._userId > 0) {
      this._windowManager?.communication?.connection?.send(new GetExtendedProfileMessageComposer(this._userId));
    }
  }, "onClick");
};
