'use strict';
const fs = require('fs');
const path = require('path');
const { getUserDataPath } = require('./paths');

const MAX_BYTES = 5 * 1024 * 1024; // 5MB rotation

function logPath() {
  return path.join(getUserDataPath(), 'error.log');
}

function rotateIfNeeded() {
  const p = logPath();
  if (fs.existsSync(p) && fs.statSync(p).size > MAX_BYTES) {
    fs.renameSync(p, p + '.old');
  }
}

function log(source, message) {
  rotateIfNeeded();
  const line = `[${new Date().toISOString()}] [${source}] ${message}\n`;
  fs.appendFileSync(logPath(), line);
  console.error(line.trim());
}

function readTail(n = 50) {
  const p = logPath();
  if (!fs.existsSync(p)) return '';
  const lines = fs.readFileSync(p, 'utf8').split('\n').filter(Boolean);
  return lines.slice(-n).join('\n');
}

function clear() {
  const p = logPath();
  if (fs.existsSync(p)) fs.writeFileSync(p, '');
}

module.exports = { log, readTail, clear, logPath };
