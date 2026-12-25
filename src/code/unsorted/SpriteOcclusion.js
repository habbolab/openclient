var SpriteOcclusion = class {
  constructor(e) {
    this._r87f823149bb697 = e;
  }
  static {
    __name(this, "SpriteOcclusion");
  }
  _age = 0;
  _racb55bd325d744 = 0;
  _source = null;
  _rb5c9c5493567ec = new Uint32Array(0);
  _r67da12e5c3c0c4 = new Uint8Array(0);
  _r9c05b20aa6e45d = [];
  _r468dd72196034e = new Map();
  _rf96c9b2bc19607 = new Uint8Array(0);
  _rd7b85bb433ea52 = 0;
  _r6a3e48c9a280b0 = false;
  get _rb2b49fc2a555fd() {
    return this._r9c05b20aa6e45d.length ? this._r9c05b20aa6e45d : null;
  }
  _r378fc6891d03b5(e) {
    if (!(this._age !== __LKe || this._r9c05b20aa6e45d.length)) {
      if (_i3b1e39177720f6(e, this._source)) {
        this.clear();
      }
    }
  }
  clear = __name(() => {
    this._age = this._racb55bd325d744 = 0;
    let source = this._source;
    if (source) {
      this._source = null;
      source.off("update", this.clear);
      source.off("destroy", this.clear);
      source.off("styleChange", this.clear);
      this._r5c85ad1ace5afa();
    }
  }, "clear");
  _r5c85ad1ace5afa() {
    for (let e of this._r468dd72196034e.keys()) {
      e.off("update", this.clear);
      removeDestroyCallback(e, this.clear);
    }
    this._r468dd72196034e.clear();
    if (this._r6a3e48c9a280b0) {
      this._r87f823149bb697._r4ff734a0fb1067(null);
      if (this._r87f823149bb697.onRender === this._r9d99ff237037ae) {
        this._r87f823149bb697.onRender = null;
      }
      this._r6a3e48c9a280b0 = false;
    }
    this._rd7b85bb433ea52 = 0;
    this._rf96c9b2bc19607.fill(0);
    this._r9c05b20aa6e45d.length = 0;
    this._rb5c9c5493567ec = new Uint32Array(0);
  }
  _r9d99ff237037ae = __name(() => {
    for (let e = this._r87f823149bb697; e; e = e.parent) {
      let t = e === this._r87f823149bb697.parent ? e.scale.x : 1;
      if (
        e.alpha !== 1 ||
        e.rotation ||
        e.skew.x ||
        e.skew.y ||
        e.scale.x !== t ||
        e.scale.y !== t ||
        (t !== 1 && t !== 0.5)
      ) {
        this.clear();
        return;
      }
    }
  }, "_r9d99ff237037ae");
  begin(e) {
    let source = e[e.length >> 1].sprite?.nativeTexture?.source;
    if (
      !source ||
      source.destroyed ||
      source.resolution !== 1 ||
      source.width * source.height > 512 * 512 ||
      source.style.scaleMode !== "nearest" ||
      this._r87f823149bb697.onRender
    )
      return;
    let r = 0;
    for (let i = 0; i < 16; i++)
      if (e[(e.length * i) >> 4].sprite?.nativeTexture?.source === source) {
        r++;
      }
    if (r < 8) return;
    let a = BitmapDataAsset._r16b398d89dc238(source);
    if (a !== void 0) {
      this._source = source;
      source.on("update", this.clear);
      source.on("destroy", this.clear);
      source.on("styleChange", this.clear);
      if (a) {
        this._rb5c9c5493567ec = a;
        if (this._r67da12e5c3c0c4.length) {
          this._r67da12e5c3c0c4.fill(0);
        } else {
          this._r67da12e5c3c0c4 = new Uint8Array(__FM * __FM);
        }
        if (this._rf96c9b2bc19607.length < e.length) {
          this._rf96c9b2bc19607 = new Uint8Array(e.length);
        }
        this._r9c05b20aa6e45d.length = e.length;
        this._r9c05b20aa6e45d.fill(null);
        this._racb55bd325d744 = e.length;
      }
    }
  }
  update(e, t, r, a) {
    if (
      this._source &&
      !this._r9c05b20aa6e45d.length &&
      e[e.length >> 1].sprite?.nativeTexture?.source !== this._source
    ) {
      this.clear();
    }
    if (this._age < __LKe && ++this._age === __LKe) {
      this.begin(e);
    }
    if (this._racb55bd325d744 === 0) return;
    r += __ZUe;
    a += __ZUe;
    let s = Math.max(0, this._racb55bd325d744 - __hzr);
    for (; this._racb55bd325d744 > s;) {
      let o = --this._racb55bd325d744;
      let d = e[o];
      let c = _i3b1e39177720f6(d.sprite, this._source);
      if (!c) continue;
      let f = t[o];
      let pixiContainer = f.getPixiContainer();
      if (
        !pixiContainer.renderable ||
        !pixiContainer.visible ||
        !pixiContainer.isSimple ||
        !pixiContainer.includeInBuild ||
        pixiContainer.parentRenderLayer ||
        pixiContainer.children.length ||
        f.nativeTexture !== c
      )
        continue;
      let { width: frame, height: frame2 } = c.frame;
      let u = d.x + r + (c.trim?.x ?? 0);
      let p = d.y + a + (c.trim?.y ?? 0);
      if (
        !Number.isInteger(u) ||
        !Number.isInteger(p) ||
        u < __b0 ||
        p < __b0 ||
        u + frame + __b0 > __FM * __n2 ||
        p + frame2 + __b0 > __FM * __n2
      )
        continue;
      let m = this._r468dd72196034e.get(c);
      if (!m) {
        let frame3 = c.frame;
        let trim = c.trim ?? c.orig;
        if (
          this._r468dd72196034e.size >= 32 ||
          frame > __ZUe ||
          frame2 > __ZUe ||
          frame <= 0 ||
          frame2 <= 0 ||
          frame !== trim.width ||
          frame2 !== trim.height ||
          !Number.isInteger(frame) ||
          !Number.isInteger(frame2) ||
          !Number.isInteger(frame3.x) ||
          !Number.isInteger(frame3.y) ||
          frame3.x < 0 ||
          frame3.y < 0 ||
          frame3.x + frame > c.source.width ||
          frame3.y + frame2 > c.source.height
        )
          continue;
        m = _i328ff81e48287a(c, this._rb5c9c5493567ec);
        this._r468dd72196034e.set(c, m);
        c.on("update", this.clear);
        addDestroyCallback(c, this.clear);
      }
      this._r9c05b20aa6e45d[o] = f;
      if (this.covered(u, p, frame, frame2)) {
        this._rf96c9b2bc19607[o] = 1;
        this._rd7b85bb433ea52++;
      } else {
        if (pixiContainer.alpha === 1) {
          this.cover(u + m.x, p + m.y, m.width, m.height);
        }
      }
    }
    if (!this._racb55bd325d744) {
      this._rb5c9c5493567ec = new Uint32Array(0);
      if (this._rd7b85bb433ea52 >= 512 && !this._r87f823149bb697.onRender) {
        this._r87f823149bb697._r4ff734a0fb1067(this._rf96c9b2bc19607);
        this._r87f823149bb697.onRender = this._r9d99ff237037ae;
        this._r6a3e48c9a280b0 = true;
      } else {
        this._r5c85ad1ace5afa();
      }
    }
  }
  covered(e, t, r, a) {
    let s = Math.floor((e - __b0) / __n2);
    let o = Math.ceil((e + r + __b0) / __n2);
    let d = Math.ceil((t + a + __b0) / __n2);
    for (let i = Math.floor((t - __b0) / __n2); i < d; i++) {
      let f = i * __FM;
      for (let j = s; j < o; j++) if (!this._r67da12e5c3c0c4[f + j]) return false;
    }
    return true;
  }
  cover(e, t, r, a) {
    let s = Math.ceil((e + __b0) / __n2);
    let o = Math.floor((e + r - __b0) / __n2);
    let d = Math.floor((t + a - __b0) / __n2);
    if (!(s >= o))
      for (let i = Math.ceil((t + __b0) / __n2); i < d; i++) this._r67da12e5c3c0c4.fill(1, i * __FM + s, i * __FM + o);
  }
};
