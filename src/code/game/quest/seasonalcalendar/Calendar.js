var Calendar = class Calendar {
  constructor(questEngine, mainWindow) {
    this._questEngine = questEngine;
    this._mainWindow = mainWindow;
  }
  static {
    __name(this, "Calendar");
  }
  static BG_IMAGE_PREFIX = "background_";
  static ENTITY_IMAGE_PREFIX = "day";
  static ENTITY_IMAGE_UNCOMPLETE_POSTFIX = "_uncomplete";
  static ENTITY_IMAGE_COMPLETED_POSTFIX = "_completed";
  static SHOW_FUTURE_INACTIVE_ENTITIES_COUNT = 2;
  static GO_TO_DAY_LEAD_ENTITIES = 3;
  static ENTITY_SPACING = 80;
  static ENTITIES_LEFT_MARGIN = 37;
  static ENTITIES_PER_VIEW = 7;
  static DAILY_REFRESH_DELAY_MINUTES = 5;
  static FLASH_PULSE_LENGHT_IN_MS = 2e3;
  static FLASH_MAX_BRIGHTNESS = 100;
  _quests = [];
  _backgroundImageCache = null;
  _graphicEntityCache = null;
  _entityIndexByAssetName = null;
  _bgAssetNameArray = null;
  _imageGalleryHost = "";
  _backgroundRenderer = null;
  _entityWindows = null;
  _states = null;
  _left_arrow = null;
  _right_arrow = null;
  _calendarCont = null;
  _entityTemplate = null;
  _backgroundSlice = null;
  _viewIndex = -1;
  _totalEntityCount = -1;
  _highestAvailableQuestIndex = -1;
  _maximumEntities = 42;
  _scrollAnimationTimer = null;
  _scrollAnimationOffset = 0;
  _scrollStepPerTick = 0;
  _backgroundSliceBaseX = 0;
  _flashingEntityIndex = -1;
  _flashElapsedMs = 0;
  _hoveredEntityIndex = -1;
  _leftArrowPressed = false;
  _rightArrowPressed = false;
  _dateRefreshTimer = null;
  _lastRefreshDayOfMonth = -1;
  dispose() {
    if (!this.disposed) {
      this._questEngine?.removeUpdateReceiver(this);
      this.cleanUpEntityWindows();
      this._backgroundRenderer?.dispose();
      this._backgroundRenderer = null;
      this._left_arrow?.dispose();
      this._left_arrow = null;
      this._right_arrow?.dispose();
      this._right_arrow = null;
      this._scrollAnimationTimer?.stop();
      this._scrollAnimationTimer = null;
      this._dateRefreshTimer?.stop();
      this._dateRefreshTimer = null;
      this._backgroundImageCache = null;
      this._graphicEntityCache = null;
      this._states = null;
      this._entityIndexByAssetName?.dispose();
      this._entityIndexByAssetName = null;
      this._bgAssetNameArray = null;
      this._calendarCont = null;
      this._entityTemplate = null;
      this._backgroundSlice = null;
      this._questEngine = null;
    }
  }
  get disposed() {
    return this._questEngine == null;
  }
  onQuests(event) {
    let date = new Date();
    this._lastRefreshDayOfMonth = date.getDate();
    let totalEntityCount = this._totalEntityCount;
    this._quests = [];
    this._highestAvailableQuestIndex = 0;
    for (let quest of event)
      if (this._questEngine?.isSeasonalQuest(quest)) {
        this._quests.push(quest);
        if (this._highestAvailableQuestIndex < quest.sortOrder - 1) {
          this._highestAvailableQuestIndex = quest.sortOrder - 1;
        }
      }
    this._quests.sort((questA, questB) => questA.sortOrder - questB.sortOrder);
    this._maximumEntities =
      this._questEngine?.configuration?.getInteger("seasonalQuestCalendar.maximum.entities", this._maximumEntities) ??
      this._maximumEntities;
    this._totalEntityCount = Math.min(
      this._maximumEntities,
      this._highestAvailableQuestIndex + 1 + Calendar.SHOW_FUTURE_INACTIVE_ENTITIES_COUNT,
    );
    if (totalEntityCount !== -1 && this._totalEntityCount > totalEntityCount) {
      this.prepareImages();
    }
  }
  prepare(frameController) {
    this._imageGalleryHost = this._mainWindow.getCalendarImageGalleryHost();
    this._calendarCont = frameController.findChildByName("calendar_cont");
    this._backgroundSlice = frameController.findChildByName("background_slice");
    this._entityTemplate = frameController.findChildByName("entity_template");
    if (this._entityTemplate != null) {
      this._entityTemplate.visible = false;
    }
    this._backgroundRenderer = new CalendarBackgroundRenderer();
    this._left_arrow = new CalendarArrowButton(
      this.getQuestEngineAssets(),
      frameController.findChildByName("button_left"),
      CalendarArrowButton.DIRECTION_BACK,
      this.scrollArrowProcedure,
    );
    this._right_arrow = new CalendarArrowButton(
      this.getQuestEngineAssets(),
      frameController.findChildByName("button_right"),
      CalendarArrowButton.DIRECTION_NEXT,
      this.scrollArrowProcedure,
    );
    let stripeMask = frameController.findChildByName("stripe_mask_left");
    if (stripeMask != null) {
      stripeMask.bitmap = this.getQuestEngineAssets().getAssetByName("stripe_mask_L")?.content ?? null;
    }
    stripeMask = frameController.findChildByName("stripe_mask_right");
    if (stripeMask != null) {
      stripeMask.bitmap = this.getQuestEngineAssets().getAssetByName("stripe_mask_R")?.content ?? null;
    }
    if (this._viewIndex === -1) {
      this.goToDay(this._mainWindow.currentDay);
    }
    this.prepareImages();
    this._lastRefreshDayOfMonth = new Date().getDate();
    this._dateRefreshTimer = new Timer(1e3 * 60 * Calendar.DAILY_REFRESH_DELAY_MINUTES);
    this._dateRefreshTimer.addEventListener(TimerEvent.TIMER, this.onDateRefreshTimer);
    this._dateRefreshTimer.start();
    this.onDateRefreshTimer(new TimerEvent(TimerEvent.TIMER));
    this._questEngine?.registerUpdateReceiver(this, 1);
    this._scrollAnimationTimer = new Timer(10, 10);
  }
  close() {
    this.cleanUpEntityWindows();
    this._backgroundRenderer?.initializeImageChain([]);
  }
  refresh() {
    for (let quest of this._quests) {
      let entityIndex = quest.sortOrder - 1;
      let previousState = this._states?.[entityIndex] ?? CalendarEntityStateEnums.UNKNOWN_STATE;
      let newState = quest.completedCampaign ? CalendarEntityStateEnums.COMPLETED : previousState;
      if (newState !== previousState) {
        this.retrieveEntityImageAsset(quest.sortOrder, newState);
        this.updateEntityIndicatorPanel(entityIndex, false);
        if (newState === CalendarEntityStateEnums.COMPLETED && this._flashingEntityIndex === entityIndex) {
          this.stopFlashing();
        }
      }
    }
    this.initializeBackgroundRendererIfAllImagesInCache();
    this.initializeEntitiesIfAllImagesInCache();
  }
  goToDay(day) {
    this.scrollToIndex(Math.max(0, Math.min(day - Calendar.GO_TO_DAY_LEAD_ENTITIES, this.maxScrollRightIndex)));
  }
  update(deltaMs) {
    if (this._entityWindows != null && this._flashingEntityIndex !== -1 && this._states != null) {
      let indicatorColor =
        CalendarEntityStateEnums.INDICATOR_COLOR[
          this._states[this._flashingEntityIndex] ?? CalendarEntityStateEnums.ACTIVE
        ] ?? 0;
      let pulse = (this._flashElapsedMs % Calendar.FLASH_PULSE_LENGHT_IN_MS) / Calendar.FLASH_PULSE_LENGHT_IN_MS;
      pulse = Math.abs(2 * (pulse > 0.5 ? pulse - 1 : pulse));
      let entityIndicator = this._entityWindows[this._flashingEntityIndex]?.findChildByName("entity_indicator");
      if (entityIndicator != null) {
        let brightness = pulse * Calendar.FLASH_MAX_BRIGHTNESS;
        if (this._hoveredEntityIndex === this._flashingEntityIndex) {
          brightness += 20;
        }
        entityIndicator.color = Calendar.adjustBrightness(indicatorColor, brightness);
      }
      this._flashElapsedMs += deltaMs;
    }
    if (this._scrollAnimationTimer != null) {
      if (
        this._leftArrowPressed &&
        !this._scrollAnimationTimer.running &&
        this._scrollAnimationOffset === 0 &&
        this._viewIndex > 0 &&
        !this._left_arrow?.isInactive()
      ) {
        this.scrollToIndex(this._viewIndex - 1);
      }
      if (
        this._rightArrowPressed &&
        !this._scrollAnimationTimer.running &&
        this._scrollAnimationOffset === 0 &&
        this._viewIndex < this._highestAvailableQuestIndex &&
        !this._right_arrow?.isInactive()
      ) {
        this.scrollToIndex(this._viewIndex + 1);
      }
    }
  }
  prepareImages() {
    let backgroundImageCount = Math.ceil(this._totalEntityCount / Calendar.ENTITIES_PER_VIEW) + 1;
    this._bgAssetNameArray = new Array(backgroundImageCount);
    this._backgroundImageCache = new Array(backgroundImageCount).fill(null);
    this._graphicEntityCache = new Array(this._totalEntityCount).fill(null);
    this._states = new Array(this._totalEntityCount);
    let backgroundImages = [];
    for (let i = 0; i < backgroundImageCount; i++) backgroundImages.push(new BitmapData(640, 320, false, 16777215));
    this._backgroundRenderer?.initializeImageChain(backgroundImages);
    for (let i = this.firstBgIndex; i <= this.lastBgIndex; i++) this.retrieveBackgroundImageAsset(i);
    this._entityIndexByAssetName?.dispose();
    this._entityIndexByAssetName = new HabboMap();
    for (let quest of this._quests)
      if (quest.sortOrder <= this._maximumEntities) {
        let state = quest.completedCampaign ? CalendarEntityStateEnums.COMPLETED : CalendarEntityStateEnums.ACTIVE;
        let isInVisibleRange =
          quest.sortOrder - 1 >= this.firstVisibleIndex && quest.sortOrder - 1 <= this.lastVisibleIndex;
        this.retrieveEntityImageAsset(quest.sortOrder, state, !isInVisibleRange);
      }
    if (this._quests.length < this._totalEntityCount)
      for (let i = this._highestAvailableQuestIndex + 1; i < this._totalEntityCount; i++)
        this.retrieveEntityImageAsset(i + 1, CalendarEntityStateEnums.INACTIVE, i > this.lastVisibleIndex);
    for (let i = 0; i < this._totalEntityCount; i++)
      if (this._states[i] == null) {
        this.retrieveEntityImageAsset(
          i + 1,
          CalendarEntityStateEnums.UNKNOWN_STATE,
          i < this.firstVisibleIndex || i > this.lastVisibleIndex,
        );
      }
  }
  initializeBackgroundRendererIfAllImagesInCache() {
    if (!this.areViewableBackgroundBitmapsInitialized() || this._backgroundImageCache == null) return;
    let missingIndexes = [];
    let images = [];
    for (let i = 0; i < this._backgroundImageCache.length; i++) {
      let image = this._backgroundImageCache[i];
      if (image != null) {
        images.push(image);
      } else {
        images.push(new BitmapData(640, 320, false, 16777215));
        missingIndexes.push(i);
      }
    }
    this._backgroundRenderer?.initializeImageChain(images);
    this.assignCurrentBackgroundSlice();
    for (let missingIndex of missingIndexes) this.retrieveBackgroundImageAsset(missingIndex);
  }
  cleanUpEntityWindows() {
    if (!(this._entityWindows == null || this._calendarCont == null)) {
      for (let entityWindow of this._entityWindows) {
        this._calendarCont.removeChild(entityWindow);
        entityWindow.dispose();
      }
      this._entityWindows = null;
    }
  }
  initializeEntitiesIfAllImagesInCache() {
    if (
      !this.areViewableEntityBitmapsInitialized() ||
      this._graphicEntityCache == null ||
      this._entityTemplate == null ||
      this._calendarCont == null
    )
      return;
    this.cleanUpEntityWindows();
    this._entityWindows = [];
    let missingEntityIndexes = [];
    for (let cachedImage of this._graphicEntityCache) {
      let entityWindow = this._entityTemplate.clone();
      let length = this._entityWindows.length;
      if (cachedImage != null) {
        let entityBitmap = entityWindow.findChildByName("entity_bitmap");
        if (entityBitmap != null) {
          entityBitmap.width = cachedImage.width;
          entityBitmap.height = cachedImage.height;
          entityBitmap.bitmap = cachedImage.clone();
        }
      } else missingEntityIndexes.push(length);
      let entityMouseRegion = entityWindow.findChildByName("entity_mouse_region");
      if (entityMouseRegion != null) {
        entityMouseRegion.procedure = this.entityMouseRegionWindowProcedure;
      }
      if (
        (this._states?.[length] === CalendarEntityStateEnums.INACTIVE ||
          this._states?.[length] === CalendarEntityStateEnums.COMPLETED ||
          this._states?.[length] === CalendarEntityStateEnums.UNKNOWN_STATE) &&
        entityMouseRegion
      ) {
        entityMouseRegion.visible = false;
      }
      entityWindow.visible = true;
      this._calendarCont.addChild(entityWindow);
      this._entityWindows.push(entityWindow);
      this.updateEntityIndicatorPanel(length, false);
    }
    this.repositionEntityWrappers();
    this.updateEntityVisibilities();
    let stripeMaskLeft = this._calendarCont.findChildByName("stripe_mask_left");
    if (stripeMaskLeft) {
      this._calendarCont.setChildIndex(stripeMaskLeft, this._calendarCont.numChildren - 1);
    }
    let stripeMaskRight = this._calendarCont.findChildByName("stripe_mask_right");
    if (stripeMaskRight) {
      this._calendarCont.setChildIndex(stripeMaskRight, this._calendarCont.numChildren - 1);
    }
    let buttonLeft = this._calendarCont.findChildByName("button_left");
    if (buttonLeft) {
      this._calendarCont.setChildIndex(buttonLeft, this._calendarCont.numChildren - 1);
    }
    let buttonRightWindow = this._calendarCont.findChildByName("button_right");
    if (buttonRightWindow) {
      this._calendarCont.setChildIndex(buttonRightWindow, this._calendarCont.numChildren - 1);
    }
    for (let missingIndex of missingEntityIndexes)
      this.retrieveEntityImageAsset(
        missingIndex + 1,
        this._states?.[missingIndex] ?? CalendarEntityStateEnums.UNKNOWN_STATE,
      );
    if (this._states?.[this._mainWindow.currentDay - 1] === CalendarEntityStateEnums.ACTIVE) {
      this.startFlashingAtIndex(this._mainWindow.currentDay - 1);
    }
  }
  get firstVisibleIndex() {
    let index = this._viewIndex - 1;
    return index < 0 ? 0 : index;
  }
  get lastVisibleIndex() {
    let lastIndexInView = this._viewIndex + Calendar.ENTITIES_PER_VIEW + 1;
    let lastEntityIndex = this._totalEntityCount - 1;
    return lastIndexInView > lastEntityIndex ? lastEntityIndex : lastIndexInView;
  }
  areViewableEntityBitmapsInitialized() {
    if (this._graphicEntityCache == null) return false;
    for (let i = this.firstVisibleIndex; i <= this.lastVisibleIndex; i++)
      if (this._graphicEntityCache[i] == null) return false;
    return true;
  }
  get firstBgIndex() {
    let backgroundSliceOffset = this.getBackgroundSliceOffset(this._viewIndex);
    let imageIndexForOffset = this._backgroundRenderer?.getImageIndexForOffset(backgroundSliceOffset) ?? -1;
    return imageIndexForOffset < 0 ? 0 : imageIndexForOffset;
  }
  get lastBgIndex() {
    let backgroundSliceOffset = this.getBackgroundSliceOffset(this._viewIndex);
    return this._backgroundRenderer?.getImageIndexForOffset(backgroundSliceOffset + 640) ?? 0;
  }
  areViewableBackgroundBitmapsInitialized() {
    if (this._backgroundImageCache == null) return false;
    for (let i = this.firstBgIndex; i <= this.lastBgIndex; i++) if (this._backgroundImageCache[i] == null) return false;
    return true;
  }
  updateEntityIndicatorPanel(entityIndex, hovered) {
    if (this._entityWindows == null || entityIndex < 0 || entityIndex >= this._entityWindows.length) return;
    let entityIndicator = this._entityWindows[entityIndex].findChildByName("entity_indicator");
    let color =
      CalendarEntityStateEnums.INDICATOR_COLOR[this._states?.[entityIndex] ?? CalendarEntityStateEnums.ACTIVE] ?? 0;
    if (hovered) {
      color += 2105376;
    }
    if (this._flashingEntityIndex !== entityIndex && entityIndicator != null) {
      entityIndicator.color = color;
    }
    let entityIndicatorStatus = this._entityWindows[entityIndex].findChildByName("entity_indicator_status");
    if (entityIndicatorStatus != null)
      if (this._states?.[entityIndex] === CalendarEntityStateEnums.COMPLETED) {
        let content = this.getQuestEngineAssets().getAssetByName("calendar_quest_complete")?.content;
        if (content != null) {
          entityIndicatorStatus.width = content.width;
          entityIndicatorStatus.height = content.height;
          entityIndicatorStatus.bitmap = content.clone();
        }
      } else entityIndicatorStatus.bitmap = null;
    let entityIndicatorText = entityIndicator?.findChildByName("entity_indicator_text");
    let questByEntityWindowIndex = this.getQuestByEntityWindowIndex(entityIndex);
    if (entityIndicatorText != null)
      if (questByEntityWindowIndex != null)
        entityIndicatorText.text = this._questEngine?.getCampaignName(questByEntityWindowIndex) ?? "";
      else {
        let campaignLocalizationKeyForCode = QuestMessageData.getCampaignLocalizationKeyForCode(
          `${this._questEngine?.getSeasonalCampaignCodePrefix() ?? ""}_${entityIndex + 1}`,
        );
        entityIndicatorText.text = this._questEngine?.getCampaignNameByCode(campaignLocalizationKeyForCode) ?? "";
      }
  }
  retrieveEntityImageAsset(day, state, skipDownload = false) {
    let assetName = `${Calendar.ENTITY_IMAGE_PREFIX}${day}`;
    switch (state) {
      case CalendarEntityStateEnums.ACTIVE:
      case CalendarEntityStateEnums.INACTIVE:
      case CalendarEntityStateEnums.UNKNOWN_STATE:
        assetName += Calendar.ENTITY_IMAGE_UNCOMPLETE_POSTFIX;
        break;
      case CalendarEntityStateEnums.COMPLETED:
        assetName += Calendar.ENTITY_IMAGE_COMPLETED_POSTFIX;
        break;
    }
    if (this._states) {
      this._states[day - 1] = state;
    }
    this._entityIndexByAssetName?.setProperty(assetName, day - 1);
    if (this.getQuestEngineAssets().getAssetByName(assetName) != null) {
      this.assignEntityBitmapToCacheByAssetName(assetName);
      this.initializeEntitiesIfAllImagesInCache();
    } else {
      if (!skipDownload) {
        this.loadAssetFromImageGallery(assetName, this.onEntityImageAssetDownloaded);
      }
    }
  }
  retrieveBackgroundImageAsset(index) {
    let assetName = `${Calendar.BG_IMAGE_PREFIX}${index + 1}`;
    if (this._bgAssetNameArray != null) {
      this._bgAssetNameArray[index] = assetName;
    }
    if (this.getQuestEngineAssets().getAssetByName(assetName) != null) {
      this.assignBackgroundBitmapToCacheByAssetName(assetName);
      this.initializeBackgroundRendererIfAllImagesInCache();
    } else {
      this.loadAssetFromImageGallery(assetName, this.onBackgroundImageAssetDownloaded);
    }
  }
  loadAssetFromImageGallery(assetName, callback) {
    let url = `${this._imageGalleryHost}${assetName}.png`;
    let urlRequest = new URLRequest(url);
    let assetFromFile = this.getQuestEngineAssets().loadAssetFromFile(assetName, urlRequest, "image/png");
    if (assetFromFile != null && !assetFromFile.disposed) {
      assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, callback);
      assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, callback);
    }
  }
  onBackgroundImageAssetDownloaded = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.assignBackgroundBitmapToCacheByAssetName(target.assetName);
    }
    this.initializeBackgroundRendererIfAllImagesInCache();
  }, "onBackgroundImageAssetDownloaded");
  onEntityImageAssetDownloaded = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.assignEntityBitmapToCacheByAssetName(target.assetName);
    }
    this.initializeEntitiesIfAllImagesInCache();
  }, "onEntityImageAssetDownloaded");
  assignBackgroundBitmapToCacheByAssetName(assetName) {
    let index = this._bgAssetNameArray?.indexOf(assetName) ?? -1;
    if (index === -1 || this._backgroundImageCache == null) return;
    let asset = this.getQuestEngineAssets().getAssetByName(assetName);
    this._backgroundImageCache[index] = asset?.content ?? new BitmapData(640, 320);
  }
  assignEntityBitmapToCacheByAssetName(assetName) {
    let asset = this.getQuestEngineAssets().getAssetByName(assetName);
    let value = this._entityIndexByAssetName?.getValue(assetName) ?? -1;
    if (!(value === -1 || this._graphicEntityCache == null || value >= this._graphicEntityCache.length)) {
      this._graphicEntityCache[value] = asset?.content ?? new BitmapData(1, 1, true, 0);
    }
  }
  repositionEntityWrappers() {
    if (this._entityWindows != null)
      for (let i = 0; i < this._entityWindows.length; i++)
        this._entityWindows[i].x =
          (i - this._viewIndex) * Calendar.ENTITY_SPACING + this._scrollAnimationOffset + Calendar.ENTITIES_LEFT_MARGIN;
  }
  getBackgroundSliceOffset(viewIndex) {
    return viewIndex * Calendar.ENTITY_SPACING;
  }
  assignCurrentBackgroundSlice() {
    let slice =
      this._backgroundRenderer?.getSlice(
        this.getBackgroundSliceOffset(this._viewIndex),
        this._calendarCont?.width ?? 1,
      ) ?? null;
    if (!(slice == null || this._backgroundSlice == null)) {
      this._backgroundSlice.x = 0;
      this._backgroundSlice.width = slice.width;
      this._backgroundSlice.height = slice.height;
      this._backgroundSlice.bitmap = slice.clone();
    }
  }
  assignScrollableBackgroundSlice(targetViewIndex) {
    if (this._backgroundRenderer == null || this._calendarCont == null || this._backgroundSlice == null) return;
    let slice = null;
    if (targetViewIndex < this._viewIndex) {
      let indexDelta = this._viewIndex - targetViewIndex;
      let backgroundSliceOffset = this.getBackgroundSliceOffset(targetViewIndex);
      slice = this._backgroundRenderer.getSlice(
        backgroundSliceOffset,
        this._calendarCont.width + Calendar.ENTITY_SPACING * indexDelta,
      );
      this._backgroundSliceBaseX = -(Calendar.ENTITY_SPACING * indexDelta);
    } else {
      let indexDelta = targetViewIndex - this._viewIndex;
      let sliceWidth = Calendar.ENTITY_SPACING * indexDelta + this._calendarCont.width;
      slice = this._backgroundRenderer.getSlice(this.getBackgroundSliceOffset(this._viewIndex), sliceWidth);
      this._backgroundSliceBaseX = 0;
    }
    this._backgroundSlice.x = this._backgroundSliceBaseX;
    if (slice != null) {
      this._backgroundSlice.width = slice.width;
      this._backgroundSlice.height = slice.height;
      this._backgroundSlice.bitmap = slice.clone();
    }
  }
  repositionBackgroundSlice() {
    if (this._backgroundSlice != null) {
      this._backgroundSlice.x = this._backgroundSliceBaseX + this._scrollAnimationOffset;
    }
  }
  scrollToIndex(viewIndex) {
    if (
      viewIndex < 0 ||
      viewIndex >= this._totalEntityCount ||
      (this._scrollAnimationTimer != null && this._scrollAnimationTimer.running)
    )
      return;
    if (!this.areViewableEntityBitmapsInitialized()) {
      this._viewIndex = viewIndex;
      this.enableScrollArrowsByViewIndex();
      return;
    }
    let previousViewIndex = this._viewIndex;
    this._viewIndex = viewIndex;
    if (this.areViewableBackgroundBitmapsInitialized()) {
      this._viewIndex = previousViewIndex;
      this.assignScrollableBackgroundSlice(viewIndex);
      this.updateEntityVisibilities(true, viewIndex - this._viewIndex);
      this._scrollStepPerTick = -(Calendar.ENTITY_SPACING * (viewIndex - this._viewIndex)) / 10;
      this._scrollAnimationTimer = new Timer(10, 10);
      this._scrollAnimationTimer.addEventListener(TimerEvent.TIMER, this.onAnimateScroll);
      this._scrollAnimationTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAnimateScroll);
      this._scrollAnimationTimer.start();
    } else {
      this._viewIndex = previousViewIndex;
    }
  }
  get maxScrollRightIndex() {
    return this._maximumEntities - 7;
  }
  enableScrollArrowsByViewIndex() {
    if (this._viewIndex > 0) {
      this._left_arrow?.activate();
    } else {
      this._left_arrow?.deactivate();
    }
    if (
      this._viewIndex <
      Math.min(this._totalEntityCount - Calendar.GO_TO_DAY_LEAD_ENTITIES - 1, this.maxScrollRightIndex)
    ) {
      this._right_arrow?.activate();
    } else {
      this._right_arrow?.deactivate();
    }
  }
  updateEntityVisibilities(animated = false, scrollDelta = 0) {
    if (this._entityWindows == null) return;
    let firstIndex = this._viewIndex - 1;
    if (animated && scrollDelta < 0) {
      firstIndex += scrollDelta;
    }
    let lastIndex = this._viewIndex + Calendar.ENTITIES_PER_VIEW + 1;
    if (animated && scrollDelta > 0) {
      lastIndex += scrollDelta;
    }
    for (let i = 0; i < this._entityWindows.length; i++)
      if (i < firstIndex || i > lastIndex) this._entityWindows[i].visible = false;
      else {
        this._entityWindows[i].visible = true;
        let entityMouseRegion = this._entityWindows[i].getChildByName("entity_mouse_region");
        if (i === firstIndex || i === lastIndex) {
          if (entityMouseRegion) {
            entityMouseRegion.visible = false;
          }
        } else {
          if (this._states?.[i] === CalendarEntityStateEnums.ACTIVE && entityMouseRegion) {
            entityMouseRegion.visible = true;
          }
        }
      }
  }
  onAnimateScroll = __name((event) => {
    switch (event.type) {
      case TimerEvent.TIMER:
        this._scrollAnimationOffset += this._scrollStepPerTick;
        this.repositionBackgroundSlice();
        this.repositionEntityWrappers();
        break;
      case TimerEvent.TIMER_COMPLETE:
        this._scrollAnimationOffset = 0;
        this._viewIndex += this._scrollStepPerTick > 0 ? -1 : 1;
        this.assignCurrentBackgroundSlice();
        this.repositionEntityWrappers();
        this.enableScrollArrowsByViewIndex();
        this.updateEntityVisibilities();
        this._scrollAnimationTimer?.removeEventListener(TimerEvent.TIMER, this.onAnimateScroll);
        this._scrollAnimationTimer?.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onAnimateScroll);
        break;
    }
  }, "onAnimateScroll");
  scrollArrowProcedure = __name((event, window) => {
    if (event.type === WindowMouseEvent.DOWN)
      switch (window.name) {
        case "button_left":
          this._leftArrowPressed = true;
          break;
        case "button_right":
          this._rightArrowPressed = true;
          break;
      }
    if (event.type === WindowMouseEvent.UP || event.type === WindowMouseEvent.UP_OUTSIDE) {
      this._leftArrowPressed = false;
      this._rightArrowPressed = false;
    }
  }, "scrollArrowProcedure");
  entityMouseRegionWindowProcedure = __name((event, window) => {
    if (window.name !== "entity_mouse_region" || this._entityWindows == null) return;
    let index = this._entityWindows.indexOf(window.parent);
    if (event.type === WindowMouseEvent.CLICK) {
      let questByEntityWindowIndex = this.getQuestByEntityWindowIndex(index);
      if (questByEntityWindowIndex != null) {
        this._questEngine?.questController.questDetails.openDetails(questByEntityWindowIndex, true);
      }
    }
    if (event.type === WindowMouseEvent.OVER) {
      this.updateEntityIndicatorPanel(index, true);
      this._hoveredEntityIndex = index;
    }
    if (event.type === WindowMouseEvent.OUT) {
      this.updateEntityIndicatorPanel(index, false);
      this._hoveredEntityIndex = -1;
    }
  }, "entityMouseRegionWindowProcedure");
  getQuestByEntityWindowIndex(entityIndex) {
    for (let quest of this._quests) if (quest.sortOrder - 1 === entityIndex) return quest;
    return null;
  }
  static adjustBrightness(color, amount) {
    let red = Math.min(255, Math.max(0, ((color >> 16) & 255) + amount));
    let green = Math.min(255, Math.max(0, ((color >> 8) & 255) + amount));
    let blue = Math.min(255, Math.max(0, (color & 255) + amount));
    return ((red & 255) << 16) + ((green & 255) << 8) + (blue & 255);
  }
  startFlashingAtIndex(flashingEntityIndex) {
    if (!(flashingEntityIndex < 0 || flashingEntityIndex >= this._totalEntityCount)) {
      this._flashingEntityIndex = flashingEntityIndex;
      this._flashElapsedMs = 0;
    }
  }
  stopFlashing() {
    this._flashingEntityIndex = -1;
  }
  onDateRefreshTimer = __name((event) => {
    let date = new Date();
    if (this._lastRefreshDayOfMonth !== date.getDate()) {
      this._questEngine?.requestSeasonalQuests();
    }
    this._lastRefreshDayOfMonth = date.getDate();
  }, "onDateRefreshTimer");
  getQuestEngineAssets() {
    if (this._questEngine == null) throw new Error("Calendar quest engine is not available.");
    return this._questEngine.assets;
  }
};
