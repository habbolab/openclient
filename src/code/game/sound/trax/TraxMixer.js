var TraxMixer = class TraxMixer {
  constructor(e, t, r, a, s, o) {
    this._channelSequences = e;
    this._length = t;
    this._mixStartPosition = r;
    this._end = a;
    this._mixFadeInLength = s;
    this._mixFadeOutLength = o;
    this._position = r;
  }
  static {
    __name(this, "TraxMixer");
  }
  static BUFFER_LENGTH = 8192;
  _mixingBuffer = new Array(TraxMixer.BUFFER_LENGTH).fill(0);
  _position;
  read(e, t) {
    let r = Math.min(TraxMixer.BUFFER_LENGTH, this._end - this._position);
    if (r <= 0) return 0;
    this.mixNextBlock();
    let a = this._end - this._mixStartPosition;
    for (let s = 0; s < r; s++) {
      let o = this._position - this._mixStartPosition + s;
      let d = Number(this._mixingBuffer[s] ?? 0) * TraxSampleData.SAMPLE_VALUE_MULTIPLIER;
      if (this._mixFadeInLength > 0 && o < this._mixFadeInLength) {
        d *= o / this._mixFadeInLength;
      }
      if (this._mixFadeOutLength > 0 && a - o <= this._mixFadeOutLength) {
        d *= Math.max(0, (a - o) / this._mixFadeOutLength);
      }
      e[s] = t ? Math.max(-1, Math.min(1, d)) : d;
    }
    this._position += TraxMixer.BUFFER_LENGTH;
    return r;
  }
  mixNextBlock() {
    let e = this._channelSequences.length;
    for (let t = e - 1; t >= 0; t--) {
      let r = this._channelSequences[t];
      let a = 0;
      for (; a < r.length && (r[a]?.start ?? 0) < this._position;) a++;
      a--;
      let s = r[a]?.sample ?? null;
      let o = 0;
      if (s != null) {
        let f = r[a]?.start ?? 0;
        o = this._position - f;
        if (s.id === 0 || o < 0) {
          s = null;
        }
      }
      let d = TraxMixer.BUFFER_LENGTH;
      if (this._length - this._position < d) {
        d = this._length - this._position;
      }
      let c = 0;
      for (; c < d;) {
        let f = d;
        if (a < r.length - 1) {
          let l = r[a + 1]?.start ?? 0;
          if (d + this._position >= l) {
            f = l - this._position;
          }
        }
        if (f > d - c) {
          f = d - c;
        }
        if (t === e - 1) {
          if (s != null) {
            o = s.setSample(this._mixingBuffer, c, f, o);
            c += f;
          } else for (let l = 0; l < f; l++) this._mixingBuffer[c++] = 0;
        } else {
          if (s != null) {
            o = s.addSample(this._mixingBuffer, c, f, o);
          }
          c += f;
        }
        if (c < d) {
          let l = r[++a]?.sample ?? null;
          s = l == null || l.id === 0 ? null : l;
          o = 0;
        }
      }
    }
  }
};
