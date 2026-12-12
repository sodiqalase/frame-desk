export const APP_NAME = 'FrameDesk'

export const WORKSPACE_ALPHA_ID = 'workspace-alpha' as const
export const WORKSPACE_BETA_ID = 'workspace-beta' as const

export const role = {
  Owner: 'OWNER',
  Editor: 'EDITOR',
  Viewer: 'VIEWER',
} as const
export type Role = (typeof role)[keyof typeof role]

export const permission = {
  ViewContent: 'VIEW_CONTENT',
  EditMetadata: 'EDIT_METADATA',
  Publish: 'PUBLISH',
  Unpublish: 'UNPUBLISH',
} as const
export type Permission = (typeof permission)[keyof typeof permission]

export const rolePermissions: Record<Role, readonly Permission[]> = {
  [role.Owner]: [
    permission.ViewContent,
    permission.EditMetadata,
    permission.Publish,
    permission.Unpublish,
  ],
  [role.Editor]: [permission.ViewContent, permission.EditMetadata],
  [role.Viewer]: [permission.ViewContent],
}

export const roleLabels: Record<Role, string> = {
  [role.Owner]: 'Owner',
  [role.Editor]: 'Editor',
  [role.Viewer]: 'Viewer',
}
