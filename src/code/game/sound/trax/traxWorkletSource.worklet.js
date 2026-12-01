var p = Object.defineProperty;
var c = (r, a) => p(r, "name", { value: a, configurable: true });
var TraxSampleData = class TraxSampleData {
  constructor(a) {
    this._id = a;
  }
  static {
    c(this, "TraxSampleData");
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
  static fromSnapshot(a) {
    let e = new TraxSampleData(a.id);
    e._sampleData = a.data;
    e._samplesPerValue = a.samplesPerValue;
    e._sampleRepeats = a.sampleRepeats;
    return e;
  }
  setSample(a, e, t, i) {
    if (a == null || this._sampleData == null) return i;
    let b = this._samplesPerValue * this._sampleRepeats;
    i = Math.floor(i / b);
    if (e < 0) {
      t += e;
      e = 0;
    }
    if (t > a.length - e) {
      t = a.length - e;
    }
    let s = Math.floor(t / b);
    let l = 0;
    if (s > this._sampleData.length - i) {
      l = (s - (this._sampleData.length - i)) * b;
      s = this._sampleData.length - i;
      if (l > a.length - e) {
        l = a.length - e;
      }
    }
    if (this._sampleRepeats === 1) {
      if (this._samplesPerValue === 2)
        for (; s-- > 0;) {
          let d = this._sampleData[i++] ?? 0;
          a[e++] = ((d >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          a[e++] = (d & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
        }
      else if (this._samplesPerValue === 4)
        for (; s-- > 0;) {
          let d = this._sampleData[i++] ?? 0;
          a[e++] = (((d >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          a[e++] = (((d >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          a[e++] = (((d >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          a[e++] = ((d & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
        }
    } else if (this._sampleRepeats >= 2) {
      if (this._samplesPerValue === 2)
        for (; s-- > 0;) {
          let d = this._sampleData[i++] ?? 0;
          let n = ((d >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let o = this._sampleRepeats; o > 0; o--) a[e++] = n;
          n = (d & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let o = this._sampleRepeats; o > 0; o--) a[e++] = n;
        }
      else if (this._samplesPerValue === 4)
        for (; s-- > 0;) {
          let d = this._sampleData[i++] ?? 0;
          let n = (((d >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let o = this._sampleRepeats; o > 0; o--) a[e++] = n;
          n = (((d >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let o = this._sampleRepeats; o > 0; o--) a[e++] = n;
          n = (((d >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let o = this._sampleRepeats; o > 0; o--) a[e++] = n;
          n = ((d & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let o = this._sampleRepeats; o > 0; o--) a[e++] = n;
        }
    }
    for (; l-- > 0;) a[e++] = 0;
    return i * b;
  }
  addSample(a, e, t, i) {
    if (a == null || this._sampleData == null) return i;
    let b = this._samplesPerValue * this._sampleRepeats;
    i = Math.floor(i / b);
    if (e < 0) {
      t += e;
      e = 0;
    }
    if (t > a.length - e) {
      t = a.length - e;
    }
    let s = Math.floor(t / b);
    if (s > this._sampleData.length - i) {
      s = this._sampleData.length - i;
    }
    if (this._sampleRepeats === 1) {
      if (this._samplesPerValue === 2)
        for (; s-- > 0;) {
          let l = this._sampleData[i++] ?? 0;
          a[e++] += ((l >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          a[e++] += (l & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
        }
      else if (this._samplesPerValue === 4)
        for (; s-- > 0;) {
          let l = this._sampleData[i++] ?? 0;
          a[e++] += (((l >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          a[e++] += (((l >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          a[e++] += (((l >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          a[e++] += ((l & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
        }
    } else if (this._sampleRepeats >= 2) {
      if (this._samplesPerValue === 2)
        for (; s-- > 0;) {
          let l = this._sampleData[i++] ?? 0;
          let d = ((l >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let n = this._sampleRepeats; n > 0; n--) a[e++] += d;
          d = (l & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let n = this._sampleRepeats; n > 0; n--) a[e++] += d;
        }
      else if (this._samplesPerValue === 4)
        for (; s-- > 0;) {
          let l = this._sampleData[i++] ?? 0;
          let d = (((l >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let n = this._sampleRepeats; n > 0; n--) a[e++] += d;
          d = (((l >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let n = this._sampleRepeats; n > 0; n--) a[e++] += d;
          d = (((l >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let n = this._sampleRepeats; n > 0; n--) a[e++] += d;
          d = ((l & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let n = this._sampleRepeats; n > 0; n--) a[e++] += d;
        }
    }
    return i * b;
  }
};
var TraxMixer = class TraxMixer {
  constructor(a, e, t, i, b, s) {
    this._channelSequences = a;
    this._length = e;
    this._mixStartPosition = t;
    this._end = i;
    this._mixFadeInLength = b;
    this._mixFadeOutLength = s;
    this._position = t;
  }
  static {
    c(this, "TraxMixer");
  }
  static BUFFER_LENGTH = 8192;
  _mixingBuffer = new Array(TraxMixer.BUFFER_LENGTH).fill(0);
  _position;
  read(a, e) {
    let t = Math.min(TraxMixer.BUFFER_LENGTH, this._end - this._position);
    if (t <= 0) return 0;
    this.mixNextBlock();
    let i = this._end - this._mixStartPosition;
    for (let b = 0; b < t; b++) {
      let s = this._position - this._mixStartPosition + b;
      let l = Number(this._mixingBuffer[b] ?? 0) * TraxSampleData.SAMPLE_VALUE_MULTIPLIER;
      if (this._mixFadeInLength > 0 && s < this._mixFadeInLength) {
        l *= s / this._mixFadeInLength;
      }
      if (this._mixFadeOutLength > 0 && i - s <= this._mixFadeOutLength) {
        l *= Math.max(0, (i - s) / this._mixFadeOutLength);
      }
      a[b] = e ? Math.max(-1, Math.min(1, l)) : l;
    }
    this._position += TraxMixer.BUFFER_LENGTH;
    return t;
  }
  mixNextBlock() {
    let a = this._channelSequences.length;
    for (let e = a - 1; e >= 0; e--) {
      let t = this._channelSequences[e];
      let i = 0;
      for (; i < t.length && (t[i]?.start ?? 0) < this._position;) i++;
      i--;
      let b = t[i]?.sample ?? null;
      let s = 0;
      if (b != null) {
        let n = t[i]?.start ?? 0;
        s = this._position - n;
        if (b.id === 0 || s < 0) {
          b = null;
        }
      }
      let l = TraxMixer.BUFFER_LENGTH;
      if (this._length - this._position < l) {
        l = this._length - this._position;
      }
      let d = 0;
      for (; d < l;) {
        let n = l;
        if (i < t.length - 1) {
          let o = t[i + 1]?.start ?? 0;
          if (l + this._position >= o) {
            n = o - this._position;
          }
        }
        if (n > l - d) {
          n = l - d;
        }
        if (e === a - 1) {
          if (b != null) {
            s = b.setSample(this._mixingBuffer, d, n, s);
            d += n;
          } else for (let o = 0; o < n; o++) this._mixingBuffer[d++] = 0;
        } else {
          if (b != null) {
            s = b.addSample(this._mixingBuffer, d, n, s);
          }
          d += n;
        }
        if (d < l) {
          let o = t[++i]?.sample ?? null;
          b = o == null || o.id === 0 ? null : o;
          s = 0;
        }
      }
    }
  }
};
var TraxWorkletProcessor = class extends AudioWorkletProcessor {
  static {
    c(this, "TraxWorkletProcessor");
  }
  _workletMixer;
  _workletBlock = new Float32Array(TraxMixer.BUFFER_LENGTH);
  _workletBlockLength = 0;
  _workletBlockIndex = 0;
  _started = false;
  _stopAtTime = Number.POSITIVE_INFINITY;
  constructor(a) {
    super();
    let e = a.processorOptions;
    let t = e.samples.map((b) => TraxSampleData.fromSnapshot(b));
    let i = e.sequence.map((b) => b.map(([s, l]) => ({ start: s, sample: t[l] })));
    this._workletMixer = new TraxMixer(i, e.length, e.start, e.end, e.fadeIn, e.fadeOut);
    this.port.onmessage = (b) => {
      if (b.data[0] === "stop") {
        this._workletMixer = null;
      } else {
        this._stopAtTime = b.data[1];
      }
    };
  }
  process(a, e) {
    let t = e[0];
    if (this._workletMixer == null || t.length === 0) return false;
    if (!this._started) {
      this._started = true;
      this.port.postMessage(["started", currentTime]);
    }
    let i = t[0].length;
    for (let b = 0; b < i; b++) {
      if (currentTime + b / sampleRate >= this._stopAtTime) return this.complete();
      if (
        this._workletBlockIndex === this._workletBlockLength &&
        ((this._workletBlockLength = this._workletMixer.read(this._workletBlock, true)),
        (this._workletBlockIndex = 0),
        this._workletBlockLength === 0)
      )
        return this.complete();
      let s = this._workletBlock[this._workletBlockIndex++];
      for (let l of t) l[b] = s;
    }
    return true;
  }
  complete() {
    this._workletMixer = null;
    this.port.postMessage(["complete"]);
    return false;
  }
};
registerProcessor("habbo-trax", TraxWorkletProcessor);
