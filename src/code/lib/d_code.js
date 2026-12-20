var d_code = __name((i) => (i < 256 ? distCode[i] : distCode[256 + (i >>> 7)]), "d_code");
var put_short = __name((i, e) => {
  i.pending_buf[i.pending++] = e & 255;
  i.pending_buf[i.pending++] = (e >>> 8) & 255;
}, "put_short");
var send_bits = __name((i, e, t) => {
  if (i.bi_valid > BUF_SIZE - t) {
    i.bi_buf |= (e << i.bi_valid) & 65535;
    put_short(i, i.bi_buf);
    i.bi_buf = e >> (BUF_SIZE - i.bi_valid);
    i.bi_valid += t - BUF_SIZE;
  } else {
    i.bi_buf |= (e << i.bi_valid) & 65535;
    i.bi_valid += t;
  }
}, "send_bits");
var send_code = __name((i, e, t) => {
  send_bits(i, t[e * 2], t[e * 2 + 1]);
}, "send_code");
var bi_reverse = __name((i, e) => {
  let t = 0;
  do {
    t |= i & 1;
    i >>>= 1;
    t <<= 1;
  } while (--e > 0);
  return t >>> 1;
}, "bi_reverse");
var bi_flush = __name((i) => {
  if (i.bi_valid === 16) {
    put_short(i, i.bi_buf);
    i.bi_buf = 0;
    i.bi_valid = 0;
  } else {
    if (i.bi_valid >= 8) {
      i.pending_buf[i.pending++] = i.bi_buf & 255;
      i.bi_buf >>= 8;
      i.bi_valid -= 8;
    }
  }
}, "bi_flush");
var gen_bitlen = __name((i, e) => {
  let dyn_tree = e.dyn_tree;
  let max_code = e.max_code;
  let static_tree = e.stat_desc.static_tree;
  let has_stree = e.stat_desc.has_stree;
  let extra_bits = e.stat_desc.extra_bits;
  let extra_base = e.stat_desc.extra_base;
  let max_length = e.stat_desc.max_length;
  let f;
  let l;
  let b;
  let _;
  let u;
  let p;
  let m = 0;
  for (_ = 0; _ <= TREES_MAX_BITS; _++) i.bl_count[_] = 0;
  for (dyn_tree[i.heap[i.heap_max] * 2 + 1] = 0, f = i.heap_max + 1; f < TREES_HEAP_SIZE; f++) {
    l = i.heap[f];
    _ = dyn_tree[dyn_tree[l * 2 + 1] * 2 + 1] + 1;
    if (_ > max_length) {
      _ = max_length;
      m++;
    }
    dyn_tree[l * 2 + 1] = _;
    !(l > max_code) &&
      (i.bl_count[_]++,
      (u = 0),
      l >= extra_base && (u = extra_bits[l - extra_base]),
      (p = dyn_tree[l * 2]),
      (i.opt_len += p * (_ + u)),
      has_stree && (i.static_len += p * (static_tree[l * 2 + 1] + u)));
  }
  if (m !== 0) {
    do {
      for (_ = max_length - 1; i.bl_count[_] === 0;) _--;
      i.bl_count[_]--;
      i.bl_count[_ + 1] += 2;
      i.bl_count[max_length]--;
      m -= 2;
    } while (m > 0);
    for (_ = max_length; _ !== 0; _--)
      for (l = i.bl_count[_]; l !== 0;) {
        b = i.heap[--f];
        !(b > max_code) &&
          (dyn_tree[b * 2 + 1] !== _ &&
            ((i.opt_len += (_ - dyn_tree[b * 2 + 1]) * dyn_tree[b * 2]), (dyn_tree[b * 2 + 1] = _)),
          l--);
      }
  }
}, "gen_bitlen");
var gen_codes = __name((i, e, t) => {
  let r = new Array(TREES_MAX_BITS + 1);
  let a = 0;
  let s;
  let o;
  for (s = 1; s <= TREES_MAX_BITS; s++) {
    a = (a + t[s - 1]) << 1;
    r[s] = a;
  }
  for (o = 0; o <= e; o++) {
    let d = i[o * 2 + 1];
    if (d !== 0) {
      i[o * 2] = bi_reverse(r[d]++, d);
    }
  }
}, "gen_codes");
var tr_static_init = __name(() => {
  let i;
  let e;
  let t;
  let r;
  let a;
  let s = new Array(TREES_MAX_BITS + 1);
  for (t = 0, r = 0; r < TREES_LENGTH_CODES - 1; r++)
    for (baseLength[r] = t, i = 0; i < 1 << extraLbits[r]; i++) lengthCode[t++] = r;
  for (lengthCode[t - 1] = r, a = 0, r = 0; r < 16; r++)
    for (baseDist[r] = a, i = 0; i < 1 << extraDbits[r]; i++) distCode[a++] = r;
  for (a >>= 7; r < TREES_D_CODES; r++)
    for (baseDist[r] = a << 7, i = 0; i < 1 << (extraDbits[r] - 7); i++) distCode[256 + a++] = r;
  for (e = 0; e <= TREES_MAX_BITS; e++) s[e] = 0;
  for (i = 0; i <= 143;) {
    staticLtree[i * 2 + 1] = 8;
    i++;
    s[8]++;
  }
  for (; i <= 255;) {
    staticLtree[i * 2 + 1] = 9;
    i++;
    s[9]++;
  }
  for (; i <= 279;) {
    staticLtree[i * 2 + 1] = 7;
    i++;
    s[7]++;
  }
  for (; i <= 287;) {
    staticLtree[i * 2 + 1] = 8;
    i++;
    s[8]++;
  }
  for (gen_codes(staticLtree, TREES_L_CODES + 1, s), i = 0; i < TREES_D_CODES; i++) {
    staticDtree[i * 2 + 1] = 5;
    staticDtree[i * 2] = bi_reverse(i, 5);
  }
  staticLDesc = new StaticTreeDesc(staticLtree, extraLbits, TREES_LITERALS + 1, TREES_L_CODES, TREES_MAX_BITS);
  staticDDesc = new StaticTreeDesc(staticDtree, extraDbits, 0, TREES_D_CODES, TREES_MAX_BITS);
  staticBlDesc = new StaticTreeDesc(new Array(0), extraBlbits, 0, TREES_BL_CODES, MAX_BL_BITS);
}, "tr_static_init");
var init_block = __name((i) => {
  let e;
  for (e = 0; e < TREES_L_CODES; e++) i.dyn_ltree[e * 2] = 0;
  for (e = 0; e < TREES_D_CODES; e++) i.dyn_dtree[e * 2] = 0;
  for (e = 0; e < TREES_BL_CODES; e++) i.bl_tree[e * 2] = 0;
  i.dyn_ltree[END_BLOCK * 2] = 1;
  i.opt_len = i.static_len = 0;
  i.sym_next = i.matches = 0;
}, "init_block");
var bi_windup = __name((i) => {
  if (i.bi_valid > 8) {
    put_short(i, i.bi_buf);
  } else {
    if (i.bi_valid > 0) {
      i.pending_buf[i.pending++] = i.bi_buf;
    }
  }
  i.bi_buf = 0;
  i.bi_valid = 0;
}, "bi_windup");
var smaller = __name((i, e, t, r) => {
  let a = e * 2;
  let s = t * 2;
  return i[a] < i[s] || (i[a] === i[s] && r[e] <= r[t]);
}, "smaller");
var pqdownheap = __name((i, e, t) => {
  let r = i.heap[t];
  let a = t << 1;
  for (
    ;
    a <= i.heap_len &&
    (a < i.heap_len && smaller(e, i.heap[a + 1], i.heap[a], i.depth) && a++, !smaller(e, r, i.heap[a], i.depth));
  ) {
    i.heap[t] = i.heap[a];
    t = a;
    a <<= 1;
  }
  i.heap[t] = r;
}, "pqdownheap");
var compress_block = __name((i, e, t) => {
  let r;
  let a;
  let s = 0;
  let o;
  let d;
  if (i.sym_next !== 0)
    do {
      r = i.pending_buf[i.sym_buf + s++] & 255;
      r += (i.pending_buf[i.sym_buf + s++] & 255) << 8;
      a = i.pending_buf[i.sym_buf + s++];
      if (r === 0) {
        send_code(i, a, e);
      } else {
        o = lengthCode[a];
        send_code(i, o + TREES_LITERALS + 1, e);
        d = extraLbits[o];
        if (d !== 0) {
          a -= baseLength[o];
          send_bits(i, a, d);
        }
        r--;
        o = d_code(r);
        send_code(i, o, t);
        d = extraDbits[o];
        if (d !== 0) {
          r -= baseDist[o];
          send_bits(i, r, d);
        }
      }
    } while (s < i.sym_next);
  send_code(i, END_BLOCK, e);
}, "compress_block");
var build_tree = __name((i, e) => {
  let dyn_tree = e.dyn_tree;
  let static_tree = e.stat_desc.static_tree;
  let has_stree = e.stat_desc.has_stree;
  let elems = e.stat_desc.elems;
  let o;
  let d;
  let c = -1;
  let f;
  for (i.heap_len = 0, i.heap_max = TREES_HEAP_SIZE, o = 0; o < elems; o++)
    if (dyn_tree[o * 2] !== 0) {
      i.heap[++i.heap_len] = c = o;
      i.depth[o] = 0;
    } else {
      dyn_tree[o * 2 + 1] = 0;
    }
  for (; i.heap_len < 2;) {
    f = i.heap[++i.heap_len] = c < 2 ? ++c : 0;
    dyn_tree[f * 2] = 1;
    i.depth[f] = 0;
    i.opt_len--;
    if (has_stree) {
      i.static_len -= static_tree[f * 2 + 1];
    }
  }
  for (e.max_code = c, o = i.heap_len >> 1; o >= 1; o--) pqdownheap(i, dyn_tree, o);
  f = elems;
  do {
    o = i.heap[1];
    i.heap[1] = i.heap[i.heap_len--];
    pqdownheap(i, dyn_tree, 1);
    d = i.heap[1];
    i.heap[--i.heap_max] = o;
    i.heap[--i.heap_max] = d;
    dyn_tree[f * 2] = dyn_tree[o * 2] + dyn_tree[d * 2];
    i.depth[f] = (i.depth[o] >= i.depth[d] ? i.depth[o] : i.depth[d]) + 1;
    dyn_tree[o * 2 + 1] = dyn_tree[d * 2 + 1] = f;
    i.heap[1] = f++;
    pqdownheap(i, dyn_tree, 1);
  } while (i.heap_len >= 2);
  i.heap[--i.heap_max] = i.heap[1];
  gen_bitlen(i, e);
  gen_codes(dyn_tree, c, i.bl_count);
}, "build_tree");
var scan_tree = __name((i, e, t) => {
  let r;
  let a = -1;
  let s;
  let o = e[1];
  let d = 0;
  let c = 7;
  let f = 4;
  for (o === 0 && ((c = 138), (f = 3)), e[(t + 1) * 2 + 1] = 65535, r = 0; r <= t; r++) {
    s = o;
    o = e[(r + 1) * 2 + 1];
    !(++d < c && s === o) &&
      (d < f
        ? (i.bl_tree[s * 2] += d)
        : s !== 0
          ? (s !== a && i.bl_tree[s * 2]++, i.bl_tree[REP_3_6 * 2]++)
          : d <= 10
            ? i.bl_tree[REPZ_3_10 * 2]++
            : i.bl_tree[REPZ_11_138 * 2]++,
      (d = 0),
      (a = s),
      o === 0 ? ((c = 138), (f = 3)) : s === o ? ((c = 6), (f = 3)) : ((c = 7), (f = 4)));
  }
}, "scan_tree");
var send_tree = __name((i, e, t) => {
  let r;
  let a = -1;
  let s;
  let o = e[1];
  let d = 0;
  let c = 7;
  let f = 4;
  for (o === 0 && ((c = 138), (f = 3)), r = 0; r <= t; r++)
    if (((s = o), (o = e[(r + 1) * 2 + 1]), !(++d < c && s === o))) {
      if (d < f)
        do send_code(i, s, i.bl_tree);
        while (--d !== 0);
      else if (s !== 0) {
        if (s !== a) {
          send_code(i, s, i.bl_tree);
          d--;
        }
        send_code(i, REP_3_6, i.bl_tree);
        send_bits(i, d - 3, 2);
      } else {
        if (d <= 10) {
          send_code(i, REPZ_3_10, i.bl_tree);
          send_bits(i, d - 3, 3);
        } else {
          send_code(i, REPZ_11_138, i.bl_tree);
          send_bits(i, d - 11, 7);
        }
      }
      d = 0;
      a = s;
      if (o === 0) {
        c = 138;
        f = 3;
      } else {
        if (s === o) {
          c = 6;
          f = 3;
        } else {
          c = 7;
          f = 4;
        }
      }
    }
}, "send_tree");
var build_bl_tree = __name((i) => {
  let e;
  for (
    scan_tree(i, i.dyn_ltree, i.l_desc.max_code),
      scan_tree(i, i.dyn_dtree, i.d_desc.max_code),
      build_tree(i, i.bl_desc),
      e = TREES_BL_CODES - 1;
    e >= 3 && i.bl_tree[blOrder[e] * 2 + 1] === 0;
    e--
  );
  i.opt_len += 3 * (e + 1) + 5 + 5 + 4;
  return e;
}, "build_bl_tree");
var send_all_trees = __name((i, e, t, r) => {
  let a;
  for (send_bits(i, e - 257, 5), send_bits(i, t - 1, 5), send_bits(i, r - 4, 4), a = 0; a < r; a++)
    send_bits(i, i.bl_tree[blOrder[a] * 2 + 1], 3);
  send_tree(i, i.dyn_ltree, e - 1);
  send_tree(i, i.dyn_dtree, t - 1);
}, "send_all_trees");
var detect_data_type = __name((i) => {
  let e = 4093624447;
  let t;
  for (t = 0; t <= 31; t++, e >>>= 1) if (e & 1 && i.dyn_ltree[t * 2] !== 0) return 0;
  if (i.dyn_ltree[18] !== 0 || i.dyn_ltree[20] !== 0 || i.dyn_ltree[26] !== 0) return 1;
  for (t = 32; t < TREES_LITERALS; t++) if (i.dyn_ltree[t * 2] !== 0) return 1;
  return 0;
}, "detect_data_type");
var static_init_done = false;
var tr_init = __name((i) => {
  if (!static_init_done) {
    tr_static_init();
    static_init_done = true;
  }
  i.l_desc = new TreeDesc(i.dyn_ltree, staticLDesc);
  i.d_desc = new TreeDesc(i.dyn_dtree, staticDDesc);
  i.bl_desc = new TreeDesc(i.bl_tree, staticBlDesc);
  i.bi_buf = 0;
  i.bi_valid = 0;
  init_block(i);
}, "_tr_init$1");
var tr_stored_block = __name((i, e, t, r) => {
  send_bits(i, (STORED_BLOCK << 1) + (r ? 1 : 0), 3);
  bi_windup(i);
  put_short(i, t);
  put_short(i, ~t);
  if (t) {
    i.pending_buf.set(i.window.subarray(e, e + t), i.pending);
  }
  i.pending += t;
}, "_tr_stored_block$1");
var tr_align = __name((i) => {
  send_bits(i, STATIC_TREES << 1, 3);
  send_code(i, END_BLOCK, staticLtree);
  bi_flush(i);
}, "_tr_align$1");
var tr_flush_block = __name((i, e, t, r) => {
  let a;
  let s;
  let o = 0;
  if (i.level > 0) {
    if (i.strm.data_type === 2) {
      i.strm.data_type = detect_data_type(i);
    }
    build_tree(i, i.l_desc);
    build_tree(i, i.d_desc);
    o = build_bl_tree(i);
    a = (i.opt_len + 3 + 7) >>> 3;
    s = (i.static_len + 3 + 7) >>> 3;
    if (s <= a) {
      a = s;
    }
  } else {
    a = s = t + 5;
  }
  if (t + 4 <= a && e !== -1) {
    tr_stored_block(i, e, t, r);
  } else {
    if (i.strategy === 4 || s === a) {
      send_bits(i, (STATIC_TREES << 1) + (r ? 1 : 0), 3);
      compress_block(i, staticLtree, staticDtree);
    } else {
      send_bits(i, (DYN_TREES << 1) + (r ? 1 : 0), 3);
      send_all_trees(i, i.l_desc.max_code + 1, i.d_desc.max_code + 1, o + 1);
      compress_block(i, i.dyn_ltree, i.dyn_dtree);
    }
  }
  init_block(i);
  if (r) {
    bi_windup(i);
  }
}, "_tr_flush_block$1");
var tr_tally = __name((i, e, t) => {
  i.pending_buf[i.sym_buf + i.sym_next++] = e;
  i.pending_buf[i.sym_buf + i.sym_next++] = e >> 8;
  i.pending_buf[i.sym_buf + i.sym_next++] = t;
  if (e === 0) {
    i.dyn_ltree[t * 2]++;
  } else {
    i.matches++;
    e--;
    i.dyn_ltree[(lengthCode[t] + TREES_LITERALS + 1) * 2]++;
    i.dyn_dtree[d_code(e) * 2]++;
  }
  return i.sym_next === i.sym_end;
}, "_tr_tally$1");
var _tr_init = tr_init;
var _tr_stored_block = tr_stored_block;
var _tr_flush_block = tr_flush_block;
var _tr_tally = tr_tally;
var _tr_align = tr_align;
var trees = {
  _tr_init: _tr_init,
  _tr_stored_block: _tr_stored_block,
  _tr_flush_block: _tr_flush_block,
  _tr_tally: _tr_tally,
  _tr_align: _tr_align,
};
var adler32 = __name((i, e, t, r) => {
  let a = (i & 65535) | 0;
  let s = ((i >>> 16) & 65535) | 0;
  let o = 0;
  for (; t !== 0;) {
    o = t > 2e3 ? 2e3 : t;
    t -= o;
    do {
      a = (a + e[r++]) | 0;
      s = (s + a) | 0;
    } while (--o);
    a %= 65521;
    s %= 65521;
  }
  return a | (s << 16) | 0;
}, "adler32");
var adler32_1 = adler32;
var makeTable = __name(() => {
  let i;
  let e = [];
  for (var t = 0; t < 256; t++) {
    i = t;
    for (var r = 0; r < 8; r++) i = i & 1 ? 3988292384 ^ (i >>> 1) : i >>> 1;
    e[t] = i;
  }
  return e;
}, "makeTable");
var pakoCrcTable = new Uint32Array(makeTable());
var crc32 = __name((i, e, t, r) => {
  let a = pakoCrcTable;
  let s = r + t;
  i ^= -1;
  for (let o = r; o < s; o++) i = (i >>> 8) ^ a[(i ^ e[o]) & 255];
  return i ^ -1;
}, "crc32");
var crc32_1 = crc32;
var messages = {
  2: "need dictionary",
  1: "stream end",
  0: "",
  "-1": "file error",
  "-2": "stream error",
  "-3": "data error",
  "-4": "insufficient memory",
  "-5": "buffer error",
  "-6": "incompatible version",
};
var pakoZlibConstants = {
  Z_NO_FLUSH: 0,
  Z_PARTIAL_FLUSH: 1,
  Z_SYNC_FLUSH: 2,
  Z_FULL_FLUSH: 3,
  Z_FINISH: 4,
  Z_BLOCK: 5,
  Z_TREES: 6,
  Z_OK: 0,
  Z_STREAM_END: 1,
  Z_NEED_DICT: 2,
  Z_ERRNO: -1,
  Z_STREAM_ERROR: -2,
  Z_DATA_ERROR: -3,
  Z_MEM_ERROR: -4,
  Z_BUF_ERROR: -5,
  Z_NO_COMPRESSION: 0,
  Z_BEST_SPEED: 1,
  Z_BEST_COMPRESSION: 9,
  Z_DEFAULT_COMPRESSION: -1,
  Z_FILTERED: 1,
  Z_HUFFMAN_ONLY: 2,
  Z_RLE: 3,
  Z_FIXED: 4,
  Z_DEFAULT_STRATEGY: 0,
  Z_BINARY: 0,
  Z_TEXT: 1,
  Z_UNKNOWN: 2,
  Z_DEFLATED: 8,
};
var { _tr_init: dmt, _tr_stored_block: MYe, _tr_flush_block: cmt, _tr_tally: p7, _tr_align: fmt } = trees;
var {
  Z_NO_FLUSH: m7,
  Z_PARTIAL_FLUSH: lmt,
  Z_FULL_FLUSH: bmt,
  Z_FINISH: Gu,
  Z_BLOCK: Act,
  Z_OK: bf,
  Z_STREAM_END: Tct,
  Z_STREAM_ERROR: x4,
  Z_DATA_ERROR: _mt,
  Z_BUF_ERROR: uYe,
  Z_DEFAULT_COMPRESSION: umt,
  Z_FILTERED: hmt,
  Z_HUFFMAN_ONLY: Gce,
  Z_RLE: pmt,
  Z_FIXED: mmt,
  Z_DEFAULT_STRATEGY: gmt,
  Z_UNKNOWN: vmt,
  Z_DEFLATED: qce,
} = pakoZlibConstants;
var MAX_MEM_LEVEL = 9;
var DEFLATE_MAX_WBITS = 15;
var DEF_MEM_LEVEL = 8;
var DEFLATE_LENGTH_CODES = 29;
var DEFLATE_LITERALS = 256;
var DEFLATE_L_CODES = DEFLATE_LITERALS + 1 + DEFLATE_LENGTH_CODES;
var DEFLATE_D_CODES = 30;
var DEFLATE_BL_CODES = 19;
var DEFLATE_HEAP_SIZE = 2 * DEFLATE_L_CODES + 1;
var DEFLATE_MAX_BITS = 15;
var DEFLATE_MIN_MATCH = 3;
var DEFLATE_MAX_MATCH = 258;
var MIN_LOOKAHEAD = DEFLATE_MAX_MATCH + DEFLATE_MIN_MATCH + 1;
var PRESET_DICT = 32;
var INIT_STATE = 42;
var GZIP_STATE = 57;
var EXTRA_STATE = 69;
var NAME_STATE = 73;
var COMMENT_STATE = 91;
var HCRC_STATE = 103;
var BUSY_STATE = 113;
var FINISH_STATE = 666;
var BS_NEED_MORE = 1;
var BS_BLOCK_DONE = 2;
var BS_FINISH_STARTED = 3;
var BS_FINISH_DONE = 4;
var OS_CODE = 3;
var err = __name((i, e) => {
  i.msg = messages[e];
  return e;
}, "err");
var rank = __name((i) => i * 2 - (i > 4 ? 9 : 0), "rank");
var zero = __name((i) => {
  let e = i.length;
  for (; --e >= 0;) i[e] = 0;
}, "zero");
var slide_hash = __name((i) => {
  let e;
  let t;
  let r;
  let w_size = i.w_size;
  e = i.hash_size;
  r = e;
  do {
    t = i.head[--r];
    i.head[r] = t >= w_size ? t - w_size : 0;
  } while (--e);
  e = w_size;
  r = e;
  do {
    t = i.prev[--r];
    i.prev[r] = t >= w_size ? t - w_size : 0;
  } while (--e);
}, "slide_hash");
var HASH_ZLIB = __name((i, e, t) => ((e << i.hash_shift) ^ t) & i.hash_mask, "HASH_ZLIB");
var HASH = HASH_ZLIB;
var flushPending = __name((i) => {
  let state = i.state;
  let t = state.pending;
  if (t > i.avail_out) {
    t = i.avail_out;
  }
  if (t !== 0) {
    i.output.set(state.pending_buf.subarray(state.pending_out, state.pending_out + t), i.next_out);
    i.next_out += t;
    state.pending_out += t;
    i.total_out += t;
    i.avail_out -= t;
    state.pending -= t;
    if (state.pending === 0) {
      state.pending_out = 0;
    }
  }
}, "flush_pending");
var flushBlockOnly = __name((i, e) => {
  cmt(i, i.block_start >= 0 ? i.block_start : -1, i.strstart - i.block_start, e);
  i.block_start = i.strstart;
  flushPending(i.strm);
}, "flush_block_only");
var put_byte = __name((i, e) => {
  i.pending_buf[i.pending++] = e;
}, "put_byte");
var putShortMSB = __name((i, e) => {
  i.pending_buf[i.pending++] = (e >>> 8) & 255;
  i.pending_buf[i.pending++] = e & 255;
}, "putShortMSB");
var read_buf = __name((i, e, t, r) => {
  let a = i.avail_in;
  if (a > r) {
    a = r;
  }
  return a === 0
    ? 0
    : ((i.avail_in -= a),
      e.set(i.input.subarray(i.next_in, i.next_in + a), t),
      i.state.wrap === 1
        ? (i.adler = adler32_1(i.adler, e, a, t))
        : i.state.wrap === 2 && (i.adler = crc32_1(i.adler, e, a, t)),
      (i.next_in += a),
      (i.total_in += a),
      a);
}, "read_buf");
var longest_match = __name((i, e) => {
  let t = i.max_chain_length;
  let r = i.strstart;
  let a;
  let s;
  let o = i.prev_length;
  let d = i.nice_match;
  let c = i.strstart > i.w_size - MIN_LOOKAHEAD ? i.strstart - (i.w_size - MIN_LOOKAHEAD) : 0;
  let window = i.window;
  let w_mask = i.w_mask;
  let prev = i.prev;
  let _ = i.strstart + DEFLATE_MAX_MATCH;
  let u = window[r + o - 1];
  let p = window[r + o];
  if (i.prev_length >= i.good_match) {
    t >>= 2;
  }
  if (d > i.lookahead) {
    d = i.lookahead;
  }
  do
    if (
      ((a = e),
      !(window[a + o] !== p || window[a + o - 1] !== u || window[a] !== window[r] || window[++a] !== window[r + 1]))
    ) {
      r += 2;
      a++;
      do;
      while (
        window[++r] === window[++a] &&
        window[++r] === window[++a] &&
        window[++r] === window[++a] &&
        window[++r] === window[++a] &&
        window[++r] === window[++a] &&
        window[++r] === window[++a] &&
        window[++r] === window[++a] &&
        window[++r] === window[++a] &&
        r < _
      );
      s = DEFLATE_MAX_MATCH - (_ - r);
      r = _ - DEFLATE_MAX_MATCH;
      if (s > o) {
        i.match_start = e;
        o = s;
        if (s >= d) break;
        u = window[r + o - 1];
        p = window[r + o];
      }
    }
  while ((e = prev[e & w_mask]) > c && --t !== 0);
  return o <= i.lookahead ? o : i.lookahead;
}, "longest_match");
var fill_window = __name((i) => {
  let w_size = i.w_size;
  let t;
  let r;
  let a;
  do {
    r = i.window_size - i.lookahead - i.strstart;
    if (i.strstart >= w_size + (w_size - MIN_LOOKAHEAD)) {
      i.window.set(i.window.subarray(w_size, w_size + w_size - r), 0);
      i.match_start -= w_size;
      i.strstart -= w_size;
      i.block_start -= w_size;
      if (i.insert > i.strstart) {
        i.insert = i.strstart;
      }
      slide_hash(i);
      r += w_size;
    }
    if (i.strm.avail_in === 0) break;
    t = read_buf(i.strm, i.window, i.strstart + i.lookahead, r);
    i.lookahead += t;
    if (i.lookahead + i.insert >= DEFLATE_MIN_MATCH)
      for (
        a = i.strstart - i.insert, i.ins_h = i.window[a], i.ins_h = HASH(i, i.ins_h, i.window[a + 1]);
        i.insert &&
        ((i.ins_h = HASH(i, i.ins_h, i.window[a + DEFLATE_MIN_MATCH - 1])),
        (i.prev[a & i.w_mask] = i.head[i.ins_h]),
        (i.head[i.ins_h] = a),
        a++,
        i.insert--,
        !(i.lookahead + i.insert < DEFLATE_MIN_MATCH));
      );
  } while (i.lookahead < MIN_LOOKAHEAD && i.strm.avail_in !== 0);
}, "fill_window");
var deflate_stored = __name((i, e) => {
  let t = i.pending_buf_size - 5 > i.w_size ? i.w_size : i.pending_buf_size - 5;
  let r;
  let a;
  let s;
  let o = 0;
  let d = i.strm.avail_in;
  do {
    r = 65535;
    s = (i.bi_valid + 42) >> 3;
    if (
      i.strm.avail_out < s ||
      ((s = i.strm.avail_out - s),
      (a = i.strstart - i.block_start),
      r > a + i.strm.avail_in && (r = a + i.strm.avail_in),
      r > s && (r = s),
      r < t && ((r === 0 && e !== Gu) || e === m7 || r !== a + i.strm.avail_in))
    )
      break;
    o = e === Gu && r === a + i.strm.avail_in ? 1 : 0;
    MYe(i, 0, 0, o);
    i.pending_buf[i.pending - 4] = r;
    i.pending_buf[i.pending - 3] = r >> 8;
    i.pending_buf[i.pending - 2] = ~r;
    i.pending_buf[i.pending - 1] = ~r >> 8;
    flushPending(i.strm);
    if (a) {
      if (a > r) {
        a = r;
      }
      i.strm.output.set(i.window.subarray(i.block_start, i.block_start + a), i.strm.next_out);
      i.strm.next_out += a;
      i.strm.avail_out -= a;
      i.strm.total_out += a;
      i.block_start += a;
      r -= a;
    }
    if (r) {
      read_buf(i.strm, i.strm.output, i.strm.next_out, r);
      i.strm.next_out += r;
      i.strm.avail_out -= r;
      i.strm.total_out += r;
    }
  } while (o === 0);
  d -= i.strm.avail_in;
  if (d) {
    if (d >= i.w_size) {
      i.matches = 2;
      i.window.set(i.strm.input.subarray(i.strm.next_in - i.w_size, i.strm.next_in), 0);
      i.strstart = i.w_size;
      i.insert = i.strstart;
    } else {
      if (i.window_size - i.strstart <= d) {
        i.strstart -= i.w_size;
        i.window.set(i.window.subarray(i.w_size, i.w_size + i.strstart), 0);
        if (i.matches < 2) {
          i.matches++;
        }
        if (i.insert > i.strstart) {
          i.insert = i.strstart;
        }
      }
      i.window.set(i.strm.input.subarray(i.strm.next_in - d, i.strm.next_in), i.strstart);
      i.strstart += d;
      i.insert += d > i.w_size - i.insert ? i.w_size - i.insert : d;
    }
    i.block_start = i.strstart;
  }
  if (i.high_water < i.strstart) {
    i.high_water = i.strstart;
  }
  return o
    ? BS_FINISH_DONE
    : e !== m7 && e !== Gu && i.strm.avail_in === 0 && i.strstart === i.block_start
      ? BS_BLOCK_DONE
      : ((s = i.window_size - i.strstart),
        i.strm.avail_in > s &&
          i.block_start >= i.w_size &&
          ((i.block_start -= i.w_size),
          (i.strstart -= i.w_size),
          i.window.set(i.window.subarray(i.w_size, i.w_size + i.strstart), 0),
          i.matches < 2 && i.matches++,
          (s += i.w_size),
          i.insert > i.strstart && (i.insert = i.strstart)),
        s > i.strm.avail_in && (s = i.strm.avail_in),
        s &&
          (read_buf(i.strm, i.window, i.strstart, s),
          (i.strstart += s),
          (i.insert += s > i.w_size - i.insert ? i.w_size - i.insert : s)),
        i.high_water < i.strstart && (i.high_water = i.strstart),
        (s = (i.bi_valid + 42) >> 3),
        (s = i.pending_buf_size - s > 65535 ? 65535 : i.pending_buf_size - s),
        (t = s > i.w_size ? i.w_size : s),
        (a = i.strstart - i.block_start),
        (a >= t || ((a || e === Gu) && e !== m7 && i.strm.avail_in === 0 && a <= s)) &&
          ((r = a > s ? s : a),
          (o = e === Gu && i.strm.avail_in === 0 && r === a ? 1 : 0),
          MYe(i, i.block_start, r, o),
          (i.block_start += r),
          flushPending(i.strm)),
        o ? BS_FINISH_STARTED : BS_NEED_MORE);
}, "deflate_stored");
var deflate_fast = __name((i, e) => {
  let t;
  let r;
  for (;;) {
    if (i.lookahead < MIN_LOOKAHEAD) {
      fill_window(i);
      if (i.lookahead < MIN_LOOKAHEAD && e === m7) return BS_NEED_MORE;
      if (i.lookahead === 0) break;
    }
    t = 0;
    if (i.lookahead >= DEFLATE_MIN_MATCH) {
      i.ins_h = HASH(i, i.ins_h, i.window[i.strstart + DEFLATE_MIN_MATCH - 1]);
      t = i.prev[i.strstart & i.w_mask] = i.head[i.ins_h];
      i.head[i.ins_h] = i.strstart;
    }
    if (t !== 0 && i.strstart - t <= i.w_size - MIN_LOOKAHEAD) {
      i.match_length = longest_match(i, t);
    }
    if (i.match_length >= DEFLATE_MIN_MATCH) {
      if (
        ((r = p7(i, i.strstart - i.match_start, i.match_length - DEFLATE_MIN_MATCH)),
        (i.lookahead -= i.match_length),
        i.match_length <= i.max_lazy_match && i.lookahead >= DEFLATE_MIN_MATCH)
      ) {
        i.match_length--;
        do {
          i.strstart++;
          i.ins_h = HASH(i, i.ins_h, i.window[i.strstart + DEFLATE_MIN_MATCH - 1]);
          t = i.prev[i.strstart & i.w_mask] = i.head[i.ins_h];
          i.head[i.ins_h] = i.strstart;
        } while (--i.match_length !== 0);
        i.strstart++;
      } else {
        i.strstart += i.match_length;
        i.match_length = 0;
        i.ins_h = i.window[i.strstart];
        i.ins_h = HASH(i, i.ins_h, i.window[i.strstart + 1]);
      }
    } else {
      r = p7(i, 0, i.window[i.strstart]);
      i.lookahead--;
      i.strstart++;
    }
    if (r && (flushBlockOnly(i, false), i.strm.avail_out === 0)) return BS_NEED_MORE;
  }
  i.insert = i.strstart < DEFLATE_MIN_MATCH - 1 ? i.strstart : DEFLATE_MIN_MATCH - 1;
  return e === Gu
    ? (flushBlockOnly(i, true), i.strm.avail_out === 0 ? BS_FINISH_STARTED : BS_FINISH_DONE)
    : i.sym_next && (flushBlockOnly(i, false), i.strm.avail_out === 0)
      ? BS_NEED_MORE
      : BS_BLOCK_DONE;
}, "deflate_fast");
var deflate_slow = __name((i, e) => {
  let t;
  let r;
  let a;
  for (;;) {
    if (i.lookahead < MIN_LOOKAHEAD) {
      fill_window(i);
      if (i.lookahead < MIN_LOOKAHEAD && e === m7) return BS_NEED_MORE;
      if (i.lookahead === 0) break;
    }
    t = 0;
    if (i.lookahead >= DEFLATE_MIN_MATCH) {
      i.ins_h = HASH(i, i.ins_h, i.window[i.strstart + DEFLATE_MIN_MATCH - 1]);
      t = i.prev[i.strstart & i.w_mask] = i.head[i.ins_h];
      i.head[i.ins_h] = i.strstart;
    }
    i.prev_length = i.match_length;
    i.prev_match = i.match_start;
    i.match_length = DEFLATE_MIN_MATCH - 1;
    if (t !== 0 && i.prev_length < i.max_lazy_match && i.strstart - t <= i.w_size - MIN_LOOKAHEAD) {
      i.match_length = longest_match(i, t);
      if (
        i.match_length <= 5 &&
        (i.strategy === hmt || (i.match_length === DEFLATE_MIN_MATCH && i.strstart - i.match_start > 4096))
      ) {
        i.match_length = DEFLATE_MIN_MATCH - 1;
      }
    }
    if (i.prev_length >= DEFLATE_MIN_MATCH && i.match_length <= i.prev_length) {
      a = i.strstart + i.lookahead - DEFLATE_MIN_MATCH;
      r = p7(i, i.strstart - 1 - i.prev_match, i.prev_length - DEFLATE_MIN_MATCH);
      i.lookahead -= i.prev_length - 1;
      i.prev_length -= 2;
      do
        if (++i.strstart <= a) {
          i.ins_h = HASH(i, i.ins_h, i.window[i.strstart + DEFLATE_MIN_MATCH - 1]);
          t = i.prev[i.strstart & i.w_mask] = i.head[i.ins_h];
          i.head[i.ins_h] = i.strstart;
        }
      while (--i.prev_length !== 0);
      i.match_available = 0;
      i.match_length = DEFLATE_MIN_MATCH - 1;
      i.strstart++;
      if (r && (flushBlockOnly(i, false), i.strm.avail_out === 0)) return BS_NEED_MORE;
    } else if (i.match_available) {
      r = p7(i, 0, i.window[i.strstart - 1]);
      if (r) {
        flushBlockOnly(i, false);
      }
      i.strstart++;
      i.lookahead--;
      if (i.strm.avail_out === 0) return BS_NEED_MORE;
    } else {
      i.match_available = 1;
      i.strstart++;
      i.lookahead--;
    }
  }
  if (i.match_available) {
    r = p7(i, 0, i.window[i.strstart - 1]);
    i.match_available = 0;
  }
  i.insert = i.strstart < DEFLATE_MIN_MATCH - 1 ? i.strstart : DEFLATE_MIN_MATCH - 1;
  return e === Gu
    ? (flushBlockOnly(i, true), i.strm.avail_out === 0 ? BS_FINISH_STARTED : BS_FINISH_DONE)
    : i.sym_next && (flushBlockOnly(i, false), i.strm.avail_out === 0)
      ? BS_NEED_MORE
      : BS_BLOCK_DONE;
}, "deflate_slow");
var deflate_rle = __name((i, e) => {
  let t;
  let r;
  let a;
  let s;
  let window = i.window;
  for (;;) {
    if (i.lookahead <= DEFLATE_MAX_MATCH) {
      fill_window(i);
      if (i.lookahead <= DEFLATE_MAX_MATCH && e === m7) return BS_NEED_MORE;
      if (i.lookahead === 0) break;
    }
    i.match_length = 0;
    if (
      i.lookahead >= DEFLATE_MIN_MATCH &&
      i.strstart > 0 &&
      ((a = i.strstart - 1), (r = window[a]), r === window[++a] && r === window[++a] && r === window[++a])
    ) {
      s = i.strstart + DEFLATE_MAX_MATCH;
      do;
      while (
        r === window[++a] &&
        r === window[++a] &&
        r === window[++a] &&
        r === window[++a] &&
        r === window[++a] &&
        r === window[++a] &&
        r === window[++a] &&
        r === window[++a] &&
        a < s
      );
      i.match_length = DEFLATE_MAX_MATCH - (s - a);
      if (i.match_length > i.lookahead) {
        i.match_length = i.lookahead;
      }
    }
    if (i.match_length >= DEFLATE_MIN_MATCH) {
      t = p7(i, 1, i.match_length - DEFLATE_MIN_MATCH);
      i.lookahead -= i.match_length;
      i.strstart += i.match_length;
      i.match_length = 0;
    } else {
      t = p7(i, 0, i.window[i.strstart]);
      i.lookahead--;
      i.strstart++;
    }
    if (t && (flushBlockOnly(i, false), i.strm.avail_out === 0)) return BS_NEED_MORE;
  }
  i.insert = 0;
  return e === Gu
    ? (flushBlockOnly(i, true), i.strm.avail_out === 0 ? BS_FINISH_STARTED : BS_FINISH_DONE)
    : i.sym_next && (flushBlockOnly(i, false), i.strm.avail_out === 0)
      ? BS_NEED_MORE
      : BS_BLOCK_DONE;
}, "deflate_rle");
var deflate_huff = __name((i, e) => {
  let t;
  for (;;) {
    if (i.lookahead === 0 && (fill_window(i), i.lookahead === 0)) {
      if (e === m7) return BS_NEED_MORE;
      break;
    }
    i.match_length = 0;
    t = p7(i, 0, i.window[i.strstart]);
    i.lookahead--;
    i.strstart++;
    if (t && (flushBlockOnly(i, false), i.strm.avail_out === 0)) return BS_NEED_MORE;
  }
  i.insert = 0;
  return e === Gu
    ? (flushBlockOnly(i, true), i.strm.avail_out === 0 ? BS_FINISH_STARTED : BS_FINISH_DONE)
    : i.sym_next && (flushBlockOnly(i, false), i.strm.avail_out === 0)
      ? BS_NEED_MORE
      : BS_BLOCK_DONE;
}, "deflate_huff");
function Config(good_length, max_lazy, nice_length, max_chain, func) {
  this.good_length = good_length;
  this.max_lazy = max_lazy;
  this.nice_length = nice_length;
  this.max_chain = max_chain;
  this.func = func;
}
__name(Config, "Config");
