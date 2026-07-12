import type { VersionDiff } from '$lib/types';
import { versionDiff, versions } from './mock';

export async function listVersions() {
  return versions;
}

export async function getVersionDiff(): Promise<VersionDiff> {
  return versionDiff;
}
