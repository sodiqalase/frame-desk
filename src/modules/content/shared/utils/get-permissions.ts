import { permission } from '@/shared/constants';
import type { Permissions } from '@/shared/types';

export const canViewContent = (permissions: Permissions): boolean =>
  permissions.permissions.includes(permission.ViewContent);

export const canEditContent = (permissions: Permissions): boolean =>
  permissions.permissions.includes(permission.EditMetadata);

export const canPublishContent = (permissions: Permissions): boolean =>
  permissions.permissions.includes(permission.Publish);

export const canUnpublishContent = (permissions: Permissions): boolean =>
  permissions.permissions.includes(permission.Unpublish);
