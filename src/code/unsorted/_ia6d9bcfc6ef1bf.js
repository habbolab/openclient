var __w3 = 36;
var __X2t = 48;
var __tPe = [0, 1];
var __K2t = [0, 2, 4, 6, 10, 12, 14];
var __$2t = [0, 1, 2, 3, 4, 5];
var ___Qr = [__tPe, __tPe, [1], __K2t, __$2t, __$2t, __tPe, __K2t, __tPe];
var __q2t = {
  id: 1,
  count: 300,
  rate: 30,
  pulse: 1,
  _r0a75b0968a50ac: 20,
  force: 280,
  friction: 0.15,
  energy: 170,
  life: 20,
  blend: 0.5,
  frames: 2,
};
var __Z2t = {
  id: 2,
  count: 300,
  rate: 40,
  pulse: 1,
  _r0a75b0968a50ac: 15,
  force: 300,
  friction: 0.15,
  energy: 150,
  life: 150,
  blend: 1,
  frames: 2,
};
var __J2t = {
  id: 3,
  count: 150,
  rate: 30,
  pulse: 1,
  _r0a75b0968a50ac: 5,
  force: 570,
  friction: 0.25,
  energy: 290,
  life: 100,
  blend: 1,
  frames: 2,
};
var __Y$e = {
  id: 4,
  count: 300,
  rate: 20,
  pulse: 4,
  _r0a75b0968a50ac: 15,
  force: 370,
  friction: 0.13,
  energy: 120,
  life: 20,
  blend: 1,
  frames: 22,
};
var __uQr = {
  id: 6,
  count: 280,
  rate: 70,
  pulse: 15,
  _r0a75b0968a50ac: 22,
  force: 380,
  friction: 0.15,
  energy: 160,
  life: 40,
  blend: 0.35,
  frames: 24,
};
var __X$e = [__q2t, __Z2t, __J2t, __Y$e, __uQr, null, __q2t, __Y$e, __Z2t];
var __Ay = [2, 3, 0, 4, 1, 6, 7, 8];
var _ia6d9bcfc6ef1bf = class {
  constructor(color) {
    this.color = color;
    this.canvas.width = this.canvas.height = 320;
    let t = __X$e[color];
    let r = 301 + t.id * 173;
    this._r76fc2898146376 = new FurnitureParticleSystemEmitter("Picnic", -1, () => {
      r = (Math.imul(r, 1664525) + 1013904223) >>> 0;
      return r / 4294967296;
    });
    this._r76fc2898146376.addParticleConfiguration(t.life, false, [], false);
    this._r76fc2898146376.setup(
      t.count,
      t.rate,
      t.force,
      new Vector3d(0, -1, 0),
      20,
      t.friction,
      t === __J2t ? "plane" : "sphere",
      t.energy,
      t._r0a75b0968a50ac,
      t.pulse,
    );
    for (let i = 0; i < t._r0a75b0968a50ac; i++) this._r76fc2898146376.update();
  }
  static {
    __name(this, "_ia6d9bcfc6ef1bf");
  }
  canvas = document.createElement("canvas");
  _r44048f5f5bb40d = this.canvas.getContext("2d", { alpha: false });
  _r76fc2898146376;
  _tick = -1;
  _origin = 0;
  used = false;
  get tick() {
    return this._tick;
  }
  advance(e, t) {
    let r = __X$e[this.color];
    let a = this._r44048f5f5bb40d;
    for (; this._tick < t;) {
      this._r76fc2898146376.update();
      this._tick++;
      if (this._tick === 0) {
        this._origin = Math.round(this._r76fc2898146376.y);
      }
      a.globalAlpha = r.blend;
      a.fillRect(0, 0, this.canvas.width, this.canvas.height);
      a.globalAlpha = 1;
      for (let n of this._r76fc2898146376.particles) {
        let o = Math.floor(160 + n.x - n.z);
        let d = Math.floor(160 + n.y - this._origin + (n.x + n.z) / 2);
        a.drawImage(
          e,
          (n.age % r.frames) * __w3,
          this.color * __w3,
          __w3,
          __w3,
          o - __w3 / 2,
          d - __w3 / 2,
          __w3,
          __w3,
        );
      }
    }
  }
  dispose() {
    this._r76fc2898146376.dispose();
    this.canvas.width = 0;
  }
};
var _i6960ba2695db36 = class {
  constructor(e, sky, overlayElement) {
    this._sky = sky;
    this._overlayElement = overlayElement;
    this._glows = e.getSyncedSurfaceCanvas();
    this._transform = overlayElement.getTransform();
    this._rfcc8fd89b3b1b8.width = sky.canvas.width;
    this._rfcc8fd89b3b1b8.height = sky.canvas.height;
    this._rfcc8fd89b3b1b8.getContext("2d").drawImage(sky.canvas, 0, 0);
    sky.resetTransform();
  }
  static {
    __name(this, "_i6960ba2695db36");
  }
  _re47cd130f99914 = new Map();
  _rfcc8fd89b3b1b8 = document.createElement("canvas");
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
    this._sky.drawImage(this._rfcc8fd89b3b1b8, 0, 0);
    this._sky.globalCompositeOperation = "lighter";
    this._overlayElement.save();
    this._overlayElement.resetTransform();
    this._overlayElement.imageSmoothingEnabled = false;
  }
  end() {
    this._overlayElement.restore();
    for (let [e, t] of this._re47cd130f99914) {
      if (!t.used) {
        t.dispose();
        this._re47cd130f99914.delete(e);
      }
      t.used = false;
    }
  }
  _re4b3308f47f799(e, t, r, a, n, o = false) {
    let d = Math.floor(t * (o ? 17 : 24));
    if (d < 0 || d >= __X2t) return;
    let c = this._re47cd130f99914.get(e);
    if (!c || c.color !== n || d < c.tick) {
      c?.dispose();
      c = new _ia6d9bcfc6ef1bf(n);
      this._re47cd130f99914.set(e, c);
    }
    c.used = true;
    c.advance(this._glows, d);
    let f = o ? 0.9 - 0.6 * Math.min(1, t / 1.1) : 1;
    let { a: transform, d: transform2, e: transform3, f: transform4 } = this._transform;
    this._sky.globalAlpha = Math.min(1, (__X2t - d) / 13) * f;
    this._sky.drawImage(
      c.canvas,
      Math.round(r * transform + transform3) - 160,
      Math.round(a * transform2 + transform4) - 160,
    );
  }
  _rf51e815dd3b7fe(e, t, r, a, n) {
    if (a <= 0.01) return;
    let o = __X$e[r];
    let d = ___Qr[r];
    let c = d[Math.floor(this._renderTimestamp * 12 + (n ?? this._index++) * d.length) % d.length];
    let { a: transform, d: transform2, e: transform3, f: transform4 } = this._transform;
    let u = n != null;
    let p = u ? this._sky : this._overlayElement;
    let m = r === 4 ? 0.85 : r === 5 || o === __Y$e ? 1.16 : 1.45;
    p.globalAlpha = Math.min(1, a * (u ? m : 1.36));
    p.drawImage(
      this._glows,
      c * __w3 + 15,
      r * __w3 + 15,
      6,
      6,
      Math.round(e * transform + transform3) - 3,
      Math.round(t * transform2 + transform4) - 3,
      6,
      6,
    );
  }
  dispose() {
    for (let e of this._re47cd130f99914.values()) e.dispose();
    this._re47cd130f99914.clear();
    this._rfcc8fd89b3b1b8.width = 0;
  }
};
