var deflateStateCheck = __name((i) => {
  if (!i) return 1;
  let state = i.state;
  return !state ||
    state.strm !== i ||
    (state.status !== INIT_STATE &&
      state.status !== GZIP_STATE &&
      state.status !== EXTRA_STATE &&
      state.status !== NAME_STATE &&
      state.status !== COMMENT_STATE &&
      state.status !== HCRC_STATE &&
      state.status !== BUSY_STATE &&
      state.status !== FINISH_STATE)
    ? 1
    : 0;
}, "deflateStateCheck");
var deflateResetKeep = __name((i) => {
  if (deflateStateCheck(i)) return err(i, x4);
  i.total_in = i.total_out = 0;
  i.data_type = vmt;
  let state = i.state;
  state.pending = 0;
  state.pending_out = 0;
  if (state.wrap < 0) {
    state.wrap = -state.wrap;
  }
  state.status = state.wrap === 2 ? GZIP_STATE : state.wrap ? INIT_STATE : BUSY_STATE;
  i.adler = state.wrap === 2 ? 0 : 1;
  state.last_flush = -2;
  dmt(state);
  return bf;
}, "deflateResetKeep");
var deflateReset = __name((i) => {
  let e = deflateResetKeep(i);
  if (e === bf) {
    lm_init(i.state);
  }
  return e;
}, "deflateReset");
var deflateSetHeader = __name(
  (i, e) => (deflateStateCheck(i) || i.state.wrap !== 2 ? x4 : ((i.state.gzhead = e), bf)),
  "deflateSetHeader",
);
var deflateInit2 = __name((i, e, t, r, a, s) => {
  if (!i) return x4;
  let o = 1;
  if (e === umt) {
    e = 6;
  }
  if (r < 0) {
    o = 0;
    r = -r;
  } else {
    if (r > 15) {
      o = 2;
      r -= 16;
    }
  }
  if (
    a < 1 ||
    a > MAX_MEM_LEVEL ||
    t !== qce ||
    r < 8 ||
    r > 15 ||
    e < 0 ||
    e > 9 ||
    s < 0 ||
    s > mmt ||
    (r === 8 && o !== 1)
  )
    return err(i, x4);
  if (r === 8) {
    r = 9;
  }
  let deflateState = new DeflateState();
  i.state = deflateState;
  deflateState.strm = i;
  deflateState.status = INIT_STATE;
  deflateState.wrap = o;
  deflateState.gzhead = null;
  deflateState.w_bits = r;
  deflateState.w_size = 1 << deflateState.w_bits;
  deflateState.w_mask = deflateState.w_size - 1;
  deflateState.hash_bits = a + 7;
  deflateState.hash_size = 1 << deflateState.hash_bits;
  deflateState.hash_mask = deflateState.hash_size - 1;
  deflateState.hash_shift = ~~((deflateState.hash_bits + DEFLATE_MIN_MATCH - 1) / DEFLATE_MIN_MATCH);
  deflateState.window = new Uint8Array(deflateState.w_size * 2);
  deflateState.head = new Uint16Array(deflateState.hash_size);
  deflateState.prev = new Uint16Array(deflateState.w_size);
  deflateState.lit_bufsize = 1 << (a + 6);
  deflateState.pending_buf_size = deflateState.lit_bufsize * 4;
  deflateState.pending_buf = new Uint8Array(deflateState.pending_buf_size);
  deflateState.sym_buf = deflateState.lit_bufsize;
  deflateState.sym_end = (deflateState.lit_bufsize - 1) * 3;
  deflateState.level = e;
  deflateState.strategy = s;
  deflateState.method = t;
  return deflateReset(i);
}, "deflateInit2");
var deflateInit = __name((i, e) => deflateInit2(i, e, qce, DEFLATE_MAX_WBITS, DEF_MEM_LEVEL, gmt), "deflateInit");
var deflate = __name((i, e) => {
  if (deflateStateCheck(i) || e > Act || e < 0) return i ? err(i, x4) : x4;
  let state = i.state;
  if (!i.output || (i.avail_in !== 0 && !i.input) || (state.status === FINISH_STATE && e !== Gu))
    return err(i, i.avail_out === 0 ? uYe : x4);
  let last_flush = state.last_flush;
  state.last_flush = e;
  if (state.pending !== 0) {
    flushPending(i);
    if (i.avail_out === 0) {
      state.last_flush = -1;
      return bf;
    }
  } else if (i.avail_in === 0 && rank(e) <= rank(last_flush) && e !== Gu) return err(i, uYe);
  if (state.status === FINISH_STATE && i.avail_in !== 0) return err(i, uYe);
  if (state.status === INIT_STATE && state.wrap === 0) {
    state.status = BUSY_STATE;
  }
  if (state.status === INIT_STATE) {
    let a = (qce + ((state.w_bits - 8) << 4)) << 8;
    let s = -1;
    if (state.strategy >= Gce || state.level < 2) {
      s = 0;
    } else {
      if (state.level < 6) {
        s = 1;
      } else {
        if (state.level === 6) {
          s = 2;
        } else {
          s = 3;
        }
      }
    }
    a |= s << 6;
    if (state.strstart !== 0) {
      a |= PRESET_DICT;
    }
    a += 31 - (a % 31);
    putShortMSB(state, a);
    if (state.strstart !== 0) {
      putShortMSB(state, i.adler >>> 16);
      putShortMSB(state, i.adler & 65535);
    }
    i.adler = 1;
    state.status = BUSY_STATE;
    flushPending(i);
    if (state.pending !== 0) {
      state.last_flush = -1;
      return bf;
    }
  }
  if (state.status === GZIP_STATE) {
    i.adler = 0;
    put_byte(state, 31);
    put_byte(state, 139);
    put_byte(state, 8);
    if (state.gzhead) {
      put_byte(
        state,
        (state.gzhead.text ? 1 : 0) +
          (state.gzhead.hcrc ? 2 : 0) +
          (state.gzhead.extra ? 4 : 0) +
          (state.gzhead.name ? 8 : 0) +
          (state.gzhead.comment ? 16 : 0),
      );
      put_byte(state, state.gzhead.time & 255);
      put_byte(state, (state.gzhead.time >> 8) & 255);
      put_byte(state, (state.gzhead.time >> 16) & 255);
      put_byte(state, (state.gzhead.time >> 24) & 255);
      put_byte(state, state.level === 9 ? 2 : state.strategy >= Gce || state.level < 2 ? 4 : 0);
      put_byte(state, state.gzhead.os & 255);
      if (state.gzhead.extra && state.gzhead.extra.length) {
        put_byte(state, state.gzhead.extra.length & 255);
        put_byte(state, (state.gzhead.extra.length >> 8) & 255);
      }
      if (state.gzhead.hcrc) {
        i.adler = crc32_1(i.adler, state.pending_buf, state.pending, 0);
      }
      state.gzindex = 0;
      state.status = EXTRA_STATE;
    } else if (
      (put_byte(state, 0),
      put_byte(state, 0),
      put_byte(state, 0),
      put_byte(state, 0),
      put_byte(state, 0),
      put_byte(state, state.level === 9 ? 2 : state.strategy >= Gce || state.level < 2 ? 4 : 0),
      put_byte(state, OS_CODE),
      (state.status = BUSY_STATE),
      flushPending(i),
      state.pending !== 0)
    ) {
      state.last_flush = -1;
      return bf;
    }
  }
  if (state.status === EXTRA_STATE) {
    if (state.gzhead.extra) {
      let a = state.pending;
      let s = (state.gzhead.extra.length & 65535) - state.gzindex;
      for (; state.pending + s > state.pending_buf_size;) {
        let d = state.pending_buf_size - state.pending;
        state.pending_buf.set(state.gzhead.extra.subarray(state.gzindex, state.gzindex + d), state.pending);
        state.pending = state.pending_buf_size;
        if (state.gzhead.hcrc && state.pending > a) {
          i.adler = crc32_1(i.adler, state.pending_buf, state.pending - a, a);
        }
        state.gzindex += d;
        flushPending(i);
        if (state.pending !== 0) {
          state.last_flush = -1;
          return bf;
        }
        a = 0;
        s -= d;
      }
      let uint8Array = new Uint8Array(state.gzhead.extra);
      state.pending_buf.set(uint8Array.subarray(state.gzindex, state.gzindex + s), state.pending);
      state.pending += s;
      if (state.gzhead.hcrc && state.pending > a) {
        i.adler = crc32_1(i.adler, state.pending_buf, state.pending - a, a);
      }
      state.gzindex = 0;
    }
    state.status = NAME_STATE;
  }
  if (state.status === NAME_STATE) {
    if (state.gzhead.name) {
      let a = state.pending;
      let s;
      do {
        if (state.pending === state.pending_buf_size) {
          if (state.gzhead.hcrc && state.pending > a) {
            i.adler = crc32_1(i.adler, state.pending_buf, state.pending - a, a);
          }
          flushPending(i);
          if (state.pending !== 0) {
            state.last_flush = -1;
            return bf;
          }
          a = 0;
        }
        if (state.gzindex < state.gzhead.name.length) {
          s = state.gzhead.name.charCodeAt(state.gzindex++) & 255;
        } else {
          s = 0;
        }
        put_byte(state, s);
      } while (s !== 0);
      if (state.gzhead.hcrc && state.pending > a) {
        i.adler = crc32_1(i.adler, state.pending_buf, state.pending - a, a);
      }
      state.gzindex = 0;
    }
    state.status = COMMENT_STATE;
  }
  if (state.status === COMMENT_STATE) {
    if (state.gzhead.comment) {
      let a = state.pending;
      let s;
      do {
        if (state.pending === state.pending_buf_size) {
          if (state.gzhead.hcrc && state.pending > a) {
            i.adler = crc32_1(i.adler, state.pending_buf, state.pending - a, a);
          }
          flushPending(i);
          if (state.pending !== 0) {
            state.last_flush = -1;
            return bf;
          }
          a = 0;
        }
        if (state.gzindex < state.gzhead.comment.length) {
          s = state.gzhead.comment.charCodeAt(state.gzindex++) & 255;
        } else {
          s = 0;
        }
        put_byte(state, s);
      } while (s !== 0);
      if (state.gzhead.hcrc && state.pending > a) {
        i.adler = crc32_1(i.adler, state.pending_buf, state.pending - a, a);
      }
    }
    state.status = HCRC_STATE;
  }
  if (state.status === HCRC_STATE) {
    if (state.gzhead.hcrc) {
      if (state.pending + 2 > state.pending_buf_size && (flushPending(i), state.pending !== 0)) {
        state.last_flush = -1;
        return bf;
      }
      put_byte(state, i.adler & 255);
      put_byte(state, (i.adler >> 8) & 255);
      i.adler = 0;
    }
    state.status = BUSY_STATE;
    flushPending(i);
    if (state.pending !== 0) {
      state.last_flush = -1;
      return bf;
    }
  }
  if (i.avail_in !== 0 || state.lookahead !== 0 || (e !== m7 && state.status !== FINISH_STATE)) {
    let a =
      state.level === 0
        ? deflate_stored(state, e)
        : state.strategy === Gce
          ? deflate_huff(state, e)
          : state.strategy === pmt
            ? deflate_rle(state, e)
            : configuration_table[state.level].func(state, e);
    if (a === BS_FINISH_STARTED || a === BS_FINISH_DONE) {
      state.status = FINISH_STATE;
    }
    if (a === BS_NEED_MORE || a === BS_FINISH_STARTED) {
      if (i.avail_out === 0) {
        state.last_flush = -1;
      }
      return bf;
    }
    if (
      a === BS_BLOCK_DONE &&
      (e === lmt
        ? fmt(state)
        : e !== Act &&
          (MYe(state, 0, 0, false),
          e === bmt &&
            (zero(state.head),
            state.lookahead === 0 && ((state.strstart = 0), (state.block_start = 0), (state.insert = 0)))),
      flushPending(i),
      i.avail_out === 0)
    ) {
      state.last_flush = -1;
      return bf;
    }
  }
  return e !== Gu
    ? bf
    : state.wrap <= 0
      ? Tct
      : (state.wrap === 2
          ? (put_byte(state, i.adler & 255),
            put_byte(state, (i.adler >> 8) & 255),
            put_byte(state, (i.adler >> 16) & 255),
            put_byte(state, (i.adler >> 24) & 255),
            put_byte(state, i.total_in & 255),
            put_byte(state, (i.total_in >> 8) & 255),
            put_byte(state, (i.total_in >> 16) & 255),
            put_byte(state, (i.total_in >> 24) & 255))
          : (putShortMSB(state, i.adler >>> 16), putShortMSB(state, i.adler & 65535)),
        flushPending(i),
        state.wrap > 0 && (state.wrap = -state.wrap),
        state.pending !== 0 ? bf : Tct);
}, "deflate$2");
var deflateEnd = __name((i) => {
  if (deflateStateCheck(i)) return x4;
  let status = i.state.status;
  i.state = null;
  return status === BUSY_STATE ? err(i, _mt) : bf;
}, "deflateEnd");
var deflateSetDictionary = __name((i, e) => {
  let t = e.length;
  if (deflateStateCheck(i)) return x4;
  let state = i.state;
  let wrap = state.wrap;
  if (wrap === 2 || (wrap === 1 && state.status !== INIT_STATE) || state.lookahead) return x4;
  if (wrap === 1) {
    i.adler = adler32_1(i.adler, e, t, 0);
  }
  state.wrap = 0;
  if (t >= state.w_size) {
    if (wrap === 0) {
      zero(state.head);
      state.strstart = 0;
      state.block_start = 0;
      state.insert = 0;
    }
    let uint8Array = new Uint8Array(state.w_size);
    uint8Array.set(e.subarray(t - state.w_size, t), 0);
    e = uint8Array;
    t = state.w_size;
  }
  let avail_in = i.avail_in;
  let next_in = i.next_in;
  let input = i.input;
  for (i.avail_in = t, i.next_in = 0, i.input = e, fill_window(state); state.lookahead >= DEFLATE_MIN_MATCH;) {
    let c = state.strstart;
    let f = state.lookahead - (DEFLATE_MIN_MATCH - 1);
    do {
      state.ins_h = HASH(state, state.ins_h, state.window[c + DEFLATE_MIN_MATCH - 1]);
      state.prev[c & state.w_mask] = state.head[state.ins_h];
      state.head[state.ins_h] = c;
      c++;
    } while (--f);
    state.strstart = c;
    state.lookahead = DEFLATE_MIN_MATCH - 1;
    fill_window(state);
  }
  state.strstart += state.lookahead;
  state.block_start = state.strstart;
  state.insert = state.lookahead;
  state.lookahead = 0;
  state.match_length = state.prev_length = DEFLATE_MIN_MATCH - 1;
  state.match_available = 0;
  i.next_in = next_in;
  i.input = input;
  i.avail_in = avail_in;
  state.wrap = wrap;
  return bf;
}, "deflateSetDictionary");
var exportedDeflateInit = deflateInit;
var exportedDeflateInit2 = deflateInit2;
var exportedDeflateReset = deflateReset;
var exportedDeflateResetKeep = deflateResetKeep;
var exportedDeflateSetHeader = deflateSetHeader;
var exportedDeflate = deflate;
var exportedDeflateEnd = deflateEnd;
var exportedDeflateSetDictionary = deflateSetDictionary;
var deflateInfo = "pako deflate (from Nodeca project)";
var ___J = {
  deflateInit: exportedDeflateInit,
  deflateInit2: exportedDeflateInit2,
  deflateReset: exportedDeflateReset,
  deflateResetKeep: exportedDeflateResetKeep,
  deflateSetHeader: exportedDeflateSetHeader,
  deflate: exportedDeflate,
  deflateEnd: exportedDeflateEnd,
  deflateSetDictionary: exportedDeflateSetDictionary,
  deflateInfo: deflateInfo,
};
var hasOwn = __name((i, e) => Object.prototype.hasOwnProperty.call(i, e), "_has");
var assignObjects = __name(function (i) {
  let e = Array.prototype.slice.call(arguments, 1);
  for (; e.length;) {
    let t = e.shift();
    if (t) {
      if (typeof t != "object") throw new TypeError(t + "must be non-object");
      for (let r in t)
        if (hasOwn(t, r)) {
          i[r] = t[r];
        }
    }
  }
  return i;
}, "assign");
var flattenChunks = __name((i) => {
  let e = 0;
  for (let r = 0, length = i.length; r < length; r++) e += i[r].length;
  let uint8Array = new Uint8Array(e);
  for (let r = 0, a = 0, length = i.length; r < length; r++) {
    let o = i[r];
    uint8Array.set(o, a);
    a += o.length;
  }
  return uint8Array;
}, "flattenChunks");
var pakoCommon = { assign: assignObjects, flattenChunks: flattenChunks };
var strApplyUint8ArrayOk = true;
try {
  String.fromCharCode.apply(null, new Uint8Array(1));
} catch {
  strApplyUint8ArrayOk = false;
}
var utf8Len = new Uint8Array(256);
for (let i = 0; i < 256; i++) utf8Len[i] = i >= 252 ? 6 : i >= 248 ? 5 : i >= 240 ? 4 : i >= 224 ? 3 : i >= 192 ? 2 : 1;
utf8Len[254] = utf8Len[254] = 1;
var string2buf = __name((i) => {
  if (typeof TextEncoder == "function" && TextEncoder.prototype.encode) return new TextEncoder().encode(i);
  let e;
  let t;
  let r;
  let a;
  let s;
  let length = i.length;
  let d = 0;
  for (a = 0; a < length; a++) {
    t = i.charCodeAt(a);
    if ((t & 64512) === 55296 && a + 1 < length) {
      r = i.charCodeAt(a + 1);
      if ((r & 64512) === 56320) {
        t = 65536 + ((t - 55296) << 10) + (r - 56320);
        a++;
      }
    }
    d += t < 128 ? 1 : t < 2048 ? 2 : t < 65536 ? 3 : 4;
  }
  for (e = new Uint8Array(d), s = 0, a = 0; s < d; a++) {
    t = i.charCodeAt(a);
    if ((t & 64512) === 55296 && a + 1 < length) {
      r = i.charCodeAt(a + 1);
      if ((r & 64512) === 56320) {
        t = 65536 + ((t - 55296) << 10) + (r - 56320);
        a++;
      }
    }
    if (t < 128) {
      e[s++] = t;
    } else {
      if (t < 2048) {
        e[s++] = 192 | (t >>> 6);
        e[s++] = 128 | (t & 63);
      } else {
        if (t < 65536) {
          e[s++] = 224 | (t >>> 12);
          e[s++] = 128 | ((t >>> 6) & 63);
          e[s++] = 128 | (t & 63);
        } else {
          e[s++] = 240 | (t >>> 18);
          e[s++] = 128 | ((t >>> 12) & 63);
          e[s++] = 128 | ((t >>> 6) & 63);
          e[s++] = 128 | (t & 63);
        }
      }
    }
  }
  return e;
}, "string2buf");
var buf2binstring = __name((i, e) => {
  if (e < 65534 && i.subarray && strApplyUint8ArrayOk)
    return String.fromCharCode.apply(null, i.length === e ? i : i.subarray(0, e));
  let t = "";
  for (let r = 0; r < e; r++) t += String.fromCharCode(i[r]);
  return t;
}, "buf2binstring");
var buf2string = __name((i, e) => {
  let t = e || i.length;
  if (typeof TextDecoder == "function" && TextDecoder.prototype.decode)
    return new TextDecoder().decode(i.subarray(0, e));
  let r;
  let a;
  let s = new Array(t * 2);
  for (a = 0, r = 0; r < t;) {
    let o = i[r++];
    if (o < 128) {
      s[a++] = o;
      continue;
    }
    let d = utf8Len[o];
    if (d > 4) {
      s[a++] = 65533;
      r += d - 1;
      continue;
    }
    for (o &= d === 2 ? 31 : d === 3 ? 15 : 7; d > 1 && r < t;) {
      o = (o << 6) | (i[r++] & 63);
      d--;
    }
    if (d > 1) {
      s[a++] = 65533;
      continue;
    }
    if (o < 65536) {
      s[a++] = o;
    } else {
      o -= 65536;
      s[a++] = 55296 | ((o >> 10) & 1023);
      s[a++] = 56320 | (o & 1023);
    }
  }
  return buf2binstring(s, a);
}, "buf2string");
var utf8border = __name((i, e) => {
  e = e || i.length;
  if (e > i.length) {
    e = i.length;
  }
  let t = e - 1;
  for (; t >= 0 && (i[t] & 192) === 128;) t--;
  return t < 0 || t === 0 ? e : t + utf8Len[i[t]] > e ? t : e;
}, "utf8border");
var pakoStrings = { string2buf: string2buf, buf2string: buf2string, utf8border: utf8border };
function ZStream() {
  this.input = null;
  this.next_in = 0;
  this.avail_in = 0;
  this.total_in = 0;
  this.output = null;
  this.next_out = 0;
  this.avail_out = 0;
  this.total_out = 0;
  this.msg = "";
  this.state = null;
  this.data_type = 2;
  this.adler = 0;
}
__name(ZStream, "ZStream");
