export function readEnvironmentVariable(name: string): string | undefined {
  return process.env[name];
}
