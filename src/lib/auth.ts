import { log } from './logging'

const PASSWORD_REGEX = /password\s+(\S+)/i

export async function resolveAuth(
  provider: string,
  envVar: string,
  gpgFile?: string,
): Promise<string> {
  log.debug(`resolveAuth: provider=${provider} envVar=${envVar} gpgFile=${gpgFile ?? '(none)'}`)

  const envValue = process.env[envVar]
  if (envValue !== undefined && envValue !== '') {
    log.debug(`resolveAuth: using env var ${envVar}`)
    return envValue
  }

  const gpgFileExists = gpgFile !== undefined && gpgFile !== '' ? await Bun.file(gpgFile).exists() : false

  if (!gpgFileExists || !gpgFile) {
    log.debug(`resolveAuth: gpg file does not exist: ${gpgFile}`)
    log.error(`No auth found for ${provider}: gpg file missing`)
    throw new Error(`No auth found for ${provider}`)
  }

  const resolvedGpg = gpgFile
  log.debug(`resolveAuth: decrypting ${resolvedGpg} with gpg`)
  const proc = Bun.spawnSync(['gpg', '--decrypt', resolvedGpg], {
    stdout: 'pipe',
    stderr: 'pipe',
  })

  if (proc.exitCode !== 0) {
    const stderr = proc.stdout?.toString() ?? ''
    log.error(`gpg decrypt failed for ${provider}: ${stderr}`)
    throw new Error(`No auth found for ${provider}`)
  }

  const stdoutBytes = proc.stdout
  const stdout = stdoutBytes ? new TextDecoder().decode(stdoutBytes) : ''
  const lines = stdout.split('\n').filter((line) => line.includes(provider))
  log.debug(`resolveAuth: found ${lines.length} matching line(s) for ${provider}`)

  for (const line of lines) {
    const match = PASSWORD_REGEX.exec(line)
    if (match && match[1] !== undefined) {
      log.debug(`resolveAuth: extracted password from gpg output`)
      return match[1]
    }
  }

  log.error(`No auth found for ${provider}: no password in gpg output`)
  throw new Error(`No auth found for ${provider}`)
}