var deflateStateCheck = __name((i) => {
  if (!i) return 1;
  let e = i.state;
  return !e ||
    e.strm !== i ||
    (e.status !== INIT_STATE &&
      e.status !== GZIP_STATE &&
      e.status !== EXTRA_STATE &&
      e.status !== NAME_STATE &&
      e.status !== COMMENT_STATE &&
      e.status !== HCRC_STATE &&
      e.status !== BUSY_STATE &&
      e.status !== FINISH_STATE)
    ? 1
    : 0;
}, "deflateStateCheck");
var deflateResetKeep = __name((i) => {
  if (deflateStateCheck(i)) return err(i, q1);
  i.total_in = i.total_out = 0;
  i.data_type = w8t;
  let e = i.state;
  e.pending = 0;
  e.pending_out = 0;
  if (e.wrap < 0) {
    e.wrap = -e.wrap;
  }
  e.status = e.wrap === 2 ? GZIP_STATE : e.wrap ? INIT_STATE : BUSY_STATE;
  i.adler = e.wrap === 2 ? 0 : 1;
  e.last_flush = -2;
  c8t(e);
  return tf;
}, "deflateResetKeep");
var deflateReset = __name((i) => {
  let e = deflateResetKeep(i);
  if (e === tf) {
    lm_init(i.state);
  }
  return e;
}, "deflateReset");
var deflateSetHeader = __name(
  (i, e) => (deflateStateCheck(i) || i.state.wrap !== 2 ? q1 : ((i.state.gzhead = e), tf)),
  "deflateSetHeader",
);
var deflateInit2 = __name((i, e, t, r, a, s) => {
  if (!i) return q1;
  let o = 1;
  if (e === h8t) {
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
    t !== xde ||
    r < 8 ||
    r > 15 ||
    e < 0 ||
    e > 9 ||
    s < 0 ||
    s > g8t ||
    (r === 8 && o !== 1)
  )
    return err(i, q1);
  if (r === 8) {
    r = 9;
  }
  let d = new DeflateState();
  i.state = d;
  d.strm = i;
  d.status = INIT_STATE;
  d.wrap = o;
  d.gzhead = null;
  d.w_bits = r;
  d.w_size = 1 << d.w_bits;
  d.w_mask = d.w_size - 1;
  d.hash_bits = a + 7;
  d.hash_size = 1 << d.hash_bits;
  d.hash_mask = d.hash_size - 1;
  d.hash_shift = ~~((d.hash_bits + DEFLATE_MIN_MATCH - 1) / DEFLATE_MIN_MATCH);
  d.window = new Uint8Array(d.w_size * 2);
  d.head = new Uint16Array(d.hash_size);
  d.prev = new Uint16Array(d.w_size);
  d.lit_bufsize = 1 << (a + 6);
  d.pending_buf_size = d.lit_bufsize * 4;
  d.pending_buf = new Uint8Array(d.pending_buf_size);
  d.sym_buf = d.lit_bufsize;
  d.sym_end = (d.lit_bufsize - 1) * 3;
  d.level = e;
  d.strategy = s;
  d.method = t;
  return deflateReset(i);
}, "deflateInit2");
var deflateInit = __name((i, e) => deflateInit2(i, e, xde, DEFLATE_MAX_WBITS, DEF_MEM_LEVEL, v8t), "deflateInit");
var deflate = __name((i, e) => {
  if (deflateStateCheck(i) || e > Fst || e < 0) return i ? err(i, q1) : q1;
  let t = i.state;
  if (!i.output || (i.avail_in !== 0 && !i.input) || (t.status === FINISH_STATE && e !== Iu))
    return err(i, i.avail_out === 0 ? Eze : q1);
  let r = t.last_flush;
  t.last_flush = e;
  if (t.pending !== 0) {
    flushPending(i);
    if (i.avail_out === 0) {
      t.last_flush = -1;
      return tf;
    }
  } else if (i.avail_in === 0 && rank(e) <= rank(r) && e !== Iu) return err(i, Eze);
  if (t.status === FINISH_STATE && i.avail_in !== 0) return err(i, Eze);
  if (t.status === INIT_STATE && t.wrap === 0) {
    t.status = BUSY_STATE;
  }
  if (t.status === INIT_STATE) {
    let a = (xde + ((t.w_bits - 8) << 4)) << 8;
    let s = -1;
    if (t.strategy >= ude || t.level < 2) {
      s = 0;
    } else {
      if (t.level < 6) {
        s = 1;
      } else {
        if (t.level === 6) {
          s = 2;
        } else {
          s = 3;
        }
      }
    }
    a |= s << 6;
    if (t.strstart !== 0) {
      a |= PRESET_DICT;
    }
    a += 31 - (a % 31);
    putShortMSB(t, a);
    if (t.strstart !== 0) {
      putShortMSB(t, i.adler >>> 16);
      putShortMSB(t, i.adler & 65535);
    }
    i.adler = 1;
    t.status = BUSY_STATE;
    flushPending(i);
    if (t.pending !== 0) {
      t.last_flush = -1;
      return tf;
    }
  }
  if (t.status === GZIP_STATE) {
    i.adler = 0;
    put_byte(t, 31);
    put_byte(t, 139);
    put_byte(t, 8);
    if (t.gzhead) {
      put_byte(
        t,
        (t.gzhead.text ? 1 : 0) +
          (t.gzhead.hcrc ? 2 : 0) +
          (t.gzhead.extra ? 4 : 0) +
          (t.gzhead.name ? 8 : 0) +
          (t.gzhead.comment ? 16 : 0),
      );
      put_byte(t, t.gzhead.time & 255);
      put_byte(t, (t.gzhead.time >> 8) & 255);
      put_byte(t, (t.gzhead.time >> 16) & 255);
      put_byte(t, (t.gzhead.time >> 24) & 255);
      put_byte(t, t.level === 9 ? 2 : t.strategy >= ude || t.level < 2 ? 4 : 0);
      put_byte(t, t.gzhead.os & 255);
      if (t.gzhead.extra && t.gzhead.extra.length) {
        put_byte(t, t.gzhead.extra.length & 255);
        put_byte(t, (t.gzhead.extra.length >> 8) & 255);
      }
      if (t.gzhead.hcrc) {
        i.adler = crc32_1(i.adler, t.pending_buf, t.pending, 0);
      }
      t.gzindex = 0;
      t.status = EXTRA_STATE;
    } else if (
      (put_byte(t, 0),
      put_byte(t, 0),
      put_byte(t, 0),
      put_byte(t, 0),
      put_byte(t, 0),
      put_byte(t, t.level === 9 ? 2 : t.strategy >= ude || t.level < 2 ? 4 : 0),
      put_byte(t, OS_CODE),
      (t.status = BUSY_STATE),
      flushPending(i),
      t.pending !== 0)
    ) {
      t.last_flush = -1;
      return tf;
    }
  }
  if (t.status === EXTRA_STATE) {
    if (t.gzhead.extra) {
      let a = t.pending;
      let s = (t.gzhead.extra.length & 65535) - t.gzindex;
      for (; t.pending + s > t.pending_buf_size;) {
        let d = t.pending_buf_size - t.pending;
        t.pending_buf.set(t.gzhead.extra.subarray(t.gzindex, t.gzindex + d), t.pending);
        t.pending = t.pending_buf_size;
        if (t.gzhead.hcrc && t.pending > a) {
          i.adler = crc32_1(i.adler, t.pending_buf, t.pending - a, a);
        }
        t.gzindex += d;
        flushPending(i);
        if (t.pending !== 0) {
          t.last_flush = -1;
          return tf;
        }
        a = 0;
        s -= d;
      }
      let o = new Uint8Array(t.gzhead.extra);
      t.pending_buf.set(o.subarray(t.gzindex, t.gzindex + s), t.pending);
      t.pending += s;
      if (t.gzhead.hcrc && t.pending > a) {
        i.adler = crc32_1(i.adler, t.pending_buf, t.pending - a, a);
      }
      t.gzindex = 0;
    }
    t.status = NAME_STATE;
  }
  if (t.status === NAME_STATE) {
    if (t.gzhead.name) {
      let a = t.pending;
      let s;
      do {
        if (t.pending === t.pending_buf_size) {
          if (t.gzhead.hcrc && t.pending > a) {
            i.adler = crc32_1(i.adler, t.pending_buf, t.pending - a, a);
          }
          flushPending(i);
          if (t.pending !== 0) {
            t.last_flush = -1;
            return tf;
          }
          a = 0;
        }
        if (t.gzindex < t.gzhead.name.length) {
          s = t.gzhead.name.charCodeAt(t.gzindex++) & 255;
        } else {
          s = 0;
        }
        put_byte(t, s);
      } while (s !== 0);
      if (t.gzhead.hcrc && t.pending > a) {
        i.adler = crc32_1(i.adler, t.pending_buf, t.pending - a, a);
      }
      t.gzindex = 0;
    }
    t.status = COMMENT_STATE;
  }
  if (t.status === COMMENT_STATE) {
    if (t.gzhead.comment) {
      let a = t.pending;
      let s;
      do {
        if (t.pending === t.pending_buf_size) {
          if (t.gzhead.hcrc && t.pending > a) {
            i.adler = crc32_1(i.adler, t.pending_buf, t.pending - a, a);
          }
          flushPending(i);
          if (t.pending !== 0) {
            t.last_flush = -1;
            return tf;
          }
          a = 0;
        }
        if (t.gzindex < t.gzhead.comment.length) {
          s = t.gzhead.comment.charCodeAt(t.gzindex++) & 255;
        } else {
          s = 0;
        }
        put_byte(t, s);
      } while (s !== 0);
      if (t.gzhead.hcrc && t.pending > a) {
        i.adler = crc32_1(i.adler, t.pending_buf, t.pending - a, a);
      }
    }
    t.status = HCRC_STATE;
  }
  if (t.status === HCRC_STATE) {
    if (t.gzhead.hcrc) {
      if (t.pending + 2 > t.pending_buf_size && (flushPending(i), t.pending !== 0)) {
        t.last_flush = -1;
        return tf;
      }
      put_byte(t, i.adler & 255);
      put_byte(t, (i.adler >> 8) & 255);
      i.adler = 0;
    }
    t.status = BUSY_STATE;
    flushPending(i);
    if (t.pending !== 0) {
      t.last_flush = -1;
      return tf;
    }
  }
  if (i.avail_in !== 0 || t.lookahead !== 0 || (e !== O7 && t.status !== FINISH_STATE)) {
    let a =
      t.level === 0
        ? deflate_stored(t, e)
        : t.strategy === ude
          ? deflate_huff(t, e)
          : t.strategy === m8t
            ? deflate_rle(t, e)
            : configuration_table[t.level].func(t, e);
    if (a === BS_FINISH_STARTED || a === BS_FINISH_DONE) {
      t.status = FINISH_STATE;
    }
    if (a === BS_NEED_MORE || a === BS_FINISH_STARTED) {
      if (i.avail_out === 0) {
        t.last_flush = -1;
      }
      return tf;
    }
    if (
      a === BS_BLOCK_DONE &&
      (e === b8t
        ? l8t(t)
        : e !== Fst &&
          (Nze(t, 0, 0, false),
          e === _8t && (zero(t.head), t.lookahead === 0 && ((t.strstart = 0), (t.block_start = 0), (t.insert = 0)))),
      flushPending(i),
      i.avail_out === 0)
    ) {
      t.last_flush = -1;
      return tf;
    }
  }
  return e !== Iu
    ? tf
    : t.wrap <= 0
      ? Hst
      : (t.wrap === 2
          ? (put_byte(t, i.adler & 255),
            put_byte(t, (i.adler >> 8) & 255),
            put_byte(t, (i.adler >> 16) & 255),
            put_byte(t, (i.adler >> 24) & 255),
            put_byte(t, i.total_in & 255),
            put_byte(t, (i.total_in >> 8) & 255),
            put_byte(t, (i.total_in >> 16) & 255),
            put_byte(t, (i.total_in >> 24) & 255))
          : (putShortMSB(t, i.adler >>> 16), putShortMSB(t, i.adler & 65535)),
        flushPending(i),
        t.wrap > 0 && (t.wrap = -t.wrap),
        t.pending !== 0 ? tf : Hst);
}, "deflate$2");
var deflateEnd = __name((i) => {
  if (deflateStateCheck(i)) return q1;
  let e = i.state.status;
  i.state = null;
  return e === BUSY_STATE ? err(i, u8t) : tf;
}, "deflateEnd");
var deflateSetDictionary = __name((i, e) => {
  let t = e.length;
  if (deflateStateCheck(i)) return q1;
  let r = i.state;
  let a = r.wrap;
  if (a === 2 || (a === 1 && r.status !== INIT_STATE) || r.lookahead) return q1;
  if (a === 1) {
    i.adler = adler32_1(i.adler, e, t, 0);
  }
  r.wrap = 0;
  if (t >= r.w_size) {
    if (a === 0) {
      zero(r.head);
      r.strstart = 0;
      r.block_start = 0;
      r.insert = 0;
    }
    let c = new Uint8Array(r.w_size);
    c.set(e.subarray(t - r.w_size, t), 0);
    e = c;
    t = r.w_size;
  }
  let s = i.avail_in;
  let o = i.next_in;
  let d = i.input;
  for (i.avail_in = t, i.next_in = 0, i.input = e, fill_window(r); r.lookahead >= DEFLATE_MIN_MATCH;) {
    let c = r.strstart;
    let f = r.lookahead - (DEFLATE_MIN_MATCH - 1);
    do {
      r.ins_h = HASH(r, r.ins_h, r.window[c + DEFLATE_MIN_MATCH - 1]);
      r.prev[c & r.w_mask] = r.head[r.ins_h];
      r.head[r.ins_h] = c;
      c++;
    } while (--f);
    r.strstart = c;
    r.lookahead = DEFLATE_MIN_MATCH - 1;
    fill_window(r);
  }
  r.strstart += r.lookahead;
  r.block_start = r.strstart;
  r.insert = r.lookahead;
  r.lookahead = 0;
  r.match_length = r.prev_length = DEFLATE_MIN_MATCH - 1;
  r.match_available = 0;
  i.next_in = o;
  i.input = d;
  i.avail_in = s;
  r.wrap = a;
  return tf;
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
  for (let r = 0, a = i.length; r < a; r++) e += i[r].length;
  let t = new Uint8Array(e);
  for (let r = 0, a = 0, s = i.length; r < s; r++) {
    let o = i[r];
    t.set(o, a);
    a += o.length;
  }
  return t;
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
  let o = i.length;
  let d = 0;
  for (a = 0; a < o; a++) {
    t = i.charCodeAt(a);
    if ((t & 64512) === 55296 && a + 1 < o) {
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
    if ((t & 64512) === 55296 && a + 1 < o) {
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
