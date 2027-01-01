var glowFrameSize = 36;
var burstTickCount = 48;
var glowFramesShort = [0, 1];
var glowFramesWide = [0, 2, 4, 6, 10, 12, 14];
var glowFramesSix = [0, 1, 2, 3, 4, 5];
var glowFramesByColor = [
  glowFramesShort,
  glowFramesShort,
  [1],
  glowFramesWide,
  glowFramesSix,
  glowFramesSix,
  glowFramesShort,
  glowFramesWide,
  glowFramesShort,
];
var burstConfigA = {
  id: 1,
  count: 300,
  rate: 30,
  pulse: 1,
  warmupTicks: 20,
  force: 280,
  friction: 0.15,
  energy: 170,
  life: 20,
  blend: 0.5,
  frames: 2,
};
var burstConfigB = {
  id: 2,
  count: 300,
  rate: 40,
  pulse: 1,
  warmupTicks: 15,
  force: 300,
  friction: 0.15,
  energy: 150,
  life: 150,
  blend: 1,
  frames: 2,
};
var burstConfigPlane = {
  id: 3,
  count: 150,
  rate: 30,
  pulse: 1,
  warmupTicks: 5,
  force: 570,
  friction: 0.25,
  energy: 290,
  life: 100,
  blend: 1,
  frames: 2,
};
var burstConfigPulse = {
  id: 4,
  count: 300,
  rate: 20,
  pulse: 4,
  warmupTicks: 15,
  force: 370,
  friction: 0.13,
  energy: 120,
  life: 20,
  blend: 1,
  frames: 22,
};
var burstConfigLong = {
  id: 6,
  count: 280,
  rate: 70,
  pulse: 15,
  warmupTicks: 22,
  force: 380,
  friction: 0.15,
  energy: 160,
  life: 40,
  blend: 0.35,
  frames: 24,
};
var burstConfigsByColor = [
  burstConfigA,
  burstConfigB,
  burstConfigPlane,
  burstConfigPulse,
  burstConfigLong,
  null,
  burstConfigA,
  burstConfigPulse,
  burstConfigB,
];
var colorOrder = [2, 3, 0, 4, 1, 6, 7, 8];
var FireworkBurst = class {
  constructor(color) {
    this.color = color;
    this.canvas.width = this.canvas.height = 320;
    let config = burstConfigsByColor[color];
    let seed = 301 + config.id * 173;
    this.emitter_ = new FurnitureParticleSystemEmitter("Picnic", -1, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    });
    this.emitter_.addParticleConfiguration(config.life, false, [], false);
    this.emitter_.setup(
      config.count,
      config.rate,
      config.force,
      new Vector3d(0, -1, 0),
      20,
      config.friction,
      config === burstConfigPlane ? "plane" : "sphere",
      config.energy,
      config.warmupTicks,
      config.pulse,
    );
    for (let i = 0; i < config.warmupTicks; i++) this.emitter_.update();
  }
  static {
    __name(this, "FireworkBurst");
  }
  canvas = document.createElement("canvas");
  context_ = this.canvas.getContext("2d", { alpha: false });
  emitter_;
  _tick = -1;
  _origin = 0;
  used = false;
  get tick() {
    return this._tick;
  }
  advance(glowSheet, targetTick) {
    let config = burstConfigsByColor[this.color];
    let ctx = this.context_;
    for (; this._tick < targetTick;) {
      this.emitter_.update();
      this._tick++;
      if (this._tick === 0) {
        this._origin = Math.round(this.emitter_.y);
      }
      ctx.globalAlpha = config.blend;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.globalAlpha = 1;
      for (let particle of this.emitter_.particles) {
        let drawX = Math.floor(160 + particle.x - particle.z);
        let drawY = Math.floor(160 + particle.y - this._origin + (particle.x + particle.z) / 2);
        ctx.drawImage(
          glowSheet,
          (particle.age % config.frames) * glowFrameSize,
          this.color * glowFrameSize,
          glowFrameSize,
          glowFrameSize,
          drawX - glowFrameSize / 2,
          drawY - glowFrameSize / 2,
          glowFrameSize,
          glowFrameSize,
        );
      }
    }
  }
  dispose() {
    this.emitter_.dispose();
    this.canvas.width = 0;
  }
};
var PicnicBlasterPainter = class {
  constructor(glowSource, sky, overlayElement) {
    this._sky = sky;
    this._overlayElement = overlayElement;
    this._glows = glowSource.getSyncedSurfaceCanvas();
    this._transform = overlayElement.getTransform();
    this.skyBackup.width = sky.canvas.width;
    this.skyBackup.height = sky.canvas.height;
    this.skyBackup.getContext("2d").drawImage(sky.canvas, 0, 0);
    sky.resetTransform();
  }
  static {
    __name(this, "PicnicBlasterPainter");
  }
  bursts = new Map();
  skyBackup = document.createElement("canvas");
  _glows;
  _transform;
  _renderTimestamp = 0;
  _index = 0;
  begin(renderTimestamp) {
    this._transform = this._overlayElement.getTransform();
    this._renderTimestamp = renderTimestamp;
    this._index = 0;
    this._sky.globalCompositeOperation = "source-over";
    this._sky.globalAlpha = 1;
    this._sky.drawImage(this.skyBackup, 0, 0);
    this._sky.globalCompositeOperation = "lighter";
    this._overlayElement.save();
    this._overlayElement.resetTransform();
    this._overlayElement.imageSmoothingEnabled = false;
  }
  end() {
    this._overlayElement.restore();
    for (let [key, burst] of this.bursts) {
      if (!burst.used) {
        burst.dispose();
        this.bursts.delete(key);
      }
      burst.used = false;
    }
  }
  drawBurst(key, progress, x, y, color, isSecondary = false) {
    let tick = Math.floor(progress * (isSecondary ? 17 : 24));
    if (tick < 0 || tick >= burstTickCount) return;
    let burst = this.bursts.get(key);
    if (!burst || burst.color !== color || tick < burst.tick) {
      burst?.dispose();
      burst = new FireworkBurst(color);
      this.bursts.set(key, burst);
    }
    burst.used = true;
    burst.advance(this._glows, tick);
    let fade = isSecondary ? 0.9 - 0.6 * Math.min(1, progress / 1.1) : 1;
    let { a: transform, d: transform2, e: transform3, f: transform4 } = this._transform;
    this._sky.globalAlpha = Math.min(1, (burstTickCount - tick) / 13) * fade;
    this._sky.drawImage(
      burst.canvas,
      Math.round(x * transform + transform3) - 160,
      Math.round(y * transform2 + transform4) - 160,
    );
  }
  drawGlow(x, y, colorIndex, alpha, burstKey) {
    if (alpha <= 0.01) return;
    let config = burstConfigsByColor[colorIndex];
    let frames = glowFramesByColor[colorIndex];
    let frame =
      frames[Math.floor(this._renderTimestamp * 12 + (burstKey ?? this._index++) * frames.length) % frames.length];
    let { a: transform, d: transform2, e: transform3, f: transform4 } = this._transform;
    let hasBurstKey = burstKey != null;
    let target = hasBurstKey ? this._sky : this._overlayElement;
    let alphaScale = colorIndex === 4 ? 0.85 : colorIndex === 5 || config === burstConfigPulse ? 1.16 : 1.45;
    target.globalAlpha = Math.min(1, alpha * (hasBurstKey ? alphaScale : 1.36));
    target.drawImage(
      this._glows,
      frame * glowFrameSize + 15,
      colorIndex * glowFrameSize + 15,
      6,
      6,
      Math.round(x * transform + transform3) - 3,
      Math.round(y * transform2 + transform4) - 3,
      6,
      6,
    );
  }
  dispose() {
    for (let burst of this.bursts.values()) burst.dispose();
    this.bursts.clear();
    this.skyBackup.width = 0;
  }
};
