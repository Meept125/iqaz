const { nanoid } = require('nanoid');

/** Prefixed unique id, e.g. id('usr') -> "usr_V1StGXR8_Z5jdHi6B". */
function id(prefix) {
  return `${prefix}_${nanoid(16)}`;
}

module.exports = { id };
