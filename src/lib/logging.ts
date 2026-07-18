function format(level: string, msg: string): string {
  return `[${level}] ${msg}\n`
}

function isDebug(): boolean {
  return process.env.AAA_DEBUG === '1'
}

export const log = {
  info(msg: string) {
    process.stderr.write(format('INFO', msg))
  },
  warn(msg: string) {
    process.stderr.write(format('WARN', msg))
  },
  error(msg: string) {
    process.stderr.write(format('ERROR', msg))
  },
  debug(msg: string) {
    if (isDebug()) {
      process.stderr.write(format('DEBUG', msg))
    }
  },
}
