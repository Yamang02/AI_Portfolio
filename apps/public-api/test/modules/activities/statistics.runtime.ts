import assert from 'node:assert/strict';
import {
  normalizeManagedAssetUrl,
  sanitizeManagedMarkdown,
} from '../../../src/shared/application/markdown';
import { mapTeachingPerformance } from '../../../src/modules/activities/shared/activity-mappers';

async function run(): Promise<void> {
  const countZero = mapTeachingPerformance(0, null);
  assert.equal(countZero.count, 0);
  assert.equal('hours' in countZero, false);

  const hoursZero = mapTeachingPerformance(null, 0);
  assert.equal('count' in hoursZero, false);
  assert.equal(hoursZero.hours, 0);

  const approvedUrl = 'https://res.cloudinary.com/managed-tenant/image/upload/public.webp';
  const blockedUrl = 'https://res.cloudinary.com/managed-tenant/image/upload/private.webp';
  const otherOwnerUrl = 'https://res.cloudinary.com/managed-tenant/image/upload/other-owner.webp';
  const otherTenantUrl = 'https://res.cloudinary.com/external-tenant/image/upload/external.webp';
  const references = [
    { ownerId: 1, source: 'markdown', isPublic: true, assetState: 'active', deliverable: true, url: approvedUrl },
    { ownerId: 1, source: 'markdown', isPublic: true, assetState: 'inactive', deliverable: true, url: blockedUrl },
    { ownerId: 2, source: 'markdown', isPublic: true, assetState: 'active', deliverable: true, url: otherOwnerUrl },
  ];
  const ownerAllowlist = new Set(references
    .filter((reference) => reference.ownerId === 1
      && reference.source === 'markdown'
      && reference.isPublic
      && reference.assetState === 'active'
      && reference.deliverable)
    .map((reference) => normalizeManagedAssetUrl(reference.url)));
  const markdown = [
    `[approved](${approvedUrl})`,
    `[blocked](${blockedUrl})`,
    `[other-owner](${otherOwnerUrl})`,
    `[external](${otherTenantUrl})`,
  ].join(' ');
  const safeMarkdown = sanitizeManagedMarkdown(markdown, {
    allowedUrls: ownerAllowlist,
    managedCloudName: 'managed-tenant',
  });
  assert.ok(safeMarkdown?.includes(approvedUrl));
  assert.ok(!safeMarkdown?.includes(blockedUrl));
  assert.ok(!safeMarkdown?.includes(otherOwnerUrl));
  assert.ok(safeMarkdown?.includes(otherTenantUrl));
  process.stdout.write('ACTIVITIES_STATISTICS_OK\n');
}

void run().catch((error: unknown) => {
  const message = error instanceof Error
    ? `${error.name}: ${error.message}\n`
    : 'Unknown activity statistics unit failure.\n';
  process.stderr.write(message);
  process.exitCode = 1;
});
