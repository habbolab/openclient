var p = Object.defineProperty;
var o = (r, i) => p(r, "name", { value: i, configurable: true });
var TraxSampleData = class TraxSampleData {
  constructor(i) {
    this._id = i;
  }
  static {
    o(this, "TraxSampleData");
  }
  static SAMPLE_VALUE_MULTIPLIER = 1 / 32768;
  static MASK_8BIT = 255;
  static MASK_16BIT = 65535;
  static OFFSET_8BIT = 127;
  static OFFSET_16BIT = 32767;
  _sampleData = null;
  _samplesPerValue = 2;
  _sampleRepeats = 1;
  get id() {
    return this._id;
  }
  get length() {
    return (this._sampleData?.length ?? 0) * this._samplesPerValue * this._sampleRepeats;
  }
  snapshot() {
    return {
      id: this._id,
      data: this._sampleData?.slice() ?? new Int32Array(0),
      samplesPerValue: this._samplesPerValue,
      sampleRepeats: this._sampleRepeats,
    };
  }
  static fromSnapshot(i) {
    let e = new TraxSampleData(i.id);
    e._sampleData = i.data;
    e._samplesPerValue = i.samplesPerValue;
    e._sampleRepeats = i.sampleRepeats;
    return e;
  }
  setSample(i, e, s, a) {
    if (i == null || this._sampleData == null) return a;
    let c = this._samplesPerValue * this._sampleRepeats;
    a = Math.floor(a / c);
    if (e < 0) {
      s += e;
      e = 0;
    }
    if (s > i.length - e) {
      s = i.length - e;
    }
    let b = Math.floor(s / c);
    let n = 0;
    if (b > this._sampleData.length - a) {
      n = (b - (this._sampleData.length - a)) * c;
      b = this._sampleData.length - a;
      if (n > i.length - e) {
        n = i.length - e;
      }
    }
    if (this._sampleRepeats === 1) {
      if (this._samplesPerValue === 2)
        for (; b-- > 0;) {
          let l = this._sampleData[a++] ?? 0;
          i[e++] = ((l >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          i[e++] = (l & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
        }
      else if (this._samplesPerValue === 4)
        for (; b-- > 0;) {
          let l = this._sampleData[a++] ?? 0;
          i[e++] = (((l >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          i[e++] = (((l >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          i[e++] = (((l >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          i[e++] = ((l & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
        }
    } else if (this._sampleRepeats >= 2) {
      if (this._samplesPerValue === 2)
        for (; b-- > 0;) {
          let l = this._sampleData[a++] ?? 0;
          let d = ((l >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let t = this._sampleRepeats; t > 0; t--) i[e++] = d;
          d = (l & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let t = this._sampleRepeats; t > 0; t--) i[e++] = d;
        }
      else if (this._samplesPerValue === 4)
        for (; b-- > 0;) {
          let l = this._sampleData[a++] ?? 0;
          let d = (((l >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let t = this._sampleRepeats; t > 0; t--) i[e++] = d;
          d = (((l >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let t = this._sampleRepeats; t > 0; t--) i[e++] = d;
          d = (((l >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let t = this._sampleRepeats; t > 0; t--) i[e++] = d;
          d = ((l & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let t = this._sampleRepeats; t > 0; t--) i[e++] = d;
        }
    }
    for (; n-- > 0;) i[e++] = 0;
    return a * c;
  }
  addSample(i, e, s, a) {
    if (i == null || this._sampleData == null) return a;
    let c = this._samplesPerValue * this._sampleRepeats;
    a = Math.floor(a / c);
    if (e < 0) {
      s += e;
      e = 0;
    }
    if (s > i.length - e) {
      s = i.length - e;
    }
    let b = Math.floor(s / c);
    if (b > this._sampleData.length - a) {
      b = this._sampleData.length - a;
    }
    if (this._sampleRepeats === 1) {
      if (this._samplesPerValue === 2)
        for (; b-- > 0;) {
          let n = this._sampleData[a++] ?? 0;
          i[e++] += ((n >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          i[e++] += (n & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
        }
      else if (this._samplesPerValue === 4)
        for (; b-- > 0;) {
          let n = this._sampleData[a++] ?? 0;
          i[e++] += (((n >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          i[e++] += (((n >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          i[e++] += (((n >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          i[e++] += ((n & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
        }
    } else if (this._sampleRepeats >= 2) {
      if (this._samplesPerValue === 2)
        for (; b-- > 0;) {
          let n = this._sampleData[a++] ?? 0;
          let l = ((n >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let d = this._sampleRepeats; d > 0; d--) i[e++] += l;
          l = (n & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let d = this._sampleRepeats; d > 0; d--) i[e++] += l;
        }
      else if (this._samplesPerValue === 4)
        for (; b-- > 0;) {
          let n = this._sampleData[a++] ?? 0;
          let l = (((n >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let d = this._sampleRepeats; d > 0; d--) i[e++] += l;
          l = (((n >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let d = this._sampleRepeats; d > 0; d--) i[e++] += l;
          l = (((n >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let d = this._sampleRepeats; d > 0; d--) i[e++] += l;
          l = ((n & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let d = this._sampleRepeats; d > 0; d--) i[e++] += l;
        }
    }
    return a * c;
  }
};
var TraxMixer = class TraxMixer {
  constructor(i, e, s, a, c, b) {
    this._channelSequences = i;
    this._length = e;
    this._mixStartPosition = s;
    this._end = a;
    this._mixFadeInLength = c;
    this._mixFadeOutLength = b;
    this._position = s;
  }
  static {
    o(this, "TraxMixer");
  }
  static BUFFER_LENGTH = 8192;
  _mixingBuffer = new Array(TraxMixer.BUFFER_LENGTH).fill(0);
  _position;
  read(i, e) {
    let s = Math.min(TraxMixer.BUFFER_LENGTH, this._end - this._position);
    if (s <= 0) return 0;
    this.mixNextBlock();
    let a = this._end - this._mixStartPosition;
    for (let c = 0; c < s; c++) {
      let b = this._position - this._mixStartPosition + c;
      let n = Number(this._mixingBuffer[c] ?? 0) * TraxSampleData.SAMPLE_VALUE_MULTIPLIER;
      if (this._mixFadeInLength > 0 && b < this._mixFadeInLength) {
        n *= b / this._mixFadeInLength;
      }
      if (this._mixFadeOutLength > 0 && a - b <= this._mixFadeOutLength) {
        n *= Math.max(0, (a - b) / this._mixFadeOutLength);
      }
      i[c] = e ? Math.max(-1, Math.min(1, n)) : n;
    }
    this._position += TraxMixer.BUFFER_LENGTH;
    return s;
  }
  mixNextBlock() {
    let i = this._channelSequences.length;
    for (let e = i - 1; e >= 0; e--) {
      let s = this._channelSequences[e];
      let a = 0;
      for (; a < s.length && (s[a]?.start ?? 0) < this._position;) a++;
      a--;
      let c = s[a]?.sample ?? null;
      let b = 0;
      if (c != null) {
        let d = s[a]?.start ?? 0;
        b = this._position - d;
        if (c.id === 0 || b < 0) {
          c = null;
        }
      }
      let n = TraxMixer.BUFFER_LENGTH;
      if (this._length - this._position < n) {
        n = this._length - this._position;
      }
      let l = 0;
      for (; l < n;) {
        let d = n;
        if (a < s.length - 1) {
          let t = s[a + 1]?.start ?? 0;
          if (n + this._position >= t) {
            d = t - this._position;
          }
        }
        if (d > n - l) {
          d = n - l;
        }
        if (e === i - 1) {
          if (c != null) {
            b = c.setSample(this._mixingBuffer, l, d, b);
            l += d;
          } else for (let t = 0; t < d; t++) this._mixingBuffer[l++] = 0;
        } else {
          if (c != null) {
            b = c.addSample(this._mixingBuffer, l, d, b);
          }
          l += d;
        }
        if (l < n) {
          let t = s[++a]?.sample ?? null;
          c = t == null || t.id === 0 ? null : t;
          b = 0;
        }
      }
    }
  }
};
var _ = class extends AudioWorkletProcessor {
  static {
    o(this, "_i0e74bc3a09a08c");
  }
  _rabe3e18d31328f;
  _r6985d7ad7af806 = new Float32Array(TraxMixer.BUFFER_LENGTH);
  _workletBlockLength = 0;
  _re0a832d86f9e7f = 0;
  _started = false;
  _rd10c7786e65fe3 = Number.POSITIVE_INFINITY;
  constructor(i) {
    super();
    let e = i.processorOptions;
    let s = e.samples.map((c) => TraxSampleData.fromSnapshot(c));
    let a = e.sequence.map((c) => c.map(([b, n]) => ({ start: b, sample: s[n] })));
    this._rabe3e18d31328f = new TraxMixer(a, e.length, e.start, e.end, e.fadeIn, e.fadeOut);
    this.port.onmessage = (c) => {
      if (c.data[0] === "stop") {
        this._rabe3e18d31328f = null;
      } else {
        this._rd10c7786e65fe3 = c.data[1];
      }
    };
  }
  process(i, e) {
    let s = e[0];
    if (this._rabe3e18d31328f == null || s.length === 0) return false;
    if (!this._started) {
      this._started = true;
      this.port.postMessage(["started", currentTime]);
    }
    let a = s[0].length;
    for (let c = 0; c < a; c++) {
      if (currentTime + c / sampleRate >= this._rd10c7786e65fe3) return this.complete();
      if (
        this._re0a832d86f9e7f === this._workletBlockLength &&
        ((this._workletBlockLength = this._rabe3e18d31328f.read(this._r6985d7ad7af806, true)),
        (this._re0a832d86f9e7f = 0),
        this._workletBlockLength === 0)
      )
        return this.complete();
      let b = this._r6985d7ad7af806[this._re0a832d86f9e7f++];
      for (let n of s) n[c] = b;
    }
    return true;
  }
  complete() {
    this._rabe3e18d31328f = null;
    this.port.postMessage(["complete"]);
    return false;
  }
};
registerProcessor("habbo-trax", _);
