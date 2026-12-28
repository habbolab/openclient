var HolidayHeaderAnimation = class HolidayHeaderAnimation {
  constructor(frame, background, header, view, roomEvents) {
    this._frame = frame;
    this._background_ = background;
    this._header = header;
    this._view = view;
    this._roomEvents = roomEvents;
    this._shade = this.asset("wired_holidays_shade_png");
    this._snow = this.asset("wired_holidays_snow_png");
    view.window.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, false);
    view.bitmapWindow.disposesBitmap = true;
    background.addChild(view.window);
    this._timer.addEventListener(TimerEvent.TIMER, this.update);
    frame.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_ADDED, this.start);
    frame.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_REMOVED, this.stop);
    if (frame.parent) {
      this.start();
    }
  }
  static {
    __name(this, "HolidayHeaderAnimation");
  }
  static FPS = 16;
  static FIREWORK_SIZE = 48;
  static CELEBRATION_WIDTH = 96;
  static CELEBRATION_HEIGHT = 64;
  static SNOW_CYCLE = 64;
  static TEXT_FADE = new ColorTransform(1, 1, 1, 0.2);
  _timer = new Timer(1e3 / HolidayHeaderAnimation.FPS);
  _rect = new FlashRectangle();
  _point = new FlashPoint();
  _newYear = false;
  _sky;
  _shade;
  _textBounds = new FlashRectangle();
  _fadeBitmap = null;
  _snow;
  _burst;
  asset(name) {
    return this._roomEvents.assets.getAssetByName(name).content;
  }
  start = __name(() => {
    let date = new Date();
    this._newYear = date.getUTCMonth() === 0 || (date.getUTCMonth() === 11 && date.getUTCDate() >= 26);
    this._sky = this.asset(this._newYear ? "wired_holidays_city_png" : "wired_holidays_sky_png");
    this._burst = this.asset(this._newYear ? "wired_holidays_celebration_png" : "wired_holidays_fireworks_png");
    this.update();
    this._timer.start();
  }, "start");
  stop = __name(() => {
    this._timer.stop();
    this._view.bitmapWindow.bitmap = null;
    this._fadeBitmap?.dispose();
    this._fadeBitmap = null;
  }, "stop");
  update = __name(() => {
    if (this._frame.disposed || !this._frame.parent) {
      this._timer.stop();
      return;
    }
    if (this._frame.visible) {
      this.render(Math.floor((getTimer() * HolidayHeaderAnimation.FPS) / 1e3));
    }
  }, "update");
  render(frame) {
    let width = Math.min(this._background_.width, this._snow.width - 16);
    let height = Math.min(this._background_.height, this._sky.height);
    if (width <= 0 || height <= 0) return;
    let bitmapWindow = this._view.bitmapWindow;
    let bitmap = bitmapWindow.bitmap;
    if (!bitmap || bitmap.width !== width || bitmap.height !== height) {
      bitmap = new BitmapData(width, height, true, 0);
      bitmapWindow.x = this._background_.width - width;
      bitmapWindow.y = this._background_.height - height;
    }
    let rect = this._rect;
    let point = this._point;
    rect.x = this._sky.width - width;
    rect.y = this._sky.height - height;
    rect.width = width;
    rect.height = height;
    point.x = point.y = 0;
    bitmap.copyPixels(this._sky, rect, point);
    let cycleLength = HolidayHeaderAnimation.FPS * (this._newYear ? 15 : 6);
    let cycleFrame = frame % cycleLength;
    rect.width = this._newYear ? HolidayHeaderAnimation.CELEBRATION_WIDTH : HolidayHeaderAnimation.FIREWORK_SIZE;
    rect.height = this._newYear ? HolidayHeaderAnimation.CELEBRATION_HEIGHT : HolidayHeaderAnimation.FIREWORK_SIZE;
    let columns = this._burst.width / rect.width;
    let burstFrames = columns * (this._newYear ? 4 : 1);
    if (cycleFrame < burstFrames) {
      let cycleIndex = Math.floor(frame / cycleLength);
      let frameIndex = cycleIndex * burstFrames + cycleFrame;
      rect.x = (frameIndex % columns) * rect.width;
      rect.y = (Math.floor(frameIndex / columns) * rect.height) % this._burst.height;
      if (this._newYear) {
        this.drawCelebration(bitmap, width - rect.width);
      } else {
        point.x = width - (cycleIndex % 2 === 0 ? 77 : 67);
        point.y = 2;
        bitmap.copyPixels(this._burst, rect, point, null, null, true);
      }
    }
    rect.width = width;
    rect.height = height;
    point.x = point.y = 0;
    let snowLayers = this._newYear ? 1 : 2;
    for (let i = 0; i < snowLayers; i++) {
      rect.x = 8 + Math.round(7 * Math.sin(frame / 27 + i));
      rect.y = ((i + 1) * this._snow.height) / 2 - height - ((frame * (i + 1)) % HolidayHeaderAnimation.SNOW_CYCLE);
      bitmap.copyPixels(this._snow, rect, point, null, null, true);
    }
    if (
      !this._newYear &&
      (this._header.textWidth_ + 94 > width || (height > 72 && width < 360) || this._header.headerSourceTypeSelector)
    ) {
      let shade = this._shade;
      point.x = width - shade.width;
      point.y = height - shade.height;
      rect.x = rect.y = 0;
      rect.width = shade.width;
      rect.height = shade.height;
      bitmap.copyPixels(shade, rect, point, null, null, true);
    }
    if (bitmapWindow.y === 0) {
      rect.height = 1;
      for (let i = 0; i < 3; i++) {
        rect.y = i;
        rect.width = i === 0 ? 3 : 1;
        if (bitmapWindow.x === 0) {
          rect.x = 0;
          bitmap.fillRect(rect, 0);
        }
        rect.x = width - rect.width;
        bitmap.fillRect(rect, 0);
      }
    }
    bitmapWindow.bitmap = bitmap;
  }
  drawCelebration(target, x) {
    let bounds = this._textBounds;
    let point = this._point;
    this._header.getTextBounds(bounds);
    this._view.bitmapWindow.getGlobalPosition(point);
    bounds.offset(-point.x - x, -point.y);
    point.x = x;
    point.y = 0;
    if (bounds.right <= 0) {
      target.copyPixels(this._burst, this._rect, point, null, null, true);
      return;
    }
    let faded = (this._fadeBitmap ??= new BitmapData(
      HolidayHeaderAnimation.CELEBRATION_WIDTH,
      HolidayHeaderAnimation.CELEBRATION_HEIGHT,
      true,
      0,
    ));
    point.x = 0;
    faded.copyPixels(this._burst, this._rect, point);
    faded.colorTransform(bounds, HolidayHeaderAnimation.TEXT_FADE);
    point.x = x;
    target.copyPixels(faded, faded.rect, point, null, null, true);
  }
  dispose() {
    this.stop();
    this._frame.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_ADDED, this.start);
    this._frame.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_REMOVED, this.stop);
    this._timer.removeEventListener(TimerEvent.TIMER, this.update);
    this._view.dispose();
  }
};
