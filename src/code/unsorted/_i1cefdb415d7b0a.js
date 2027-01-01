var __w7 = 36;
var __j1t = 48;
var __tPe = [0, 1];
var __Q1t = [0, 2, 4, 6, 10, 12, 14];
var __Y1t = [0, 1, 2, 3, 4, 5];
var __oQr = [__tPe, __tPe, [1], __Q1t, __Y1t, __Y1t, __tPe, __Q1t, __tPe];
var __X1t = {
  id: 1,
  count: 300,
  rate: 30,
  pulse: 1,
  _ra200be097e2839: 20,
  force: 280,
  friction: 0.15,
  energy: 170,
  life: 20,
  blend: 0.5,
  frames: 2,
};
var __K1t = {
  id: 2,
  count: 300,
  rate: 40,
  pulse: 1,
  _ra200be097e2839: 15,
  force: 300,
  friction: 0.15,
  energy: 150,
  life: 150,
  blend: 1,
  frames: 2,
};
var __$1t = {
  id: 3,
  count: 150,
  rate: 30,
  pulse: 1,
  _ra200be097e2839: 5,
  force: 570,
  friction: 0.25,
  energy: 290,
  life: 100,
  blend: 1,
  frames: 2,
};
var __z$e = {
  id: 4,
  count: 300,
  rate: 20,
  pulse: 4,
  _ra200be097e2839: 15,
  force: 370,
  friction: 0.13,
  energy: 120,
  life: 20,
  blend: 1,
  frames: 22,
};
var __dQr = {
  id: 6,
  count: 280,
  rate: 70,
  pulse: 15,
  _ra200be097e2839: 22,
  force: 380,
  friction: 0.15,
  energy: 160,
  life: 40,
  blend: 0.35,
  frames: 24,
};
var __j$e = [__X1t, __K1t, __$1t, __z$e, __dQr, null, __X1t, __z$e, __K1t];
var __Ay = [2, 3, 0, 4, 1, 6, 7, 8];
var _i1cefdb415d7b0a = class {
  constructor(color) {
    this.color = color;
    this.canvas.width = this.canvas.height = 320;
    let t = __j$e[color];
    let r = 301 + t.id * 173;
    this._r20a88984b8d894 = new FurnitureParticleSystemEmitter("Picnic", -1, () => {
      r = (Math.imul(r, 1664525) + 1013904223) >>> 0;
      return r / 4294967296;
    });
    this._r20a88984b8d894.addParticleConfiguration(t.life, false, [], false);
    this._r20a88984b8d894.setup(
      t.count,
      t.rate,
      t.force,
      new Vector3d(0, -1, 0),
      20,
      t.friction,
      t === __$1t ? "plane" : "sphere",
      t.energy,
      t._ra200be097e2839,
      t.pulse,
    );
    for (let i = 0; i < t._ra200be097e2839; i++) this._r20a88984b8d894.update();
  }
  static {
    __name(this, "_i1cefdb415d7b0a");
  }
  canvas = document.createElement("canvas");
  _r26547b111fd87b = this.canvas.getContext("2d", { alpha: false });
  _r20a88984b8d894;
  _tick = -1;
  _origin = 0;
  used = false;
  get tick() {
    return this._tick;
  }
  advance(e, t) {
    let r = __j$e[this.color];
    let a = this._r26547b111fd87b;
    for (; this._tick < t;) {
      this._r20a88984b8d894.update();
      this._tick++;
      if (this._tick === 0) {
        this._origin = Math.round(this._r20a88984b8d894.y);
      }
      a.globalAlpha = r.blend;
      a.fillRect(0, 0, this.canvas.width, this.canvas.height);
      a.globalAlpha = 1;
      for (let n of this._r20a88984b8d894.particles) {
        let o = Math.floor(160 + n.x - n.z);
        let d = Math.floor(160 + n.y - this._origin + (n.x + n.z) / 2);
        a.drawImage(
          e,
          (n.age % r.frames) * __w7,
          this.color * __w7,
          __w7,
          __w7,
          o - __w7 / 2,
          d - __w7 / 2,
          __w7,
          __w7,
        );
      }
    }
  }
  dispose() {
    this._r20a88984b8d894.dispose();
    this.canvas.width = 0;
  }
};
var _i6e79d5129db56f = class {
  constructor(e, sky, overlayElement) {
    this._sky = sky;
    this._overlayElement = overlayElement;
    this._glows = e.getSyncedSurfaceCanvas();
    this._transform = overlayElement.getTransform();
    this._r6a2ed933309f7f.width = sky.canvas.width;
    this._r6a2ed933309f7f.height = sky.canvas.height;
    this._r6a2ed933309f7f.getContext("2d").drawImage(sky.canvas, 0, 0);
    sky.resetTransform();
  }
  static {
    __name(this, "_i6e79d5129db56f");
  }
  _r389768c9a8f12a = new Map();
  _r6a2ed933309f7f = document.createElement("canvas");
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
    this._sky.drawImage(this._r6a2ed933309f7f, 0, 0);
    this._sky.globalCompositeOperation = "lighter";
    this._overlayElement.save();
    this._overlayElement.resetTransform();
    this._overlayElement.imageSmoothingEnabled = false;
  }
  end() {
    this._overlayElement.restore();
    for (let [e, t] of this._r389768c9a8f12a) {
      if (!t.used) {
        t.dispose();
        this._r389768c9a8f12a.delete(e);
      }
      t.used = false;
    }
  }
  _rca501a1fdc577c(e, t, r, a, n, o = false) {
    let d = Math.floor(t * (o ? 17 : 24));
    if (d < 0 || d >= __j1t) return;
    let c = this._r389768c9a8f12a.get(e);
    if (!c || c.color !== n || d < c.tick) {
      c?.dispose();
      c = new _i1cefdb415d7b0a(n);
      this._r389768c9a8f12a.set(e, c);
    }
    c.used = true;
    c.advance(this._glows, d);
    let f = o ? 0.9 - 0.6 * Math.min(1, t / 1.1) : 1;
    let { a: transform, d: transform2, e: transform3, f: transform4 } = this._transform;
    this._sky.globalAlpha = Math.min(1, (__j1t - d) / 13) * f;
    this._sky.drawImage(
      c.canvas,
      Math.round(r * transform + transform3) - 160,
      Math.round(a * transform2 + transform4) - 160,
    );
  }
  _r5aa559134b7eaf(e, t, r, a, n) {
    if (a <= 0.01) return;
    let o = __j$e[r];
    let d = __oQr[r];
    let c = d[Math.floor(this._renderTimestamp * 12 + (n ?? this._index++) * d.length) % d.length];
    let { a: transform, d: transform2, e: transform3, f: transform4 } = this._transform;
    let u = n != null;
    let p = u ? this._sky : this._overlayElement;
    let m = r === 4 ? 0.85 : r === 5 || o === __z$e ? 1.16 : 1.45;
    p.globalAlpha = Math.min(1, a * (u ? m : 1.36));
    p.drawImage(
      this._glows,
      c * __w7 + 15,
      r * __w7 + 15,
      6,
      6,
      Math.round(e * transform + transform3) - 3,
      Math.round(t * transform2 + transform4) - 3,
      6,
      6,
    );
  }
  dispose() {
    for (let e of this._r389768c9a8f12a.values()) e.dispose();
    this._r389768c9a8f12a.clear();
    this._r6a2ed933309f7f.width = 0;
  }
};
