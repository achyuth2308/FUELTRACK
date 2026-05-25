const fs = require('fs');
const path = require('path');

function resolveLogDir() {
  const cwd = process.cwd();
  const folder = path.basename(cwd);

  const candidates =
    folder === 'backend' || folder === 'tcp-server'
      ? [path.resolve(cwd, '../logs'), path.resolve(cwd, 'logs')]
      : [path.resolve(cwd, 'logs')];

  for (const dir of candidates) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      return dir;
    } catch (error) {
      // try next candidate
    }
  }

  return cwd;
}

const logDir = resolveLogDir();
const apiLogPath = path.join(logDir, 'api.log');
const errorLogPath = path.join(logDir, 'error.log');

function write(filePath, level, message, meta = {}) {
  const line = `${new Date().toISOString()} [${level}] ${message} ${JSON.stringify(meta)}\n`;
  try {
    fs.appendFileSync(filePath, line);
  } catch (error) {
    console.error('Failed to write log file', error.message);
  }
}

module.exports = {
  info(message, meta) {
    console.log(`[INFO] ${message}`, meta || '');
    write(apiLogPath, 'INFO', message, meta);
  },
  error(message, meta) {
    console.error(`[ERROR] ${message}`, meta || '');
    write(errorLogPath, 'ERROR', message, meta);
  }
};