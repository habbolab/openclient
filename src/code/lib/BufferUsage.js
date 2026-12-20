var BufferUsage;
var initBufferUsage = __esm(() => {
  "use strict";

  BufferUsage = ((bufferUsage) => {
    bufferUsage[(bufferUsage.MAP_READ = 1)] = "MAP_READ";
    bufferUsage[(bufferUsage.MAP_WRITE = 2)] = "MAP_WRITE";
    bufferUsage[(bufferUsage.COPY_SRC = 4)] = "COPY_SRC";
    bufferUsage[(bufferUsage.COPY_DST = 8)] = "COPY_DST";
    bufferUsage[(bufferUsage.INDEX = 16)] = "INDEX";
    bufferUsage[(bufferUsage.VERTEX = 32)] = "VERTEX";
    bufferUsage[(bufferUsage.UNIFORM = 64)] = "UNIFORM";
    bufferUsage[(bufferUsage.STORAGE = 128)] = "STORAGE";
    bufferUsage[(bufferUsage.INDIRECT = 256)] = "INDIRECT";
    bufferUsage[(bufferUsage.QUERY_RESOLVE = 512)] = "QUERY_RESOLVE";
    bufferUsage[(bufferUsage.STATIC = 1024)] = "STATIC";
    return bufferUsage;
  })(BufferUsage || {});
});
