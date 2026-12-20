var inflateStateCheck = __name((i) => {
  if (!i) return 1;
  let state = i.state;
  return !state || state.strm !== i || state.mode < HEAD || state.mode > SYNC ? 1 : 0;
}, "inflateStateCheck");
var inflateResetKeep = __name((i) => {
  if (inflateStateCheck(i)) return zu;
  let state = i.state;
  i.total_in = i.total_out = state.total = 0;
  i.msg = "";
  if (state.wrap) {
    i.adler = state.wrap & 1;
  }
  state.mode = HEAD;
  state.last = 0;
  state.havedict = 0;
  state.flags = -1;
  state.dmax = 32768;
  state.head = null;
  state.hold = 0;
  state.bits = 0;
  state.lencode = state.lendyn = new Int32Array(INFLATE_ENOUGH_LENS);
  state.distcode = state.distdyn = new Int32Array(INFLATE_ENOUGH_DISTS);
  state.sane = 1;
  state.back = -1;
  return pI;
}, "inflateResetKeep");
var inflateReset = __name((i) => {
  if (inflateStateCheck(i)) return zu;
  let state = i.state;
  state.wsize = 0;
  state.whave = 0;
  state.wnext = 0;
  return inflateResetKeep(i);
}, "inflateReset");
var inflateReset2 = __name((i, e) => {
  let t;
  if (inflateStateCheck(i)) return zu;
  let state = i.state;
  if (e < 0) {
    t = 0;
    e = -e;
  } else {
    t = (e >> 4) + 5;
    if (e < 48) {
      e &= 15;
    }
  }
  return e && (e < 8 || e > 15)
    ? zu
    : (state.window !== null && state.wbits !== e && (state.window = null),
      (state.wrap = t),
      (state.wbits = e),
      inflateReset(i));
}, "inflateReset2");
var inflateInit2 = __name((i, e) => {
  if (!i) return zu;
  let inflateState = new InflateState();
  i.state = inflateState;
  inflateState.strm = i;
  inflateState.window = null;
  inflateState.mode = HEAD;
  let r = inflateReset2(i, e);
  if (r !== pI) {
    i.state = null;
  }
  return r;
}, "inflateInit2");
var inflateInit = __name((i) => inflateInit2(i, DEF_WBITS), "inflateInit");
var virgin = true;
var lenfix;
var distfix;
var fixedtables = __name((i) => {
  if (virgin) {
    lenfix = new Int32Array(512);
    distfix = new Int32Array(32);
    let e = 0;
    for (; e < 144;) i.lens[e++] = 8;
    for (; e < 256;) i.lens[e++] = 9;
    for (; e < 280;) i.lens[e++] = 7;
    for (; e < 288;) i.lens[e++] = 8;
    for (inftrees(INFLATE_LENS, i.lens, 0, 288, lenfix, 0, i.work, { bits: 9 }), e = 0; e < 32;) i.lens[e++] = 5;
    inftrees(INFLATE_DISTS, i.lens, 0, 32, distfix, 0, i.work, { bits: 5 });
    virgin = false;
  }
  i.lencode = lenfix;
  i.lenbits = 9;
  i.distcode = distfix;
  i.distbits = 5;
}, "fixedtables");
var updatewindow = __name((i, e, t, r) => {
  let a;
  let state = i.state;
  if (state.window === null) {
    state.wsize = 1 << state.wbits;
    state.wnext = 0;
    state.whave = 0;
    state.window = new Uint8Array(state.wsize);
  }
  if (r >= state.wsize) {
    state.window.set(e.subarray(t - state.wsize, t), 0);
    state.wnext = 0;
    state.whave = state.wsize;
  } else {
    a = state.wsize - state.wnext;
    if (a > r) {
      a = r;
    }
    state.window.set(e.subarray(t - r, t - r + a), state.wnext);
    r -= a;
    if (r) {
      state.window.set(e.subarray(t - r, t), 0);
      state.wnext = r;
      state.whave = state.wsize;
    } else {
      state.wnext += a;
      if (state.wnext === state.wsize) {
        state.wnext = 0;
      }
      if (state.whave < state.wsize) {
        state.whave += a;
      }
    }
  }
  return 0;
}, "updatewindow");
var inflateCore = __name((i, e) => {
  let t;
  let r;
  let a;
  let s;
  let o;
  let d;
  let c;
  let f;
  let l;
  let b;
  let _;
  let u;
  let p;
  let m;
  let v = 0;
  let w;
  let I;
  let C;
  let W;
  let T;
  let k;
  let S;
  let V;
  let uint8Array = new Uint8Array(4);
  let X;
  let Y;
  let uint8Array2 = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
  if (inflateStateCheck(i) || !i.output || (!i.input && i.avail_in !== 0)) return zu;
  t = i.state;
  if (t.mode === TYPE) {
    t.mode = TYPEDO;
  }
  o = i.next_out;
  a = i.output;
  c = i.avail_out;
  s = i.next_in;
  r = i.input;
  d = i.avail_in;
  f = t.hold;
  l = t.bits;
  b = d;
  _ = c;
  V = pI;
  e: for (;;)
    switch (t.mode) {
      case HEAD:
        if (t.wrap === 0) {
          t.mode = TYPEDO;
          break;
        }
        for (; l < 16;) {
          if (d === 0) break e;
          d--;
          f += r[s++] << l;
          l += 8;
        }
        if (t.wrap & 2 && f === 35615) {
          if (t.wbits === 0) {
            t.wbits = 15;
          }
          t.check = 0;
          uint8Array[0] = f & 255;
          uint8Array[1] = (f >>> 8) & 255;
          t.check = crc32_1(t.check, uint8Array, 2, 0);
          f = 0;
          l = 0;
          t.mode = FLAGS;
          break;
        }
        if (t.head) {
          t.head.done = false;
        }
        if (!(t.wrap & 1) || (((f & 255) << 8) + (f >> 8)) % 31) {
          i.msg = "incorrect header check";
          t.mode = BAD;
          break;
        }
        if ((f & 15) !== Nct) {
          i.msg = "unknown compression method";
          t.mode = BAD;
          break;
        }
        f >>>= 4;
        l -= 4;
        S = (f & 15) + 8;
        if (t.wbits === 0) {
          t.wbits = S;
        }
        if (S > 15 || S > t.wbits) {
          i.msg = "invalid window size";
          t.mode = BAD;
          break;
        }
        t.dmax = 1 << t.wbits;
        t.flags = 0;
        i.adler = t.check = 1;
        t.mode = f & 512 ? DICTID : TYPE;
        f = 0;
        l = 0;
        break;
      case FLAGS:
        for (; l < 16;) {
          if (d === 0) break e;
          d--;
          f += r[s++] << l;
          l += 8;
        }
        t.flags = f;
        if ((t.flags & 255) !== Nct) {
          i.msg = "unknown compression method";
          t.mode = BAD;
          break;
        }
        if (t.flags & 57344) {
          i.msg = "unknown header flags set";
          t.mode = BAD;
          break;
        }
        if (t.head) {
          t.head.text = (f >> 8) & 1;
        }
        if (t.flags & 512 && t.wrap & 4) {
          uint8Array[0] = f & 255;
          uint8Array[1] = (f >>> 8) & 255;
          t.check = crc32_1(t.check, uint8Array, 2, 0);
        }
        f = 0;
        l = 0;
        t.mode = TIME;
      case TIME:
        for (; l < 32;) {
          if (d === 0) break e;
          d--;
          f += r[s++] << l;
          l += 8;
        }
        if (t.head) {
          t.head.time = f;
        }
        if (t.flags & 512 && t.wrap & 4) {
          uint8Array[0] = f & 255;
          uint8Array[1] = (f >>> 8) & 255;
          uint8Array[2] = (f >>> 16) & 255;
          uint8Array[3] = (f >>> 24) & 255;
          t.check = crc32_1(t.check, uint8Array, 4, 0);
        }
        f = 0;
        l = 0;
        t.mode = INFLATE_MODE_OS;
      case INFLATE_MODE_OS:
        for (; l < 16;) {
          if (d === 0) break e;
          d--;
          f += r[s++] << l;
          l += 8;
        }
        if (t.head) {
          t.head.xflags = f & 255;
          t.head.os = f >> 8;
        }
        if (t.flags & 512 && t.wrap & 4) {
          uint8Array[0] = f & 255;
          uint8Array[1] = (f >>> 8) & 255;
          t.check = crc32_1(t.check, uint8Array, 2, 0);
        }
        f = 0;
        l = 0;
        t.mode = EXLEN;
      case EXLEN:
        if (t.flags & 1024) {
          for (; l < 16;) {
            if (d === 0) break e;
            d--;
            f += r[s++] << l;
            l += 8;
          }
          t.length = f;
          if (t.head) {
            t.head.extra_len = f;
          }
          if (t.flags & 512 && t.wrap & 4) {
            uint8Array[0] = f & 255;
            uint8Array[1] = (f >>> 8) & 255;
            t.check = crc32_1(t.check, uint8Array, 2, 0);
          }
          f = 0;
          l = 0;
        } else if (t.head) {
          t.head.extra = null;
        }
        t.mode = EXTRA;
      case EXTRA:
        if (
          t.flags & 1024 &&
          ((u = t.length),
          u > d && (u = d),
          u &&
            (t.head &&
              ((S = t.head.extra_len - t.length),
              t.head.extra || (t.head.extra = new Uint8Array(t.head.extra_len)),
              t.head.extra.set(r.subarray(s, s + u), S)),
            t.flags & 512 && t.wrap & 4 && (t.check = crc32_1(t.check, r, u, s)),
            (d -= u),
            (s += u),
            (t.length -= u)),
          t.length)
        )
          break e;
        t.length = 0;
        t.mode = NAME;
      case NAME:
        if (t.flags & 2048) {
          if (d === 0) break e;
          u = 0;
          do {
            S = r[s + u++];
            if (t.head && S && t.length < 65536) {
              t.head.name += String.fromCharCode(S);
            }
          } while (S && u < d);
          if (t.flags & 512 && t.wrap & 4) {
            t.check = crc32_1(t.check, r, u, s);
          }
          d -= u;
          s += u;
          if (S) break e;
        } else if (t.head) {
          t.head.name = null;
        }
        t.length = 0;
        t.mode = COMMENT;
      case COMMENT:
        if (t.flags & 4096) {
          if (d === 0) break e;
          u = 0;
          do {
            S = r[s + u++];
            if (t.head && S && t.length < 65536) {
              t.head.comment += String.fromCharCode(S);
            }
          } while (S && u < d);
          if (t.flags & 512 && t.wrap & 4) {
            t.check = crc32_1(t.check, r, u, s);
          }
          d -= u;
          s += u;
          if (S) break e;
        } else if (t.head) {
          t.head.comment = null;
        }
        t.mode = HCRC;
      case HCRC:
        if (t.flags & 512) {
          for (; l < 16;) {
            if (d === 0) break e;
            d--;
            f += r[s++] << l;
            l += 8;
          }
          if (t.wrap & 4 && f !== (t.check & 65535)) {
            i.msg = "header crc mismatch";
            t.mode = BAD;
            break;
          }
          f = 0;
          l = 0;
        }
        if (t.head) {
          t.head.hcrc = (t.flags >> 9) & 1;
          t.head.done = true;
        }
        i.adler = t.check = 0;
        t.mode = TYPE;
        break;
      case DICTID:
        for (; l < 32;) {
          if (d === 0) break e;
          d--;
          f += r[s++] << l;
          l += 8;
        }
        i.adler = t.check = zswap32(f);
        f = 0;
        l = 0;
        t.mode = DICT;
      case DICT:
        if (t.havedict === 0) {
          i.next_out = o;
          i.avail_out = c;
          i.next_in = s;
          i.avail_in = d;
          t.hold = f;
          t.bits = l;
          return Rgt;
        }
        i.adler = t.check = 1;
        t.mode = TYPE;
      case TYPE:
        if (e === Agt || e === jce) break e;
      case TYPEDO:
        if (t.last) {
          f >>>= l & 7;
          l -= l & 7;
          t.mode = ___Ve;
          break;
        }
        for (; l < 3;) {
          if (d === 0) break e;
          d--;
          f += r[s++] << l;
          l += 8;
        }
        switch (((t.last = f & 1), (f >>>= 1), (l -= 1), f & 3)) {
          case 0:
            t.mode = STORED;
            break;
          case 1:
            fixedtables(t);
            t.mode = LEN_;
            if (e === jce) {
              f >>>= 2;
              l -= 2;
              break e;
            }
            break;
          case 2:
            t.mode = TABLE;
            break;
          case 3:
            i.msg = "invalid block type";
            t.mode = BAD;
        }
        f >>>= 2;
        l -= 2;
        break;
      case STORED:
        for (f >>>= l & 7, l -= l & 7; l < 32;) {
          if (d === 0) break e;
          d--;
          f += r[s++] << l;
          l += 8;
        }
        if ((f & 65535) !== ((f >>> 16) ^ 65535)) {
          i.msg = "invalid stored block lengths";
          t.mode = BAD;
          break;
        }
        t.length = f & 65535;
        f = 0;
        l = 0;
        t.mode = COPY_;
        if (e === jce) break e;
      case COPY_:
        t.mode = COPY;
      case COPY:
        u = t.length;
        if (u) {
          if (u > d) {
            u = d;
          }
          if (u > c) {
            u = c;
          }
          if (u === 0) break e;
          a.set(r.subarray(s, s + u), o);
          d -= u;
          s += u;
          c -= u;
          o += u;
          t.length -= u;
          break;
        }
        t.mode = TYPE;
        break;
      case TABLE:
        for (; l < 14;) {
          if (d === 0) break e;
          d--;
          f += r[s++] << l;
          l += 8;
        }
        t.nlen = (f & 31) + 257;
        f >>>= 5;
        l -= 5;
        t.ndist = (f & 31) + 1;
        f >>>= 5;
        l -= 5;
        t.ncode = (f & 15) + 4;
        f >>>= 4;
        l -= 4;
        if (t.nlen > 286 || t.ndist > 30) {
          i.msg = "too many length or distance symbols";
          t.mode = BAD;
          break;
        }
        t.have = 0;
        t.mode = LENLENS;
      case LENLENS:
        for (; t.have < t.ncode;) {
          for (; l < 3;) {
            if (d === 0) break e;
            d--;
            f += r[s++] << l;
            l += 8;
          }
          t.lens[uint8Array2[t.have++]] = f & 7;
          f >>>= 3;
          l -= 3;
        }
        for (; t.have < 19;) t.lens[uint8Array2[t.have++]] = 0;
        t.lencode = t.lendyn;
        t.lenbits = 7;
        X = { bits: t.lenbits };
        V = inftrees(INFLATE_CODES, t.lens, 0, 19, t.lencode, 0, t.work, X);
        t.lenbits = X.bits;
        if (V) {
          i.msg = "invalid code lengths set";
          t.mode = BAD;
          break;
        }
        t.have = 0;
        t.mode = CODELENS;
      case CODELENS:
        for (; t.have < t.nlen + t.ndist;) {
          for (
            ;
            (v = t.lencode[f & ((1 << t.lenbits) - 1)]),
              (w = v >>> 24),
              (I = (v >>> 16) & 255),
              (C = v & 65535),
              !(w <= l);
          ) {
            if (d === 0) break e;
            d--;
            f += r[s++] << l;
            l += 8;
          }
          if (C < 16) {
            f >>>= w;
            l -= w;
            t.lens[t.have++] = C;
          } else {
            if (C === 16) {
              for (Y = w + 2; l < Y;) {
                if (d === 0) break e;
                d--;
                f += r[s++] << l;
                l += 8;
              }
              f >>>= w;
              l -= w;
              if (t.have === 0) {
                i.msg = "invalid bit length repeat";
                t.mode = BAD;
                break;
              }
              S = t.lens[t.have - 1];
              u = 3 + (f & 3);
              f >>>= 2;
              l -= 2;
            } else if (C === 17) {
              for (Y = w + 3; l < Y;) {
                if (d === 0) break e;
                d--;
                f += r[s++] << l;
                l += 8;
              }
              f >>>= w;
              l -= w;
              S = 0;
              u = 3 + (f & 7);
              f >>>= 3;
              l -= 3;
            } else {
              for (Y = w + 7; l < Y;) {
                if (d === 0) break e;
                d--;
                f += r[s++] << l;
                l += 8;
              }
              f >>>= w;
              l -= w;
              S = 0;
              u = 11 + (f & 127);
              f >>>= 7;
              l -= 7;
            }
            if (t.have + u > t.nlen + t.ndist) {
              i.msg = "invalid bit length repeat";
              t.mode = BAD;
              break;
            }
            for (; u--;) t.lens[t.have++] = S;
          }
        }
        if (t.mode === BAD) break;
        if (t.lens[256] === 0) {
          i.msg = "invalid code -- missing end-of-block";
          t.mode = BAD;
          break;
        }
        t.lenbits = 9;
        X = { bits: t.lenbits };
        V = inftrees(INFLATE_LENS, t.lens, 0, t.nlen, t.lencode, 0, t.work, X);
        t.lenbits = X.bits;
        if (V) {
          i.msg = "invalid literal/lengths set";
          t.mode = BAD;
          break;
        }
        t.distbits = 6;
        t.distcode = t.distdyn;
        X = { bits: t.distbits };
        V = inftrees(INFLATE_DISTS, t.lens, t.nlen, t.ndist, t.distcode, 0, t.work, X);
        t.distbits = X.bits;
        if (V) {
          i.msg = "invalid distances set";
          t.mode = BAD;
          break;
        }
        t.mode = LEN_;
        if (e === jce) break e;
      case LEN_:
        t.mode = LEN;
      case LEN:
        if (d >= 6 && c >= 258) {
          i.next_out = o;
          i.avail_out = c;
          i.next_in = s;
          i.avail_in = d;
          t.hold = f;
          t.bits = l;
          inflateFast(i, _);
          o = i.next_out;
          a = i.output;
          c = i.avail_out;
          s = i.next_in;
          r = i.input;
          d = i.avail_in;
          f = t.hold;
          l = t.bits;
          if (t.mode === TYPE) {
            t.back = -1;
          }
          break;
        }
        for (
          t.back = 0;
          (v = t.lencode[f & ((1 << t.lenbits) - 1)]),
            (w = v >>> 24),
            (I = (v >>> 16) & 255),
            (C = v & 65535),
            !(w <= l);
        ) {
          if (d === 0) break e;
          d--;
          f += r[s++] << l;
          l += 8;
        }
        if (I && (I & 240) === 0) {
          for (
            W = w, T = I, k = C;
            (v = t.lencode[k + ((f & ((1 << (W + T)) - 1)) >> W)]),
              (w = v >>> 24),
              (I = (v >>> 16) & 255),
              (C = v & 65535),
              !(W + w <= l);
          ) {
            if (d === 0) break e;
            d--;
            f += r[s++] << l;
            l += 8;
          }
          f >>>= W;
          l -= W;
          t.back += W;
        }
        f >>>= w;
        l -= w;
        t.back += w;
        t.length = C;
        if (I === 0) {
          t.mode = LIT;
          break;
        }
        if (I & 32) {
          t.back = -1;
          t.mode = TYPE;
          break;
        }
        if (I & 64) {
          i.msg = "invalid literal/length code";
          t.mode = BAD;
          break;
        }
        t.extra = I & 15;
        t.mode = LENEXT;
      case LENEXT:
        if (t.extra) {
          for (Y = t.extra; l < Y;) {
            if (d === 0) break e;
            d--;
            f += r[s++] << l;
            l += 8;
          }
          t.length += f & ((1 << t.extra) - 1);
          f >>>= t.extra;
          l -= t.extra;
          t.back += t.extra;
        }
        t.was = t.length;
        t.mode = ___ir;
      case ___ir:
        for (
          ;
          (v = t.distcode[f & ((1 << t.distbits) - 1)]),
            (w = v >>> 24),
            (I = (v >>> 16) & 255),
            (C = v & 65535),
            !(w <= l);
        ) {
          if (d === 0) break e;
          d--;
          f += r[s++] << l;
          l += 8;
        }
        if ((I & 240) === 0) {
          for (
            W = w, T = I, k = C;
            (v = t.distcode[k + ((f & ((1 << (W + T)) - 1)) >> W)]),
              (w = v >>> 24),
              (I = (v >>> 16) & 255),
              (C = v & 65535),
              !(W + w <= l);
          ) {
            if (d === 0) break e;
            d--;
            f += r[s++] << l;
            l += 8;
          }
          f >>>= W;
          l -= W;
          t.back += W;
        }
        f >>>= w;
        l -= w;
        t.back += w;
        if (I & 64) {
          i.msg = "invalid distance code";
          t.mode = BAD;
          break;
        }
        t.offset = C;
        t.extra = I & 15;
        t.mode = DISTEXT;
      case DISTEXT:
        if (t.extra) {
          for (Y = t.extra; l < Y;) {
            if (d === 0) break e;
            d--;
            f += r[s++] << l;
            l += 8;
          }
          t.offset += f & ((1 << t.extra) - 1);
          f >>>= t.extra;
          l -= t.extra;
          t.back += t.extra;
        }
        if (t.offset > t.dmax) {
          i.msg = "invalid distance too far back";
          t.mode = BAD;
          break;
        }
        t.mode = MATCH;
      case MATCH:
        if (c === 0) break e;
        u = _ - c;
        if (t.offset > u) {
          u = t.offset - u;
          if (u > t.whave && t.sane) {
            i.msg = "invalid distance too far back";
            t.mode = BAD;
            break;
          }
          if (u > t.wnext) {
            u -= t.wnext;
            p = t.wsize - u;
          } else {
            p = t.wnext - u;
          }
          if (u > t.length) {
            u = t.length;
          }
          m = t.window;
        } else {
          m = a;
          p = o - t.offset;
          u = t.length;
        }
        if (u > c) {
          u = c;
        }
        c -= u;
        t.length -= u;
        do a[o++] = m[p++];
        while (--u);
        if (t.length === 0) {
          t.mode = LEN;
        }
        break;
      case LIT:
        if (c === 0) break e;
        a[o++] = t.length;
        c--;
        t.mode = LEN;
        break;
      case ___Ve:
        if (t.wrap) {
          for (; l < 32;) {
            if (d === 0) break e;
            d--;
            f |= r[s++] << l;
            l += 8;
          }
          _ -= c;
          i.total_out += _;
          t.total += _;
          if (t.wrap & 4 && _) {
            i.adler = t.check = t.flags ? crc32_1(t.check, a, _, o - _) : adler32_1(t.check, a, _, o - _);
          }
          _ = c;
          if (t.wrap & 4 && (t.flags ? f : zswap32(f)) !== t.check) {
            i.msg = "incorrect data check";
            t.mode = BAD;
            break;
          }
          f = 0;
          l = 0;
        }
        t.mode = LENGTH;
      case LENGTH:
        if (t.wrap && t.flags) {
          for (; l < 32;) {
            if (d === 0) break e;
            d--;
            f += r[s++] << l;
            l += 8;
          }
          if (t.wrap & 4 && f !== (t.total & 4294967295)) {
            i.msg = "incorrect length check";
            t.mode = BAD;
            break;
          }
          f = 0;
          l = 0;
        }
        t.mode = DONE;
      case DONE:
        V = Tgt;
        break e;
      case BAD:
        V = Sft;
        break e;
      case MEM:
        return Pft;
      case SYNC:
      default:
        return zu;
    }
  i.next_out = o;
  i.avail_out = c;
  i.next_in = s;
  i.avail_in = d;
  t.hold = f;
  t.bits = l;
  if (t.wsize || (_ !== i.avail_out && t.mode < BAD && (t.mode < ___Ve || e !== Dct))) {
    updatewindow(i, i.output, i.next_out, _ - i.avail_out);
  }
  b -= i.avail_in;
  _ -= i.avail_out;
  i.total_in += b;
  i.total_out += _;
  t.total += _;
  if (t.wrap & 4 && _) {
    i.adler = t.check = t.flags ? crc32_1(t.check, a, _, i.next_out - _) : adler32_1(t.check, a, _, i.next_out - _);
  }
  i.data_type =
    t.bits + (t.last ? 64 : 0) + (t.mode === TYPE ? 128 : 0) + (t.mode === LEN_ || t.mode === COPY_ ? 256 : 0);
  if (((b === 0 && _ === 0) || e === Dct) && V === pI) {
    V = kgt;
  }
  return V;
}, "inflate$2");
var inflateEnd = __name((i) => {
  if (inflateStateCheck(i)) return zu;
  let state = i.state;
  if (state.window) {
    state.window = null;
  }
  i.state = null;
  return pI;
}, "inflateEnd");
var inflateGetHeader = __name((i, e) => {
  if (inflateStateCheck(i)) return zu;
  let state = i.state;
  return (state.wrap & 2) === 0 ? zu : ((state.head = e), (e.done = false), pI);
}, "inflateGetHeader");
var inflateSetDictionary = __name((i, e) => {
  let length = e.length;
  let r;
  let a;
  let s;
  return inflateStateCheck(i) || ((r = i.state), r.wrap !== 0 && r.mode !== DICT)
    ? zu
    : r.mode === DICT && ((a = 1), (a = adler32_1(a, e, length, 0)), a !== r.check)
      ? Sft
      : ((s = updatewindow(i, e, length, length)), s ? ((r.mode = MEM), Pft) : ((r.havedict = 1), pI));
}, "inflateSetDictionary");
var inflateReset_1 = inflateReset;
var inflateReset2_1 = inflateReset2;
var inflateResetKeep_1 = inflateResetKeep;
var inflateInit_1 = inflateInit;
var inflateInit2_1 = inflateInit2;
var inflate_2 = inflateCore;
var inflateEnd_1 = inflateEnd;
var inflateGetHeader_1 = inflateGetHeader;
var inflateSetDictionary_1 = inflateSetDictionary;
var inflateInfo = "pako inflate (from Nodeca project)";
var inflate_1 = {
  inflateReset: inflateReset_1,
  inflateReset2: inflateReset2_1,
  inflateResetKeep: inflateResetKeep_1,
  inflateInit: inflateInit_1,
  inflateInit2: inflateInit2_1,
  inflate: inflate_2,
  inflateEnd: inflateEnd_1,
  inflateGetHeader: inflateGetHeader_1,
  inflateSetDictionary: inflateSetDictionary_1,
  inflateInfo: inflateInfo,
};
function GZheader() {
  this.text = 0;
  this.time = 0;
  this.xflags = 0;
  this.os = 0;
  this.extra = null;
  this.extra_len = 0;
  this.name = "";
  this.comment = "";
  this.hcrc = 0;
  this.done = false;
}
__name(GZheader, "GZheader");
