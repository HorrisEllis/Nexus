'use strict';
const fs = require('fs');
const path = require('path');
const { getUserDataPath } = require('./paths');

const defaults = {
  contractEnginePort: 7940,
  ollamaHost: '127.0.0.1',
  ollamaPort: 11434,
  ollamaModel: 'llama3',
};

function configPath() {
  return path.join(getUserDataPath(), 'config.json');
}

function ensureConfigFile() {
  const p = configPath();
  if (!fs.existsSync(p)) fs.writeFileSync(p, JSON.stringify(defaults, null, 2));
  return p;
}

function loadConfig() {
  ensureConfigFile();
  try {
    return { ...defaults, ...JSON.parse(fs.readFileSync(configPath(), 'utf8')) };
  } catch {
    return { ...defaults };
  }
}

function saveConfig(cfg) {
  fs.writeFileSync(configPath(), JSON.stringify(cfg, null, 2));
  return cfg;
}

function get(key) {
  return loadConfig()[key];
}

function set(key, value) {
  const cfg = loadConfig();
  cfg[key] = value;
  return saveConfig(cfg);
}

module.exports = { ensureConfigFile, loadConfig, saveConfig, get, set, defaults };
