'use strict';
// built by Emerge from quality-stream.eg (EMB1) — edit the .eg, not this file
const { createRuntime } = require('../_emerge/lang/runtime.js');
module.exports = require('./quality-stream.eg.js')(createRuntime({ file: 'quality-stream.eg', loadModule: (abs, r) => require(abs.replace(/\.eg$/, '.js'))(r) }));
