import { describe, it, expect } from 'vitest';
import {
  canEditContent,
  canPublishContent,
  canUnpublishContent,
  canViewContent,
} from '../get-permissions';
import { createPermissions } from '@/test-utils/factories/permissions';
import { permission, role } from '@/shared/constants';

describe('canViewContent', () => {
  it('returns true when VIEW_CONTENT is in the permissions array', () => {
    expect(canViewContent(createPermissions())).toBe(true);
  });

  it('returns false when VIEW_CONTENT is absent', () => {
    expect(canViewContent(createPermissions({ permissions: [] }))).toBe(false);
  });
});

describe('canEditContent', () => {
  it('returns true for Owner (has EDIT_METADATA)', () => {
    expect(canEditContent(createPermissions({ role: role.Owner }))).toBe(true);
  });

  it('returns true for Editor (has EDIT_METADATA)', () => {
    expect(
      canEditContent(
        createPermissions({
          role: role.Editor,
          permissions: [permission.ViewContent, permission.EditMetadata],
        }),
      ),
    ).toBe(true);
  });

  it('returns false for Viewer (no EDIT_METADATA)', () => {
    expect(
      canEditContent(
        createPermissions({
          role: role.Viewer,
          permissions: [permission.ViewContent],
        }),
      ),
    ).toBe(false);
  });
});

describe('canPublishContent', () => {
  it('returns true for Owner (has PUBLISH)', () => {
    expect(canPublishContent(createPermissions({ role: role.Owner }))).toBe(true);
  });

  it('returns false for Editor (no PUBLISH)', () => {
    expect(
      canPublishContent(
        createPermissions({
          role: role.Editor,
          permissions: [permission.ViewContent, permission.EditMetadata],
        }),
      ),
    ).toBe(false);
  });

  it('returns false for Viewer (no PUBLISH)', () => {
    expect(
      canPublishContent(
        createPermissions({
          role: role.Viewer,
          permissions: [permission.ViewContent],
        }),
      ),
    ).toBe(false);
  });
});

describe('canUnpublishContent', () => {
  it('returns true for Owner (has UNPUBLISH)', () => {
    expect(canUnpublishContent(createPermissions({ role: role.Owner }))).toBe(true);
  });

  it('returns false for Editor (no UNPUBLISH)', () => {
    expect(
      canUnpublishContent(
        createPermissions({
          role: role.Editor,
          permissions: [permission.ViewContent, permission.EditMetadata],
        }),
      ),
    ).toBe(false);
  });
});
