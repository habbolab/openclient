var Calendar = class Calendar {
  constructor(e, t) {
    this._questEngine = e;
    this._mainWindow = t;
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
  onQuests(e) {
    let t = new Date();
    this._lastRefreshDayOfMonth = t.getDate();
    let r = this._totalEntityCount;
    this._quests = [];
    this._highestAvailableQuestIndex = 0;
    for (let a of e)
      if (this._questEngine?.isSeasonalQuest(a)) {
        this._quests.push(a);
        if (this._highestAvailableQuestIndex < a.sortOrder - 1) {
          this._highestAvailableQuestIndex = a.sortOrder - 1;
        }
      }
    this._quests.sort((a, s) => a.sortOrder - s.sortOrder);
    this._maximumEntities =
      this._questEngine?.configuration?.getInteger("seasonalQuestCalendar.maximum.entities", this._maximumEntities) ??
      this._maximumEntities;
    this._totalEntityCount = Math.min(
      this._maximumEntities,
      this._highestAvailableQuestIndex + 1 + Calendar.SHOW_FUTURE_INACTIVE_ENTITIES_COUNT,
    );
    if (r !== -1 && this._totalEntityCount > r) {
      this.prepareImages();
    }
  }
  prepare(e) {
    this._imageGalleryHost = this._mainWindow.getCalendarImageGalleryHost();
    this._calendarCont = e.findChildByName("calendar_cont");
    this._backgroundSlice = e.findChildByName("background_slice");
    this._entityTemplate = e.findChildByName("entity_template");
    if (this._entityTemplate != null) {
      this._entityTemplate.visible = false;
    }
    this._backgroundRenderer = new CalendarBackgroundRenderer();
    this._left_arrow = new CalendarArrowButton(
      this.getQuestEngineAssets(),
      e.findChildByName("button_left"),
      CalendarArrowButton.DIRECTION_BACK,
      this.scrollArrowProcedure,
    );
    this._right_arrow = new CalendarArrowButton(
      this.getQuestEngineAssets(),
      e.findChildByName("button_right"),
      CalendarArrowButton.DIRECTION_NEXT,
      this.scrollArrowProcedure,
    );
    let t = e.findChildByName("stripe_mask_left");
    if (t != null) {
      t.bitmap = this.getQuestEngineAssets().getAssetByName("stripe_mask_L")?.content ?? null;
    }
    t = e.findChildByName("stripe_mask_right");
    if (t != null) {
      t.bitmap = this.getQuestEngineAssets().getAssetByName("stripe_mask_R")?.content ?? null;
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
    for (let e of this._quests) {
      let t = e.sortOrder - 1;
      let r = this._states?.[t] ?? CalendarEntityStateEnums.UNKNOWN_STATE;
      let a = e.completedCampaign ? CalendarEntityStateEnums.COMPLETED : r;
      if (a !== r) {
        this.retrieveEntityImageAsset(e.sortOrder, a);
        this.updateEntityIndicatorPanel(t, false);
        if (a === CalendarEntityStateEnums.COMPLETED && this._flashingEntityIndex === t) {
          this.stopFlashing();
        }
      }
    }
    this.initializeBackgroundRendererIfAllImagesInCache();
    this.initializeEntitiesIfAllImagesInCache();
  }
  goToDay(e) {
    this.scrollToIndex(Math.max(0, Math.min(e - Calendar.GO_TO_DAY_LEAD_ENTITIES, this.maxScrollRightIndex)));
  }
  update(e) {
    if (this._entityWindows != null && this._flashingEntityIndex !== -1 && this._states != null) {
      let t =
        CalendarEntityStateEnums.INDICATOR_COLOR[
          this._states[this._flashingEntityIndex] ?? CalendarEntityStateEnums.ACTIVE
        ] ?? 0;
      let r = (this._flashElapsedMs % Calendar.FLASH_PULSE_LENGHT_IN_MS) / Calendar.FLASH_PULSE_LENGHT_IN_MS;
      r = Math.abs(2 * (r > 0.5 ? r - 1 : r));
      let a = this._entityWindows[this._flashingEntityIndex]?.findChildByName("entity_indicator");
      if (a != null) {
        let s = r * Calendar.FLASH_MAX_BRIGHTNESS;
        if (this._hoveredEntityIndex === this._flashingEntityIndex) {
          s += 20;
        }
        a.color = Calendar.adjustBrightness(t, s);
      }
      this._flashElapsedMs += e;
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
    let e = Math.ceil(this._totalEntityCount / Calendar.ENTITIES_PER_VIEW) + 1;
    this._bgAssetNameArray = new Array(e);
    this._backgroundImageCache = new Array(e).fill(null);
    this._graphicEntityCache = new Array(this._totalEntityCount).fill(null);
    this._states = new Array(this._totalEntityCount);
    let t = [];
    for (let r = 0; r < e; r++) t.push(new BitmapData(640, 320, false, 16777215));
    this._backgroundRenderer?.initializeImageChain(t);
    for (let r = this.firstBgIndex; r <= this.lastBgIndex; r++) this.retrieveBackgroundImageAsset(r);
    this._entityIndexByAssetName?.dispose();
    this._entityIndexByAssetName = new HabboMap();
    for (let r of this._quests)
      if (r.sortOrder <= this._maximumEntities) {
        let a = r.completedCampaign ? CalendarEntityStateEnums.COMPLETED : CalendarEntityStateEnums.ACTIVE;
        let s = r.sortOrder - 1 >= this.firstVisibleIndex && r.sortOrder - 1 <= this.lastVisibleIndex;
        this.retrieveEntityImageAsset(r.sortOrder, a, !s);
      }
    if (this._quests.length < this._totalEntityCount)
      for (let r = this._highestAvailableQuestIndex + 1; r < this._totalEntityCount; r++)
        this.retrieveEntityImageAsset(r + 1, CalendarEntityStateEnums.INACTIVE, r > this.lastVisibleIndex);
    for (let r = 0; r < this._totalEntityCount; r++)
      if (this._states[r] == null) {
        this.retrieveEntityImageAsset(
          r + 1,
          CalendarEntityStateEnums.UNKNOWN_STATE,
          r < this.firstVisibleIndex || r > this.lastVisibleIndex,
        );
      }
  }
  initializeBackgroundRendererIfAllImagesInCache() {
    if (!this.areViewableBackgroundBitmapsInitialized() || this._backgroundImageCache == null) return;
    let e = [];
    let t = [];
    for (let r = 0; r < this._backgroundImageCache.length; r++) {
      let a = this._backgroundImageCache[r];
      if (a != null) {
        t.push(a);
      } else {
        t.push(new BitmapData(640, 320, false, 16777215));
        e.push(r);
      }
    }
    this._backgroundRenderer?.initializeImageChain(t);
    this.assignCurrentBackgroundSlice();
    for (let r of e) this.retrieveBackgroundImageAsset(r);
  }
  cleanUpEntityWindows() {
    if (!(this._entityWindows == null || this._calendarCont == null)) {
      for (let e of this._entityWindows) {
        this._calendarCont.removeChild(e);
        e.dispose();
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
    let e = [];
    for (let o of this._graphicEntityCache) {
      let d = this._entityTemplate.clone();
      let c = this._entityWindows.length;
      if (o != null) {
        let l = d.findChildByName("entity_bitmap");
        if (l != null) {
          l.width = o.width;
          l.height = o.height;
          l.bitmap = o.clone();
        }
      } else e.push(c);
      let f = d.findChildByName("entity_mouse_region");
      if (f != null) {
        f.procedure = this.entityMouseRegionWindowProcedure;
      }
      if (
        (this._states?.[c] === CalendarEntityStateEnums.INACTIVE ||
          this._states?.[c] === CalendarEntityStateEnums.COMPLETED ||
          this._states?.[c] === CalendarEntityStateEnums.UNKNOWN_STATE) &&
        f
      ) {
        f.visible = false;
      }
      d.visible = true;
      this._calendarCont.addChild(d);
      this._entityWindows.push(d);
      this.updateEntityIndicatorPanel(c, false);
    }
    this.repositionEntityWrappers();
    this.updateEntityVisibilities();
    let t = this._calendarCont.findChildByName("stripe_mask_left");
    if (t) {
      this._calendarCont.setChildIndex(t, this._calendarCont.numChildren - 1);
    }
    let r = this._calendarCont.findChildByName("stripe_mask_right");
    if (r) {
      this._calendarCont.setChildIndex(r, this._calendarCont.numChildren - 1);
    }
    let a = this._calendarCont.findChildByName("button_left");
    if (a) {
      this._calendarCont.setChildIndex(a, this._calendarCont.numChildren - 1);
    }
    let s = this._calendarCont.findChildByName("button_right");
    if (s) {
      this._calendarCont.setChildIndex(s, this._calendarCont.numChildren - 1);
    }
    for (let o of e) this.retrieveEntityImageAsset(o + 1, this._states?.[o] ?? CalendarEntityStateEnums.UNKNOWN_STATE);
    if (this._states?.[this._mainWindow.currentDay - 1] === CalendarEntityStateEnums.ACTIVE) {
      this.startFlashingAtIndex(this._mainWindow.currentDay - 1);
    }
  }
  get firstVisibleIndex() {
    let e = this._viewIndex - 1;
    return e < 0 ? 0 : e;
  }
  get lastVisibleIndex() {
    let e = this._viewIndex + Calendar.ENTITIES_PER_VIEW + 1;
    let t = this._totalEntityCount - 1;
    return e > t ? t : e;
  }
  areViewableEntityBitmapsInitialized() {
    if (this._graphicEntityCache == null) return false;
    for (let e = this.firstVisibleIndex; e <= this.lastVisibleIndex; e++)
      if (this._graphicEntityCache[e] == null) return false;
    return true;
  }
  get firstBgIndex() {
    let e = this.getBackgroundSliceOffset(this._viewIndex);
    let t = this._backgroundRenderer?.getImageIndexForOffset(e) ?? -1;
    return t < 0 ? 0 : t;
  }
  get lastBgIndex() {
    let e = this.getBackgroundSliceOffset(this._viewIndex);
    return this._backgroundRenderer?.getImageIndexForOffset(e + 640) ?? 0;
  }
  areViewableBackgroundBitmapsInitialized() {
    if (this._backgroundImageCache == null) return false;
    for (let e = this.firstBgIndex; e <= this.lastBgIndex; e++) if (this._backgroundImageCache[e] == null) return false;
    return true;
  }
  updateEntityIndicatorPanel(e, t) {
    if (this._entityWindows == null || e < 0 || e >= this._entityWindows.length) return;
    let r = this._entityWindows[e].findChildByName("entity_indicator");
    let a = CalendarEntityStateEnums.INDICATOR_COLOR[this._states?.[e] ?? CalendarEntityStateEnums.ACTIVE] ?? 0;
    if (t) {
      a += 2105376;
    }
    if (this._flashingEntityIndex !== e && r != null) {
      r.color = a;
    }
    let s = this._entityWindows[e].findChildByName("entity_indicator_status");
    if (s != null)
      if (this._states?.[e] === CalendarEntityStateEnums.COMPLETED) {
        let c = this.getQuestEngineAssets().getAssetByName("calendar_quest_complete")?.content;
        if (c != null) {
          s.width = c.width;
          s.height = c.height;
          s.bitmap = c.clone();
        }
      } else s.bitmap = null;
    let o = r?.findChildByName("entity_indicator_text");
    let d = this.getQuestByEntityWindowIndex(e);
    if (o != null)
      if (d != null) o.text = this._questEngine?.getCampaignName(d) ?? "";
      else {
        let c = QuestMessageData.getCampaignLocalizationKeyForCode(
          `${this._questEngine?.getSeasonalCampaignCodePrefix() ?? ""}_${e + 1}`,
        );
        o.text = this._questEngine?.getCampaignNameByCode(c) ?? "";
      }
  }
  retrieveEntityImageAsset(e, t, r = false) {
    let a = `${Calendar.ENTITY_IMAGE_PREFIX}${e}`;
    switch (t) {
      case CalendarEntityStateEnums.ACTIVE:
      case CalendarEntityStateEnums.INACTIVE:
      case CalendarEntityStateEnums.UNKNOWN_STATE:
        a += Calendar.ENTITY_IMAGE_UNCOMPLETE_POSTFIX;
        break;
      case CalendarEntityStateEnums.COMPLETED:
        a += Calendar.ENTITY_IMAGE_COMPLETED_POSTFIX;
        break;
    }
    if (this._states) {
      this._states[e - 1] = t;
    }
    this._entityIndexByAssetName?.setProperty(a, e - 1);
    if (this.getQuestEngineAssets().getAssetByName(a) != null) {
      this.assignEntityBitmapToCacheByAssetName(a);
      this.initializeEntitiesIfAllImagesInCache();
    } else {
      if (!r) {
        this.loadAssetFromImageGallery(a, this.onEntityImageAssetDownloaded);
      }
    }
  }
  retrieveBackgroundImageAsset(e) {
    let t = `${Calendar.BG_IMAGE_PREFIX}${e + 1}`;
    if (this._bgAssetNameArray != null) {
      this._bgAssetNameArray[e] = t;
    }
    if (this.getQuestEngineAssets().getAssetByName(t) != null) {
      this.assignBackgroundBitmapToCacheByAssetName(t);
      this.initializeBackgroundRendererIfAllImagesInCache();
    } else {
      this.loadAssetFromImageGallery(t, this.onBackgroundImageAssetDownloaded);
    }
  }
  loadAssetFromImageGallery(e, t) {
    let r = `${this._imageGalleryHost}${e}.png`;
    let a = new URLRequest(r);
    let s = this.getQuestEngineAssets().loadAssetFromFile(e, a, "image/png");
    if (s != null && !s.disposed) {
      s.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, t);
      s.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, t);
    }
  }
  onBackgroundImageAssetDownloaded = __name((e) => {
    let t = e.target;
    if (t != null) {
      this.assignBackgroundBitmapToCacheByAssetName(t.assetName);
    }
    this.initializeBackgroundRendererIfAllImagesInCache();
  }, "onBackgroundImageAssetDownloaded");
  onEntityImageAssetDownloaded = __name((e) => {
    let t = e.target;
    if (t != null) {
      this.assignEntityBitmapToCacheByAssetName(t.assetName);
    }
    this.initializeEntitiesIfAllImagesInCache();
  }, "onEntityImageAssetDownloaded");
  assignBackgroundBitmapToCacheByAssetName(e) {
    let t = this._bgAssetNameArray?.indexOf(e) ?? -1;
    if (t === -1 || this._backgroundImageCache == null) return;
    let r = this.getQuestEngineAssets().getAssetByName(e);
    this._backgroundImageCache[t] = r?.content ?? new BitmapData(640, 320);
  }
  assignEntityBitmapToCacheByAssetName(e) {
    let t = this.getQuestEngineAssets().getAssetByName(e);
    let r = this._entityIndexByAssetName?.getValue(e) ?? -1;
    if (!(r === -1 || this._graphicEntityCache == null || r >= this._graphicEntityCache.length)) {
      this._graphicEntityCache[r] = t?.content ?? new BitmapData(1, 1, true, 0);
    }
  }
  repositionEntityWrappers() {
    if (this._entityWindows != null)
      for (let e = 0; e < this._entityWindows.length; e++)
        this._entityWindows[e].x =
          (e - this._viewIndex) * Calendar.ENTITY_SPACING + this._scrollAnimationOffset + Calendar.ENTITIES_LEFT_MARGIN;
  }
  getBackgroundSliceOffset(e) {
    return e * Calendar.ENTITY_SPACING;
  }
  assignCurrentBackgroundSlice() {
    let e =
      this._backgroundRenderer?.getSlice(
        this.getBackgroundSliceOffset(this._viewIndex),
        this._calendarCont?.width ?? 1,
      ) ?? null;
    if (!(e == null || this._backgroundSlice == null)) {
      this._backgroundSlice.x = 0;
      this._backgroundSlice.width = e.width;
      this._backgroundSlice.height = e.height;
      this._backgroundSlice.bitmap = e.clone();
    }
  }
  assignScrollableBackgroundSlice(e) {
    if (this._backgroundRenderer == null || this._calendarCont == null || this._backgroundSlice == null) return;
    let t = null;
    if (e < this._viewIndex) {
      let r = this._viewIndex - e;
      let a = this.getBackgroundSliceOffset(e);
      t = this._backgroundRenderer.getSlice(a, this._calendarCont.width + Calendar.ENTITY_SPACING * r);
      this._backgroundSliceBaseX = -(Calendar.ENTITY_SPACING * r);
    } else {
      let r = e - this._viewIndex;
      let a = Calendar.ENTITY_SPACING * r + this._calendarCont.width;
      t = this._backgroundRenderer.getSlice(this.getBackgroundSliceOffset(this._viewIndex), a);
      this._backgroundSliceBaseX = 0;
    }
    this._backgroundSlice.x = this._backgroundSliceBaseX;
    if (t != null) {
      this._backgroundSlice.width = t.width;
      this._backgroundSlice.height = t.height;
      this._backgroundSlice.bitmap = t.clone();
    }
  }
  repositionBackgroundSlice() {
    if (this._backgroundSlice != null) {
      this._backgroundSlice.x = this._backgroundSliceBaseX + this._scrollAnimationOffset;
    }
  }
  scrollToIndex(e) {
    if (
      e < 0 ||
      e >= this._totalEntityCount ||
      (this._scrollAnimationTimer != null && this._scrollAnimationTimer.running)
    )
      return;
    if (!this.areViewableEntityBitmapsInitialized()) {
      this._viewIndex = e;
      this.enableScrollArrowsByViewIndex();
      return;
    }
    let t = this._viewIndex;
    this._viewIndex = e;
    if (this.areViewableBackgroundBitmapsInitialized()) {
      this._viewIndex = t;
      this.assignScrollableBackgroundSlice(e);
      this.updateEntityVisibilities(true, e - this._viewIndex);
      this._scrollStepPerTick = -(Calendar.ENTITY_SPACING * (e - this._viewIndex)) / 10;
      this._scrollAnimationTimer = new Timer(10, 10);
      this._scrollAnimationTimer.addEventListener(TimerEvent.TIMER, this.onAnimateScroll);
      this._scrollAnimationTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAnimateScroll);
      this._scrollAnimationTimer.start();
    } else {
      this._viewIndex = t;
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
  updateEntityVisibilities(e = false, t = 0) {
    if (this._entityWindows == null) return;
    let r = this._viewIndex - 1;
    if (e && t < 0) {
      r += t;
    }
    let a = this._viewIndex + Calendar.ENTITIES_PER_VIEW + 1;
    if (e && t > 0) {
      a += t;
    }
    for (let s = 0; s < this._entityWindows.length; s++)
      if (s < r || s > a) this._entityWindows[s].visible = false;
      else {
        this._entityWindows[s].visible = true;
        let o = this._entityWindows[s].getChildByName("entity_mouse_region");
        if (s === r || s === a) {
          if (o) {
            o.visible = false;
          }
        } else {
          if (this._states?.[s] === CalendarEntityStateEnums.ACTIVE && o) {
            o.visible = true;
          }
        }
      }
  }
  onAnimateScroll = __name((e) => {
    switch (e.type) {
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
  scrollArrowProcedure = __name((e, t) => {
    if (e.type === WindowMouseEvent.DOWN)
      switch (t.name) {
        case "button_left":
          this._leftArrowPressed = true;
          break;
        case "button_right":
          this._rightArrowPressed = true;
          break;
      }
    if (e.type === WindowMouseEvent.UP || e.type === WindowMouseEvent.UP_OUTSIDE) {
      this._leftArrowPressed = false;
      this._rightArrowPressed = false;
    }
  }, "scrollArrowProcedure");
  entityMouseRegionWindowProcedure = __name((e, t) => {
    if (t.name !== "entity_mouse_region" || this._entityWindows == null) return;
    let r = this._entityWindows.indexOf(t.parent);
    if (e.type === WindowMouseEvent.CLICK) {
      let a = this.getQuestByEntityWindowIndex(r);
      if (a != null) {
        this._questEngine?.questController.questDetails.openDetails(a, true);
      }
    }
    if (e.type === WindowMouseEvent.OVER) {
      this.updateEntityIndicatorPanel(r, true);
      this._hoveredEntityIndex = r;
    }
    if (e.type === WindowMouseEvent.OUT) {
      this.updateEntityIndicatorPanel(r, false);
      this._hoveredEntityIndex = -1;
    }
  }, "entityMouseRegionWindowProcedure");
  getQuestByEntityWindowIndex(e) {
    for (let t of this._quests) if (t.sortOrder - 1 === e) return t;
    return null;
  }
  static adjustBrightness(e, t) {
    let r = Math.min(255, Math.max(0, ((e >> 16) & 255) + t));
    let a = Math.min(255, Math.max(0, ((e >> 8) & 255) + t));
    let s = Math.min(255, Math.max(0, (e & 255) + t));
    return ((r & 255) << 16) + ((a & 255) << 8) + (s & 255);
  }
  startFlashingAtIndex(e) {
    if (!(e < 0 || e >= this._totalEntityCount)) {
      this._flashingEntityIndex = e;
      this._flashElapsedMs = 0;
    }
  }
  stopFlashing() {
    this._flashingEntityIndex = -1;
  }
  onDateRefreshTimer = __name((e) => {
    let t = new Date();
    if (this._lastRefreshDayOfMonth !== t.getDate()) {
      this._questEngine?.requestSeasonalQuests();
    }
    this._lastRefreshDayOfMonth = t.getDate();
  }, "onDateRefreshTimer");
  getQuestEngineAssets() {
    if (this._questEngine == null) throw new Error("Calendar quest engine is not available.");
    return this._questEngine.assets;
  }
};
