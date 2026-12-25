var deflateStateCheck = __name((strm) => {
  if (!strm) return 1;
  let state = strm.state;
  return !state ||
    state.strm !== strm ||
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
var deflateResetKeep = __name((strm) => {
  if (deflateStateCheck(strm)) return err(strm, DEFLATE_Z_STREAM_ERROR);
  strm.total_in = strm.total_out = 0;
  strm.data_type = DEFLATE_Z_UNKNOWN;
  let state = strm.state;
  state.pending = 0;
  state.pending_out = 0;
  if (state.wrap < 0) {
    state.wrap = -state.wrap;
  }
  state.status = state.wrap === 2 ? GZIP_STATE : state.wrap ? INIT_STATE : BUSY_STATE;
  strm.adler = state.wrap === 2 ? 0 : 1;
  state.last_flush = -2;
  initTrees(state);
  return DEFLATE_Z_OK;
}, "deflateResetKeep");
var deflateReset = __name((strm) => {
  let result = deflateResetKeep(strm);
  if (result === DEFLATE_Z_OK) {
    lm_init(strm.state);
  }
  return result;
}, "deflateReset");
var deflateSetHeader = __name(
  (strm, head) =>
    deflateStateCheck(strm) || strm.state.wrap !== 2
      ? DEFLATE_Z_STREAM_ERROR
      : ((strm.state.gzhead = head), DEFLATE_Z_OK),
  "deflateSetHeader",
);
var deflateInit2 = __name((strm, level, method, windowBits, memLevel, strategy) => {
  if (!strm) return DEFLATE_Z_STREAM_ERROR;
  let wrap = 1;
  if (level === DEFLATE_Z_DEFAULT_COMPRESSION) {
    level = 6;
  }
  if (windowBits < 0) {
    wrap = 0;
    windowBits = -windowBits;
  } else {
    if (windowBits > 15) {
      wrap = 2;
      windowBits -= 16;
    }
  }
  if (
    memLevel < 1 ||
    memLevel > MAX_MEM_LEVEL ||
    method !== DEFLATE_Z_DEFLATED ||
    windowBits < 8 ||
    windowBits > 15 ||
    level < 0 ||
    level > 9 ||
    strategy < 0 ||
    strategy > DEFLATE_Z_FIXED ||
    (windowBits === 8 && wrap !== 1)
  )
    return err(strm, DEFLATE_Z_STREAM_ERROR);
  if (windowBits === 8) {
    windowBits = 9;
  }
  let deflateState = new DeflateState();
  strm.state = deflateState;
  deflateState.strm = strm;
  deflateState.status = INIT_STATE;
  deflateState.wrap = wrap;
  deflateState.gzhead = null;
  deflateState.w_bits = windowBits;
  deflateState.w_size = 1 << deflateState.w_bits;
  deflateState.w_mask = deflateState.w_size - 1;
  deflateState.hash_bits = memLevel + 7;
  deflateState.hash_size = 1 << deflateState.hash_bits;
  deflateState.hash_mask = deflateState.hash_size - 1;
  deflateState.hash_shift = ~~((deflateState.hash_bits + DEFLATE_MIN_MATCH - 1) / DEFLATE_MIN_MATCH);
  deflateState.window = new Uint8Array(deflateState.w_size * 2);
  deflateState.head = new Uint16Array(deflateState.hash_size);
  deflateState.prev = new Uint16Array(deflateState.w_size);
  deflateState.lit_bufsize = 1 << (memLevel + 6);
  deflateState.pending_buf_size = deflateState.lit_bufsize * 4;
  deflateState.pending_buf = new Uint8Array(deflateState.pending_buf_size);
  deflateState.sym_buf = deflateState.lit_bufsize;
  deflateState.sym_end = (deflateState.lit_bufsize - 1) * 3;
  deflateState.level = level;
  deflateState.strategy = strategy;
  deflateState.method = method;
  return deflateReset(strm);
}, "deflateInit2");
var deflateInit = __name(
  (strm, level) =>
    deflateInit2(strm, level, DEFLATE_Z_DEFLATED, DEFLATE_MAX_WBITS, DEF_MEM_LEVEL, DEFLATE_Z_DEFAULT_STRATEGY),
  "deflateInit",
);
var deflate = __name((strm, flush) => {
  if (deflateStateCheck(strm) || flush > DEFLATE_Z_BLOCK || flush < 0)
    return strm ? err(strm, DEFLATE_Z_STREAM_ERROR) : DEFLATE_Z_STREAM_ERROR;
  let state = strm.state;
  if (
    !strm.output ||
    (strm.avail_in !== 0 && !strm.input) ||
    (state.status === FINISH_STATE && flush !== DEFLATE_Z_FINISH)
  )
    return err(strm, strm.avail_out === 0 ? DEFLATE_Z_BUF_ERROR : DEFLATE_Z_STREAM_ERROR);
  let last_flush = state.last_flush;
  state.last_flush = flush;
  if (state.pending !== 0) {
    flushPending(strm);
    if (strm.avail_out === 0) {
      state.last_flush = -1;
      return DEFLATE_Z_OK;
    }
  } else if (strm.avail_in === 0 && rank(flush) <= rank(last_flush) && flush !== DEFLATE_Z_FINISH)
    return err(strm, DEFLATE_Z_BUF_ERROR);
  if (state.status === FINISH_STATE && strm.avail_in !== 0) return err(strm, DEFLATE_Z_BUF_ERROR);
  if (state.status === INIT_STATE && state.wrap === 0) {
    state.status = BUSY_STATE;
  }
  if (state.status === INIT_STATE) {
    let header = (DEFLATE_Z_DEFLATED + ((state.w_bits - 8) << 4)) << 8;
    let levelFlags = -1;
    if (state.strategy >= DEFLATE_Z_HUFFMAN_ONLY || state.level < 2) {
      levelFlags = 0;
    } else {
      if (state.level < 6) {
        levelFlags = 1;
      } else {
        if (state.level === 6) {
          levelFlags = 2;
        } else {
          levelFlags = 3;
        }
      }
    }
    header |= levelFlags << 6;
    if (state.strstart !== 0) {
      header |= PRESET_DICT;
    }
    header += 31 - (header % 31);
    putShortMSB(state, header);
    if (state.strstart !== 0) {
      putShortMSB(state, strm.adler >>> 16);
      putShortMSB(state, strm.adler & 65535);
    }
    strm.adler = 1;
    state.status = BUSY_STATE;
    flushPending(strm);
    if (state.pending !== 0) {
      state.last_flush = -1;
      return DEFLATE_Z_OK;
    }
  }
  if (state.status === GZIP_STATE) {
    strm.adler = 0;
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
      put_byte(state, state.level === 9 ? 2 : state.strategy >= DEFLATE_Z_HUFFMAN_ONLY || state.level < 2 ? 4 : 0);
      put_byte(state, state.gzhead.os & 255);
      if (state.gzhead.extra && state.gzhead.extra.length) {
        put_byte(state, state.gzhead.extra.length & 255);
        put_byte(state, (state.gzhead.extra.length >> 8) & 255);
      }
      if (state.gzhead.hcrc) {
        strm.adler = crc32_1(strm.adler, state.pending_buf, state.pending, 0);
      }
      state.gzindex = 0;
      state.status = EXTRA_STATE;
    } else if (
      (put_byte(state, 0),
      put_byte(state, 0),
      put_byte(state, 0),
      put_byte(state, 0),
      put_byte(state, 0),
      put_byte(state, state.level === 9 ? 2 : state.strategy >= DEFLATE_Z_HUFFMAN_ONLY || state.level < 2 ? 4 : 0),
      put_byte(state, OS_CODE),
      (state.status = BUSY_STATE),
      flushPending(strm),
      state.pending !== 0)
    ) {
      state.last_flush = -1;
      return DEFLATE_Z_OK;
    }
  }
  if (state.status === EXTRA_STATE) {
    if (state.gzhead.extra) {
      let pendingStart = state.pending;
      let remaining = (state.gzhead.extra.length & 65535) - state.gzindex;
      for (; state.pending + remaining > state.pending_buf_size;) {
        let chunkSize = state.pending_buf_size - state.pending;
        state.pending_buf.set(state.gzhead.extra.subarray(state.gzindex, state.gzindex + chunkSize), state.pending);
        state.pending = state.pending_buf_size;
        if (state.gzhead.hcrc && state.pending > pendingStart) {
          strm.adler = crc32_1(strm.adler, state.pending_buf, state.pending - pendingStart, pendingStart);
        }
        state.gzindex += chunkSize;
        flushPending(strm);
        if (state.pending !== 0) {
          state.last_flush = -1;
          return DEFLATE_Z_OK;
        }
        pendingStart = 0;
        remaining -= chunkSize;
      }
      let uint8Array = new Uint8Array(state.gzhead.extra);
      state.pending_buf.set(uint8Array.subarray(state.gzindex, state.gzindex + remaining), state.pending);
      state.pending += remaining;
      if (state.gzhead.hcrc && state.pending > pendingStart) {
        strm.adler = crc32_1(strm.adler, state.pending_buf, state.pending - pendingStart, pendingStart);
      }
      state.gzindex = 0;
    }
    state.status = NAME_STATE;
  }
  if (state.status === NAME_STATE) {
    if (state.gzhead.name) {
      let pendingStart = state.pending;
      let byte;
      do {
        if (state.pending === state.pending_buf_size) {
          if (state.gzhead.hcrc && state.pending > pendingStart) {
            strm.adler = crc32_1(strm.adler, state.pending_buf, state.pending - pendingStart, pendingStart);
          }
          flushPending(strm);
          if (state.pending !== 0) {
            state.last_flush = -1;
            return DEFLATE_Z_OK;
          }
          pendingStart = 0;
        }
        if (state.gzindex < state.gzhead.name.length) {
          byte = state.gzhead.name.charCodeAt(state.gzindex++) & 255;
        } else {
          byte = 0;
        }
        put_byte(state, byte);
      } while (byte !== 0);
      if (state.gzhead.hcrc && state.pending > pendingStart) {
        strm.adler = crc32_1(strm.adler, state.pending_buf, state.pending - pendingStart, pendingStart);
      }
      state.gzindex = 0;
    }
    state.status = COMMENT_STATE;
  }
  if (state.status === COMMENT_STATE) {
    if (state.gzhead.comment) {
      let pendingStart = state.pending;
      let byte;
      do {
        if (state.pending === state.pending_buf_size) {
          if (state.gzhead.hcrc && state.pending > pendingStart) {
            strm.adler = crc32_1(strm.adler, state.pending_buf, state.pending - pendingStart, pendingStart);
          }
          flushPending(strm);
          if (state.pending !== 0) {
            state.last_flush = -1;
            return DEFLATE_Z_OK;
          }
          pendingStart = 0;
        }
        if (state.gzindex < state.gzhead.comment.length) {
          byte = state.gzhead.comment.charCodeAt(state.gzindex++) & 255;
        } else {
          byte = 0;
        }
        put_byte(state, byte);
      } while (byte !== 0);
      if (state.gzhead.hcrc && state.pending > pendingStart) {
        strm.adler = crc32_1(strm.adler, state.pending_buf, state.pending - pendingStart, pendingStart);
      }
    }
    state.status = HCRC_STATE;
  }
  if (state.status === HCRC_STATE) {
    if (state.gzhead.hcrc) {
      if (state.pending + 2 > state.pending_buf_size && (flushPending(strm), state.pending !== 0)) {
        state.last_flush = -1;
        return DEFLATE_Z_OK;
      }
      put_byte(state, strm.adler & 255);
      put_byte(state, (strm.adler >> 8) & 255);
      strm.adler = 0;
    }
    state.status = BUSY_STATE;
    flushPending(strm);
    if (state.pending !== 0) {
      state.last_flush = -1;
      return DEFLATE_Z_OK;
    }
  }
  if (strm.avail_in !== 0 || state.lookahead !== 0 || (flush !== DEFLATE_Z_NO_FLUSH && state.status !== FINISH_STATE)) {
    let blockState =
      state.level === 0
        ? deflate_stored(state, flush)
        : state.strategy === DEFLATE_Z_HUFFMAN_ONLY
          ? deflate_huff(state, flush)
          : state.strategy === DEFLATE_Z_RLE
            ? deflate_rle(state, flush)
            : configuration_table[state.level].func(state, flush);
    if (blockState === BS_FINISH_STARTED || blockState === BS_FINISH_DONE) {
      state.status = FINISH_STATE;
    }
    if (blockState === BS_NEED_MORE || blockState === BS_FINISH_STARTED) {
      if (strm.avail_out === 0) {
        state.last_flush = -1;
      }
      return DEFLATE_Z_OK;
    }
    if (
      blockState === BS_BLOCK_DONE &&
      (flush === DEFLATE_Z_PARTIAL_FLUSH
        ? alignTrees(state)
        : flush !== DEFLATE_Z_BLOCK &&
          (storeTreesBlock(state, 0, 0, false),
          flush === DEFLATE_Z_FULL_FLUSH &&
            (zero(state.head),
            state.lookahead === 0 && ((state.strstart = 0), (state.block_start = 0), (state.insert = 0)))),
      flushPending(strm),
      strm.avail_out === 0)
    ) {
      state.last_flush = -1;
      return DEFLATE_Z_OK;
    }
  }
  return flush !== DEFLATE_Z_FINISH
    ? DEFLATE_Z_OK
    : state.wrap <= 0
      ? DEFLATE_Z_STREAM_END
      : (state.wrap === 2
          ? (put_byte(state, strm.adler & 255),
            put_byte(state, (strm.adler >> 8) & 255),
            put_byte(state, (strm.adler >> 16) & 255),
            put_byte(state, (strm.adler >> 24) & 255),
            put_byte(state, strm.total_in & 255),
            put_byte(state, (strm.total_in >> 8) & 255),
            put_byte(state, (strm.total_in >> 16) & 255),
            put_byte(state, (strm.total_in >> 24) & 255))
          : (putShortMSB(state, strm.adler >>> 16), putShortMSB(state, strm.adler & 65535)),
        flushPending(strm),
        state.wrap > 0 && (state.wrap = -state.wrap),
        state.pending !== 0 ? DEFLATE_Z_OK : DEFLATE_Z_STREAM_END);
}, "deflate$2");
var deflateEnd = __name((strm) => {
  if (deflateStateCheck(strm)) return DEFLATE_Z_STREAM_ERROR;
  let status = strm.state.status;
  strm.state = null;
  return status === BUSY_STATE ? err(strm, DEFLATE_Z_DATA_ERROR) : DEFLATE_Z_OK;
}, "deflateEnd");
var deflateSetDictionary = __name((strm, dictionary) => {
  let dictLength = dictionary.length;
  if (deflateStateCheck(strm)) return DEFLATE_Z_STREAM_ERROR;
  let state = strm.state;
  let wrap = state.wrap;
  if (wrap === 2 || (wrap === 1 && state.status !== INIT_STATE) || state.lookahead) return DEFLATE_Z_STREAM_ERROR;
  if (wrap === 1) {
    strm.adler = adler32_1(strm.adler, dictionary, dictLength, 0);
  }
  state.wrap = 0;
  if (dictLength >= state.w_size) {
    if (wrap === 0) {
      zero(state.head);
      state.strstart = 0;
      state.block_start = 0;
      state.insert = 0;
    }
    let uint8Array = new Uint8Array(state.w_size);
    uint8Array.set(dictionary.subarray(dictLength - state.w_size, dictLength), 0);
    dictionary = uint8Array;
    dictLength = state.w_size;
  }
  let avail_in = strm.avail_in;
  let next_in = strm.next_in;
  let input = strm.input;
  for (
    strm.avail_in = dictLength, strm.next_in = 0, strm.input = dictionary, fill_window(state);
    state.lookahead >= DEFLATE_MIN_MATCH;
  ) {
    let position = state.strstart;
    let remaining = state.lookahead - (DEFLATE_MIN_MATCH - 1);
    do {
      state.ins_h = HASH(state, state.ins_h, state.window[position + DEFLATE_MIN_MATCH - 1]);
      state.prev[position & state.w_mask] = state.head[state.ins_h];
      state.head[state.ins_h] = position;
      position++;
    } while (--remaining);
    state.strstart = position;
    state.lookahead = DEFLATE_MIN_MATCH - 1;
    fill_window(state);
  }
  state.strstart += state.lookahead;
  state.block_start = state.strstart;
  state.insert = state.lookahead;
  state.lookahead = 0;
  state.match_length = state.prev_length = DEFLATE_MIN_MATCH - 1;
  state.match_available = 0;
  strm.next_in = next_in;
  strm.input = input;
  strm.avail_in = avail_in;
  state.wrap = wrap;
  return DEFLATE_Z_OK;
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
var deflateExports = {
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
var hasOwn = __name((object, key) => Object.prototype.hasOwnProperty.call(object, key), "_has");
var assignObjects = __name(function (target) {
  let sources = Array.prototype.slice.call(arguments, 1);
  for (; sources.length;) {
    let source = sources.shift();
    if (source) {
      if (typeof source != "object") throw new TypeError(source + "must be non-object");
      for (let key in source)
        if (hasOwn(source, key)) {
          target[key] = source[key];
        }
    }
  }
  return target;
}, "assign");
var flattenChunks = __name((chunks) => {
  let totalLength = 0;
  for (let i = 0, length = chunks.length; i < length; i++) totalLength += chunks[i].length;
  let uint8Array = new Uint8Array(totalLength);
  for (let i = 0, offset = 0, length = chunks.length; i < length; i++) {
    let chunk = chunks[i];
    uint8Array.set(chunk, offset);
    offset += chunk.length;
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
var string2buf = __name((string) => {
  if (typeof TextEncoder == "function" && TextEncoder.prototype.encode) return new TextEncoder().encode(string);
  let buffer;
  let codePoint;
  let lowSurrogate;
  let index;
  let outIndex;
  let length = string.length;
  let byteLength = 0;
  for (index = 0; index < length; index++) {
    codePoint = string.charCodeAt(index);
    if ((codePoint & 64512) === 55296 && index + 1 < length) {
      lowSurrogate = string.charCodeAt(index + 1);
      if ((lowSurrogate & 64512) === 56320) {
        codePoint = 65536 + ((codePoint - 55296) << 10) + (lowSurrogate - 56320);
        index++;
      }
    }
    byteLength += codePoint < 128 ? 1 : codePoint < 2048 ? 2 : codePoint < 65536 ? 3 : 4;
  }
  for (buffer = new Uint8Array(byteLength), outIndex = 0, index = 0; outIndex < byteLength; index++) {
    codePoint = string.charCodeAt(index);
    if ((codePoint & 64512) === 55296 && index + 1 < length) {
      lowSurrogate = string.charCodeAt(index + 1);
      if ((lowSurrogate & 64512) === 56320) {
        codePoint = 65536 + ((codePoint - 55296) << 10) + (lowSurrogate - 56320);
        index++;
      }
    }
    if (codePoint < 128) {
      buffer[outIndex++] = codePoint;
    } else {
      if (codePoint < 2048) {
        buffer[outIndex++] = 192 | (codePoint >>> 6);
        buffer[outIndex++] = 128 | (codePoint & 63);
      } else {
        if (codePoint < 65536) {
          buffer[outIndex++] = 224 | (codePoint >>> 12);
          buffer[outIndex++] = 128 | ((codePoint >>> 6) & 63);
          buffer[outIndex++] = 128 | (codePoint & 63);
        } else {
          buffer[outIndex++] = 240 | (codePoint >>> 18);
          buffer[outIndex++] = 128 | ((codePoint >>> 12) & 63);
          buffer[outIndex++] = 128 | ((codePoint >>> 6) & 63);
          buffer[outIndex++] = 128 | (codePoint & 63);
        }
      }
    }
  }
  return buffer;
}, "string2buf");
var buf2binstring = __name((buffer, length) => {
  if (length < 65534 && buffer.subarray && strApplyUint8ArrayOk)
    return String.fromCharCode.apply(null, buffer.length === length ? buffer : buffer.subarray(0, length));
  let result = "";
  for (let index = 0; index < length; index++) result += String.fromCharCode(buffer[index]);
  return result;
}, "buf2binstring");
var buf2string = __name((buffer, maxLength) => {
  let length = maxLength || buffer.length;
  if (typeof TextDecoder == "function" && TextDecoder.prototype.decode)
    return new TextDecoder().decode(buffer.subarray(0, maxLength));
  let position;
  let outIndex;
  let codePoints = new Array(length * 2);
  for (outIndex = 0, position = 0; position < length;) {
    let codePoint = buffer[position++];
    if (codePoint < 128) {
      codePoints[outIndex++] = codePoint;
      continue;
    }
    let sequenceLength = utf8Len[codePoint];
    if (sequenceLength > 4) {
      codePoints[outIndex++] = 65533;
      position += sequenceLength - 1;
      continue;
    }
    for (
      codePoint &= sequenceLength === 2 ? 31 : sequenceLength === 3 ? 15 : 7;
      sequenceLength > 1 && position < length;
    ) {
      codePoint = (codePoint << 6) | (buffer[position++] & 63);
      sequenceLength--;
    }
    if (sequenceLength > 1) {
      codePoints[outIndex++] = 65533;
      continue;
    }
    if (codePoint < 65536) {
      codePoints[outIndex++] = codePoint;
    } else {
      codePoint -= 65536;
      codePoints[outIndex++] = 55296 | ((codePoint >> 10) & 1023);
      codePoints[outIndex++] = 56320 | (codePoint & 1023);
    }
  }
  return buf2binstring(codePoints, outIndex);
}, "buf2string");
var utf8border = __name((buffer, maxLength) => {
  maxLength = maxLength || buffer.length;
  if (maxLength > buffer.length) {
    maxLength = buffer.length;
  }
  let position = maxLength - 1;
  for (; position >= 0 && (buffer[position] & 192) === 128;) position--;
  return position < 0 || position === 0
    ? maxLength
    : position + utf8Len[buffer[position]] > maxLength
      ? position
      : maxLength;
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
