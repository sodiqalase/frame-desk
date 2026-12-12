// Capability helpers — derive action permissions from a Permissions object.
// Pure functions: no React, no side-effects. Safe to call anywhere.
//
// Use these helpers instead of inspecting `permissions.permissions` directly —
// they provide a stable, readable API that is decoupled from the storage shape.

import { permission } from '@/shared/constants';
import type { Permissions } from '@/shared/types';

/** True when the user may view content in this workspace. */
export const canViewContent = (permissions: Permissions): boolean =>
  permissions.permissions.includes(permission.ViewContent);

/** True when the user may edit content metadata (title, type, visibility). */
export const canEditContent = (permissions: Permissions): boolean =>
  permissions.permissions.includes(permission.EditMetadata);

/** True when the user may publish a draft item. */
export const canPublishContent = (permissions: Permissions): boolean =>
  permissions.permissions.includes(permission.Publish);

/** True when the user may unpublish a live item. */
export const canUnpublishContent = (permissions: Permissions): boolean =>
  permissions.permissions.includes(permission.Unpublish);
