var inflateStateCheck = __name((stream) => {
  if (!stream) return 1;
  let state = stream.state;
  return !state || state.strm !== stream || state.mode < HEAD || state.mode > SYNC ? 1 : 0;
}, "inflateStateCheck");
var inflateResetKeep = __name((stream) => {
  if (inflateStateCheck(stream)) return INFLATE_Z_STREAM_ERROR;
  let state = stream.state;
  stream.total_in = stream.total_out = state.total = 0;
  stream.msg = "";
  if (state.wrap) {
    stream.adler = state.wrap & 1;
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
  return INFLATE_Z_OK;
}, "inflateResetKeep");
var inflateReset = __name((stream) => {
  if (inflateStateCheck(stream)) return INFLATE_Z_STREAM_ERROR;
  let state = stream.state;
  state.wsize = 0;
  state.whave = 0;
  state.wnext = 0;
  return inflateResetKeep(stream);
}, "inflateReset");
var inflateReset2 = __name((stream, windowBits) => {
  let wrap;
  if (inflateStateCheck(stream)) return INFLATE_Z_STREAM_ERROR;
  let state = stream.state;
  if (windowBits < 0) {
    wrap = 0;
    windowBits = -windowBits;
  } else {
    wrap = (windowBits >> 4) + 5;
    if (windowBits < 48) {
      windowBits &= 15;
    }
  }
  return windowBits && (windowBits < 8 || windowBits > 15)
    ? INFLATE_Z_STREAM_ERROR
    : (state.window !== null && state.wbits !== windowBits && (state.window = null),
      (state.wrap = wrap),
      (state.wbits = windowBits),
      inflateReset(stream));
}, "inflateReset2");
var inflateInit2 = __name((stream, windowBits) => {
  if (!stream) return INFLATE_Z_STREAM_ERROR;
  let inflateState = new InflateState();
  stream.state = inflateState;
  inflateState.strm = stream;
  inflateState.window = null;
  inflateState.mode = HEAD;
  let ret = inflateReset2(stream, windowBits);
  if (ret !== INFLATE_Z_OK) {
    stream.state = null;
  }
  return ret;
}, "inflateInit2");
var inflateInit = __name((stream) => inflateInit2(stream, DEF_WBITS), "inflateInit");
var virgin = true;
var lenfix;
var distfix;
var fixedtables = __name((state) => {
  if (virgin) {
    lenfix = new Int32Array(512);
    distfix = new Int32Array(32);
    let sym = 0;
    for (; sym < 144;) state.lens[sym++] = 8;
    for (; sym < 256;) state.lens[sym++] = 9;
    for (; sym < 280;) state.lens[sym++] = 7;
    for (; sym < 288;) state.lens[sym++] = 8;
    for (inftrees(INFLATE_LENS, state.lens, 0, 288, lenfix, 0, state.work, { bits: 9 }), sym = 0; sym < 32;)
      state.lens[sym++] = 5;
    inftrees(INFLATE_DISTS, state.lens, 0, 32, distfix, 0, state.work, { bits: 5 });
    virgin = false;
  }
  state.lencode = lenfix;
  state.lenbits = 9;
  state.distcode = distfix;
  state.distbits = 5;
}, "fixedtables");
var updatewindow = __name((stream, source, end, copy) => {
  let dist;
  let state = stream.state;
  if (state.window === null) {
    state.wsize = 1 << state.wbits;
    state.wnext = 0;
    state.whave = 0;
    state.window = new Uint8Array(state.wsize);
  }
  if (copy >= state.wsize) {
    state.window.set(source.subarray(end - state.wsize, end), 0);
    state.wnext = 0;
    state.whave = state.wsize;
  } else {
    dist = state.wsize - state.wnext;
    if (dist > copy) {
      dist = copy;
    }
    state.window.set(source.subarray(end - copy, end - copy + dist), state.wnext);
    copy -= dist;
    if (copy) {
      state.window.set(source.subarray(end - copy, end), 0);
      state.wnext = copy;
      state.whave = state.wsize;
    } else {
      state.wnext += dist;
      if (state.wnext === state.wsize) {
        state.wnext = 0;
      }
      if (state.whave < state.wsize) {
        state.whave += dist;
      }
    }
  }
  return 0;
}, "updatewindow");
var inflateCore = __name((stream, flush) => {
  let state;
  let input;
  let output;
  let nextIn;
  let nextOut;
  let availIn;
  let availOut;
  let hold;
  let bits;
  let inCount;
  let outCount;
  let copy;
  let from;
  let fromSource;
  let here = 0;
  let hereBits;
  let hereOp;
  let hereVal;
  let lastBits;
  let lastOp;
  let lastVal;
  let len;
  let ret;
  let uint8Array = new Uint8Array(4);
  let opts;
  let need;
  let uint8Array2 = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
  if (inflateStateCheck(stream) || !stream.output || (!stream.input && stream.avail_in !== 0))
    return INFLATE_Z_STREAM_ERROR;
  state = stream.state;
  if (state.mode === TYPE) {
    state.mode = TYPEDO;
  }
  nextOut = stream.next_out;
  output = stream.output;
  availOut = stream.avail_out;
  nextIn = stream.next_in;
  input = stream.input;
  availIn = stream.avail_in;
  hold = state.hold;
  bits = state.bits;
  inCount = availIn;
  outCount = availOut;
  ret = INFLATE_Z_OK;
  e: for (;;)
    switch (state.mode) {
      case HEAD:
        if (state.wrap === 0) {
          state.mode = TYPEDO;
          break;
        }
        for (; bits < 16;) {
          if (availIn === 0) break e;
          availIn--;
          hold += input[nextIn++] << bits;
          bits += 8;
        }
        if (state.wrap & 2 && hold === 35615) {
          if (state.wbits === 0) {
            state.wbits = 15;
          }
          state.check = 0;
          uint8Array[0] = hold & 255;
          uint8Array[1] = (hold >>> 8) & 255;
          state.check = crc32_1(state.check, uint8Array, 2, 0);
          hold = 0;
          bits = 0;
          state.mode = FLAGS;
          break;
        }
        if (state.head) {
          state.head.done = false;
        }
        if (!(state.wrap & 1) || (((hold & 255) << 8) + (hold >> 8)) % 31) {
          stream.msg = "incorrect header check";
          state.mode = BAD;
          break;
        }
        if ((hold & 15) !== INFLATE_Z_DEFLATED) {
          stream.msg = "unknown compression method";
          state.mode = BAD;
          break;
        }
        hold >>>= 4;
        bits -= 4;
        len = (hold & 15) + 8;
        if (state.wbits === 0) {
          state.wbits = len;
        }
        if (len > 15 || len > state.wbits) {
          stream.msg = "invalid window size";
          state.mode = BAD;
          break;
        }
        state.dmax = 1 << state.wbits;
        state.flags = 0;
        stream.adler = state.check = 1;
        state.mode = hold & 512 ? DICTID : TYPE;
        hold = 0;
        bits = 0;
        break;
      case FLAGS:
        for (; bits < 16;) {
          if (availIn === 0) break e;
          availIn--;
          hold += input[nextIn++] << bits;
          bits += 8;
        }
        state.flags = hold;
        if ((state.flags & 255) !== INFLATE_Z_DEFLATED) {
          stream.msg = "unknown compression method";
          state.mode = BAD;
          break;
        }
        if (state.flags & 57344) {
          stream.msg = "unknown header flags set";
          state.mode = BAD;
          break;
        }
        if (state.head) {
          state.head.text = (hold >> 8) & 1;
        }
        if (state.flags & 512 && state.wrap & 4) {
          uint8Array[0] = hold & 255;
          uint8Array[1] = (hold >>> 8) & 255;
          state.check = crc32_1(state.check, uint8Array, 2, 0);
        }
        hold = 0;
        bits = 0;
        state.mode = TIME;
      case TIME:
        for (; bits < 32;) {
          if (availIn === 0) break e;
          availIn--;
          hold += input[nextIn++] << bits;
          bits += 8;
        }
        if (state.head) {
          state.head.time = hold;
        }
        if (state.flags & 512 && state.wrap & 4) {
          uint8Array[0] = hold & 255;
          uint8Array[1] = (hold >>> 8) & 255;
          uint8Array[2] = (hold >>> 16) & 255;
          uint8Array[3] = (hold >>> 24) & 255;
          state.check = crc32_1(state.check, uint8Array, 4, 0);
        }
        hold = 0;
        bits = 0;
        state.mode = INFLATE_MODE_OS;
      case INFLATE_MODE_OS:
        for (; bits < 16;) {
          if (availIn === 0) break e;
          availIn--;
          hold += input[nextIn++] << bits;
          bits += 8;
        }
        if (state.head) {
          state.head.xflags = hold & 255;
          state.head.os = hold >> 8;
        }
        if (state.flags & 512 && state.wrap & 4) {
          uint8Array[0] = hold & 255;
          uint8Array[1] = (hold >>> 8) & 255;
          state.check = crc32_1(state.check, uint8Array, 2, 0);
        }
        hold = 0;
        bits = 0;
        state.mode = EXLEN;
      case EXLEN:
        if (state.flags & 1024) {
          for (; bits < 16;) {
            if (availIn === 0) break e;
            availIn--;
            hold += input[nextIn++] << bits;
            bits += 8;
          }
          state.length = hold;
          if (state.head) {
            state.head.extra_len = hold;
          }
          if (state.flags & 512 && state.wrap & 4) {
            uint8Array[0] = hold & 255;
            uint8Array[1] = (hold >>> 8) & 255;
            state.check = crc32_1(state.check, uint8Array, 2, 0);
          }
          hold = 0;
          bits = 0;
        } else if (state.head) {
          state.head.extra = null;
        }
        state.mode = EXTRA;
      case EXTRA:
        if (
          state.flags & 1024 &&
          ((copy = state.length),
          copy > availIn && (copy = availIn),
          copy &&
            (state.head &&
              ((len = state.head.extra_len - state.length),
              state.head.extra || (state.head.extra = new Uint8Array(state.head.extra_len)),
              state.head.extra.set(input.subarray(nextIn, nextIn + copy), len)),
            state.flags & 512 && state.wrap & 4 && (state.check = crc32_1(state.check, input, copy, nextIn)),
            (availIn -= copy),
            (nextIn += copy),
            (state.length -= copy)),
          state.length)
        )
          break e;
        state.length = 0;
        state.mode = NAME;
      case NAME:
        if (state.flags & 2048) {
          if (availIn === 0) break e;
          copy = 0;
          do {
            len = input[nextIn + copy++];
            if (state.head && len && state.length < 65536) {
              state.head.name += String.fromCharCode(len);
            }
          } while (len && copy < availIn);
          if (state.flags & 512 && state.wrap & 4) {
            state.check = crc32_1(state.check, input, copy, nextIn);
          }
          availIn -= copy;
          nextIn += copy;
          if (len) break e;
        } else if (state.head) {
          state.head.name = null;
        }
        state.length = 0;
        state.mode = COMMENT;
      case COMMENT:
        if (state.flags & 4096) {
          if (availIn === 0) break e;
          copy = 0;
          do {
            len = input[nextIn + copy++];
            if (state.head && len && state.length < 65536) {
              state.head.comment += String.fromCharCode(len);
            }
          } while (len && copy < availIn);
          if (state.flags & 512 && state.wrap & 4) {
            state.check = crc32_1(state.check, input, copy, nextIn);
          }
          availIn -= copy;
          nextIn += copy;
          if (len) break e;
        } else if (state.head) {
          state.head.comment = null;
        }
        state.mode = HCRC;
      case HCRC:
        if (state.flags & 512) {
          for (; bits < 16;) {
            if (availIn === 0) break e;
            availIn--;
            hold += input[nextIn++] << bits;
            bits += 8;
          }
          if (state.wrap & 4 && hold !== (state.check & 65535)) {
            stream.msg = "header crc mismatch";
            state.mode = BAD;
            break;
          }
          hold = 0;
          bits = 0;
        }
        if (state.head) {
          state.head.hcrc = (state.flags >> 9) & 1;
          state.head.done = true;
        }
        stream.adler = state.check = 0;
        state.mode = TYPE;
        break;
      case DICTID:
        for (; bits < 32;) {
          if (availIn === 0) break e;
          availIn--;
          hold += input[nextIn++] << bits;
          bits += 8;
        }
        stream.adler = state.check = zswap32(hold);
        hold = 0;
        bits = 0;
        state.mode = DICT;
      case DICT:
        if (state.havedict === 0) {
          stream.next_out = nextOut;
          stream.avail_out = availOut;
          stream.next_in = nextIn;
          stream.avail_in = availIn;
          state.hold = hold;
          state.bits = bits;
          return INFLATE_Z_NEED_DICT;
        }
        stream.adler = state.check = 1;
        state.mode = TYPE;
      case TYPE:
        if (flush === INFLATE_Z_BLOCK || flush === INFLATE_Z_TREES) break e;
      case TYPEDO:
        if (state.last) {
          hold >>>= bits & 7;
          bits -= bits & 7;
          state.mode = CHECK;
          break;
        }
        for (; bits < 3;) {
          if (availIn === 0) break e;
          availIn--;
          hold += input[nextIn++] << bits;
          bits += 8;
        }
        switch (((state.last = hold & 1), (hold >>>= 1), (bits -= 1), hold & 3)) {
          case 0:
            state.mode = STORED;
            break;
          case 1:
            fixedtables(state);
            state.mode = LEN_;
            if (flush === INFLATE_Z_TREES) {
              hold >>>= 2;
              bits -= 2;
              break e;
            }
            break;
          case 2:
            state.mode = TABLE;
            break;
          case 3:
            stream.msg = "invalid block type";
            state.mode = BAD;
        }
        hold >>>= 2;
        bits -= 2;
        break;
      case STORED:
        for (hold >>>= bits & 7, bits -= bits & 7; bits < 32;) {
          if (availIn === 0) break e;
          availIn--;
          hold += input[nextIn++] << bits;
          bits += 8;
        }
        if ((hold & 65535) !== ((hold >>> 16) ^ 65535)) {
          stream.msg = "invalid stored block lengths";
          state.mode = BAD;
          break;
        }
        state.length = hold & 65535;
        hold = 0;
        bits = 0;
        state.mode = COPY_;
        if (flush === INFLATE_Z_TREES) break e;
      case COPY_:
        state.mode = COPY;
      case COPY:
        copy = state.length;
        if (copy) {
          if (copy > availIn) {
            copy = availIn;
          }
          if (copy > availOut) {
            copy = availOut;
          }
          if (copy === 0) break e;
          output.set(input.subarray(nextIn, nextIn + copy), nextOut);
          availIn -= copy;
          nextIn += copy;
          availOut -= copy;
          nextOut += copy;
          state.length -= copy;
          break;
        }
        state.mode = TYPE;
        break;
      case TABLE:
        for (; bits < 14;) {
          if (availIn === 0) break e;
          availIn--;
          hold += input[nextIn++] << bits;
          bits += 8;
        }
        state.nlen = (hold & 31) + 257;
        hold >>>= 5;
        bits -= 5;
        state.ndist = (hold & 31) + 1;
        hold >>>= 5;
        bits -= 5;
        state.ncode = (hold & 15) + 4;
        hold >>>= 4;
        bits -= 4;
        if (state.nlen > 286 || state.ndist > 30) {
          stream.msg = "too many length or distance symbols";
          state.mode = BAD;
          break;
        }
        state.have = 0;
        state.mode = LENLENS;
      case LENLENS:
        for (; state.have < state.ncode;) {
          for (; bits < 3;) {
            if (availIn === 0) break e;
            availIn--;
            hold += input[nextIn++] << bits;
            bits += 8;
          }
          state.lens[uint8Array2[state.have++]] = hold & 7;
          hold >>>= 3;
          bits -= 3;
        }
        for (; state.have < 19;) state.lens[uint8Array2[state.have++]] = 0;
        state.lencode = state.lendyn;
        state.lenbits = 7;
        opts = { bits: state.lenbits };
        ret = inftrees(INFLATE_CODES, state.lens, 0, 19, state.lencode, 0, state.work, opts);
        state.lenbits = opts.bits;
        if (ret) {
          stream.msg = "invalid code lengths set";
          state.mode = BAD;
          break;
        }
        state.have = 0;
        state.mode = CODELENS;
      case CODELENS:
        for (; state.have < state.nlen + state.ndist;) {
          for (
            ;
            (here = state.lencode[hold & ((1 << state.lenbits) - 1)]),
              (hereBits = here >>> 24),
              (hereOp = (here >>> 16) & 255),
              (hereVal = here & 65535),
              !(hereBits <= bits);
          ) {
            if (availIn === 0) break e;
            availIn--;
            hold += input[nextIn++] << bits;
            bits += 8;
          }
          if (hereVal < 16) {
            hold >>>= hereBits;
            bits -= hereBits;
            state.lens[state.have++] = hereVal;
          } else {
            if (hereVal === 16) {
              for (need = hereBits + 2; bits < need;) {
                if (availIn === 0) break e;
                availIn--;
                hold += input[nextIn++] << bits;
                bits += 8;
              }
              hold >>>= hereBits;
              bits -= hereBits;
              if (state.have === 0) {
                stream.msg = "invalid bit length repeat";
                state.mode = BAD;
                break;
              }
              len = state.lens[state.have - 1];
              copy = 3 + (hold & 3);
              hold >>>= 2;
              bits -= 2;
            } else if (hereVal === 17) {
              for (need = hereBits + 3; bits < need;) {
                if (availIn === 0) break e;
                availIn--;
                hold += input[nextIn++] << bits;
                bits += 8;
              }
              hold >>>= hereBits;
              bits -= hereBits;
              len = 0;
              copy = 3 + (hold & 7);
              hold >>>= 3;
              bits -= 3;
            } else {
              for (need = hereBits + 7; bits < need;) {
                if (availIn === 0) break e;
                availIn--;
                hold += input[nextIn++] << bits;
                bits += 8;
              }
              hold >>>= hereBits;
              bits -= hereBits;
              len = 0;
              copy = 11 + (hold & 127);
              hold >>>= 7;
              bits -= 7;
            }
            if (state.have + copy > state.nlen + state.ndist) {
              stream.msg = "invalid bit length repeat";
              state.mode = BAD;
              break;
            }
            for (; copy--;) state.lens[state.have++] = len;
          }
        }
        if (state.mode === BAD) break;
        if (state.lens[256] === 0) {
          stream.msg = "invalid code -- missing end-of-block";
          state.mode = BAD;
          break;
        }
        state.lenbits = 9;
        opts = { bits: state.lenbits };
        ret = inftrees(INFLATE_LENS, state.lens, 0, state.nlen, state.lencode, 0, state.work, opts);
        state.lenbits = opts.bits;
        if (ret) {
          stream.msg = "invalid literal/lengths set";
          state.mode = BAD;
          break;
        }
        state.distbits = 6;
        state.distcode = state.distdyn;
        opts = { bits: state.distbits };
        ret = inftrees(INFLATE_DISTS, state.lens, state.nlen, state.ndist, state.distcode, 0, state.work, opts);
        state.distbits = opts.bits;
        if (ret) {
          stream.msg = "invalid distances set";
          state.mode = BAD;
          break;
        }
        state.mode = LEN_;
        if (flush === INFLATE_Z_TREES) break e;
      case LEN_:
        state.mode = LEN;
      case LEN:
        if (availIn >= 6 && availOut >= 258) {
          stream.next_out = nextOut;
          stream.avail_out = availOut;
          stream.next_in = nextIn;
          stream.avail_in = availIn;
          state.hold = hold;
          state.bits = bits;
          inflateFast(stream, outCount);
          nextOut = stream.next_out;
          output = stream.output;
          availOut = stream.avail_out;
          nextIn = stream.next_in;
          input = stream.input;
          availIn = stream.avail_in;
          hold = state.hold;
          bits = state.bits;
          if (state.mode === TYPE) {
            state.back = -1;
          }
          break;
        }
        for (
          state.back = 0;
          (here = state.lencode[hold & ((1 << state.lenbits) - 1)]),
            (hereBits = here >>> 24),
            (hereOp = (here >>> 16) & 255),
            (hereVal = here & 65535),
            !(hereBits <= bits);
        ) {
          if (availIn === 0) break e;
          availIn--;
          hold += input[nextIn++] << bits;
          bits += 8;
        }
        if (hereOp && (hereOp & 240) === 0) {
          for (
            lastBits = hereBits, lastOp = hereOp, lastVal = hereVal;
            (here = state.lencode[lastVal + ((hold & ((1 << (lastBits + lastOp)) - 1)) >> lastBits)]),
              (hereBits = here >>> 24),
              (hereOp = (here >>> 16) & 255),
              (hereVal = here & 65535),
              !(lastBits + hereBits <= bits);
          ) {
            if (availIn === 0) break e;
            availIn--;
            hold += input[nextIn++] << bits;
            bits += 8;
          }
          hold >>>= lastBits;
          bits -= lastBits;
          state.back += lastBits;
        }
        hold >>>= hereBits;
        bits -= hereBits;
        state.back += hereBits;
        state.length = hereVal;
        if (hereOp === 0) {
          state.mode = LIT;
          break;
        }
        if (hereOp & 32) {
          state.back = -1;
          state.mode = TYPE;
          break;
        }
        if (hereOp & 64) {
          stream.msg = "invalid literal/length code";
          state.mode = BAD;
          break;
        }
        state.extra = hereOp & 15;
        state.mode = LENEXT;
      case LENEXT:
        if (state.extra) {
          for (need = state.extra; bits < need;) {
            if (availIn === 0) break e;
            availIn--;
            hold += input[nextIn++] << bits;
            bits += 8;
          }
          state.length += hold & ((1 << state.extra) - 1);
          hold >>>= state.extra;
          bits -= state.extra;
          state.back += state.extra;
        }
        state.was = state.length;
        state.mode = DIST;
      case DIST:
        for (
          ;
          (here = state.distcode[hold & ((1 << state.distbits) - 1)]),
            (hereBits = here >>> 24),
            (hereOp = (here >>> 16) & 255),
            (hereVal = here & 65535),
            !(hereBits <= bits);
        ) {
          if (availIn === 0) break e;
          availIn--;
          hold += input[nextIn++] << bits;
          bits += 8;
        }
        if ((hereOp & 240) === 0) {
          for (
            lastBits = hereBits, lastOp = hereOp, lastVal = hereVal;
            (here = state.distcode[lastVal + ((hold & ((1 << (lastBits + lastOp)) - 1)) >> lastBits)]),
              (hereBits = here >>> 24),
              (hereOp = (here >>> 16) & 255),
              (hereVal = here & 65535),
              !(lastBits + hereBits <= bits);
          ) {
            if (availIn === 0) break e;
            availIn--;
            hold += input[nextIn++] << bits;
            bits += 8;
          }
          hold >>>= lastBits;
          bits -= lastBits;
          state.back += lastBits;
        }
        hold >>>= hereBits;
        bits -= hereBits;
        state.back += hereBits;
        if (hereOp & 64) {
          stream.msg = "invalid distance code";
          state.mode = BAD;
          break;
        }
        state.offset = hereVal;
        state.extra = hereOp & 15;
        state.mode = DISTEXT;
      case DISTEXT:
        if (state.extra) {
          for (need = state.extra; bits < need;) {
            if (availIn === 0) break e;
            availIn--;
            hold += input[nextIn++] << bits;
            bits += 8;
          }
          state.offset += hold & ((1 << state.extra) - 1);
          hold >>>= state.extra;
          bits -= state.extra;
          state.back += state.extra;
        }
        if (state.offset > state.dmax) {
          stream.msg = "invalid distance too far back";
          state.mode = BAD;
          break;
        }
        state.mode = MATCH;
      case MATCH:
        if (availOut === 0) break e;
        copy = outCount - availOut;
        if (state.offset > copy) {
          copy = state.offset - copy;
          if (copy > state.whave && state.sane) {
            stream.msg = "invalid distance too far back";
            state.mode = BAD;
            break;
          }
          if (copy > state.wnext) {
            copy -= state.wnext;
            from = state.wsize - copy;
          } else {
            from = state.wnext - copy;
          }
          if (copy > state.length) {
            copy = state.length;
          }
          fromSource = state.window;
        } else {
          fromSource = output;
          from = nextOut - state.offset;
          copy = state.length;
        }
        if (copy > availOut) {
          copy = availOut;
        }
        availOut -= copy;
        state.length -= copy;
        do output[nextOut++] = fromSource[from++];
        while (--copy);
        if (state.length === 0) {
          state.mode = LEN;
        }
        break;
      case LIT:
        if (availOut === 0) break e;
        output[nextOut++] = state.length;
        availOut--;
        state.mode = LEN;
        break;
      case CHECK:
        if (state.wrap) {
          for (; bits < 32;) {
            if (availIn === 0) break e;
            availIn--;
            hold |= input[nextIn++] << bits;
            bits += 8;
          }
          outCount -= availOut;
          stream.total_out += outCount;
          state.total += outCount;
          if (state.wrap & 4 && outCount) {
            stream.adler = state.check = state.flags
              ? crc32_1(state.check, output, outCount, nextOut - outCount)
              : adler32_1(state.check, output, outCount, nextOut - outCount);
          }
          outCount = availOut;
          if (state.wrap & 4 && (state.flags ? hold : zswap32(hold)) !== state.check) {
            stream.msg = "incorrect data check";
            state.mode = BAD;
            break;
          }
          hold = 0;
          bits = 0;
        }
        state.mode = LENGTH;
      case LENGTH:
        if (state.wrap && state.flags) {
          for (; bits < 32;) {
            if (availIn === 0) break e;
            availIn--;
            hold += input[nextIn++] << bits;
            bits += 8;
          }
          if (state.wrap & 4 && hold !== (state.total & 4294967295)) {
            stream.msg = "incorrect length check";
            state.mode = BAD;
            break;
          }
          hold = 0;
          bits = 0;
        }
        state.mode = DONE;
      case DONE:
        ret = INFLATE_Z_STREAM_END;
        break e;
      case BAD:
        ret = INFLATE_Z_DATA_ERROR;
        break e;
      case MEM:
        return INFLATE_Z_MEM_ERROR;
      case SYNC:
      default:
        return INFLATE_Z_STREAM_ERROR;
    }
  stream.next_out = nextOut;
  stream.avail_out = availOut;
  stream.next_in = nextIn;
  stream.avail_in = availIn;
  state.hold = hold;
  state.bits = bits;
  if (
    state.wsize ||
    (outCount !== stream.avail_out && state.mode < BAD && (state.mode < CHECK || flush !== INFLATE_Z_FINISH))
  ) {
    updatewindow(stream, stream.output, stream.next_out, outCount - stream.avail_out);
  }
  inCount -= stream.avail_in;
  outCount -= stream.avail_out;
  stream.total_in += inCount;
  stream.total_out += outCount;
  state.total += outCount;
  if (state.wrap & 4 && outCount) {
    stream.adler = state.check = state.flags
      ? crc32_1(state.check, output, outCount, stream.next_out - outCount)
      : adler32_1(state.check, output, outCount, stream.next_out - outCount);
  }
  stream.data_type =
    state.bits +
    (state.last ? 64 : 0) +
    (state.mode === TYPE ? 128 : 0) +
    (state.mode === LEN_ || state.mode === COPY_ ? 256 : 0);
  if (((inCount === 0 && outCount === 0) || flush === INFLATE_Z_FINISH) && ret === INFLATE_Z_OK) {
    ret = INFLATE_Z_BUF_ERROR;
  }
  return ret;
}, "inflate$2");
var inflateEnd = __name((stream) => {
  if (inflateStateCheck(stream)) return INFLATE_Z_STREAM_ERROR;
  let state = stream.state;
  if (state.window) {
    state.window = null;
  }
  stream.state = null;
  return INFLATE_Z_OK;
}, "inflateEnd");
var inflateGetHeader = __name((stream, head) => {
  if (inflateStateCheck(stream)) return INFLATE_Z_STREAM_ERROR;
  let state = stream.state;
  return (state.wrap & 2) === 0 ? INFLATE_Z_STREAM_ERROR : ((state.head = head), (head.done = false), INFLATE_Z_OK);
}, "inflateGetHeader");
var inflateSetDictionary = __name((stream, dictionary) => {
  let length = dictionary.length;
  let state;
  let dictid;
  let ret;
  return inflateStateCheck(stream) || ((state = stream.state), state.wrap !== 0 && state.mode !== DICT)
    ? INFLATE_Z_STREAM_ERROR
    : state.mode === DICT && ((dictid = 1), (dictid = adler32_1(dictid, dictionary, length, 0)), dictid !== state.check)
      ? INFLATE_Z_DATA_ERROR
      : ((ret = updatewindow(stream, dictionary, length, length)),
        ret ? ((state.mode = MEM), INFLATE_Z_MEM_ERROR) : ((state.havedict = 1), INFLATE_Z_OK));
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
