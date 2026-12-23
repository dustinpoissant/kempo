# Kempo Server SDK

The Kempo Server SDK provides a comprehensive set of utilities for building extensions and backend logic. All utilities follow a consistent pattern: they accept pure data parameters and return a tuple of `[error, result]`.

## Error Handling Pattern

All SDK functions use the structured error tuple pattern:

```javascript
const [error, result] = await functionName(params);

if(error){
  // Handle error: error has { code, msg }
  console.error(`Error (${error.code}): ${error.msg}`);
  return;
}

// Use result
```

**Pattern:**
- Success: `[null, data]`
- Failure: `[{ code: 400, msg: 'Error message' }, null]`

The error `code` is always an HTTP-compatible status code (400, 401, 403, 404, 409, 500).

## Database

Access the raw database connection and schema:

```javascript
import { db, schema } from 'kempo/server/sdk.js';
```

- **`db`** — Drizzle ORM database connection. Use for custom queries.
- **`schema`** — All exported tables from `server/db/schema.js`.

### Example

```javascript
import { db, schema } from 'kempo/server/sdk.js';
import { eq } from 'drizzle-orm';

const user = await db.select().from(schema.user).where(eq(schema.user.id, userId));
```

## Auth

User authentication and session management.

### `changePassword({ token, currentPassword, newPassword })`

Change the current user's password.

```javascript
import { changePassword } from 'kempo/server/sdk.js';

const [error, result] = await changePassword({
  token: 'session_token_here',
  currentPassword: 'old_pass',
  newPassword: 'new_pass'
});
```

### `getSession({ token })`

Retrieve session and user info from a session token.

```javascript
import { getSession } from 'kempo/server/sdk.js';

const [error, sessionData] = await getSession({ token });
if(!error) {
  console.log(sessionData.user); // { id, email, name, ... }
}
```

### `loginEmail({ email, password })`

Log in with email and password. Returns session token.

```javascript
import { loginEmail } from 'kempo/server/sdk.js';

const [error, session] = await loginEmail({
  email: 'user@example.com',
  password: 'password123'
});
// session has: { token, user: { id, email, name, ... } }
```

### `logout({ token })`

Log out and invalidate the session token.

```javascript
import { logout } from 'kempo/server/sdk.js';

const [error, result] = await logout({ token });
```

### `registerEmail({ email, password, name })`

Register a new user with email and password. Returns session token.

```javascript
import { registerEmail } from 'kempo/server/sdk.js';

const [error, session] = await registerEmail({
  email: 'user@example.com',
  password: 'password123',
  name: 'John Doe'
});
```

### `requestPasswordReset({ email, subject, template })`

Request a password reset link (sends email).

```javascript
import { requestPasswordReset } from 'kempo/server/sdk.js';

const [error] = await requestPasswordReset({
  email: 'user@example.com'
});
```

`subject` and `template` (a name for `sendEmailFromTemplate`, including an extension's `'owner/name'`) replace the default wording while keeping the same link. The template receives `name` and `resetLink`. An extension that creates an account for someone at checkout uses this, with `createUser({ name, email })` (which generates a password nobody knows), to email them a link to set their own.

### `resetPassword({ token, newPassword })`

Complete a password reset with a reset token.

```javascript
import { resetPassword } from 'kempo/server/sdk.js';

const [error] = await resetPassword({
  token: 'reset_token_from_email',
  newPassword: 'new_password'
});
```

### `sendVerificationEmail({ token })`

Send a verification email to the current user.

```javascript
import { sendVerificationEmail } from 'kempo/server/sdk.js';

const [error] = await sendVerificationEmail({ token });
```

### `verifyEmail({ token })`

Verify an email with a verification token from email.

```javascript
import { verifyEmail } from 'kempo/server/sdk.js';

const [error] = await verifyEmail({
  token: 'verification_token_from_email'
});
```

## Users

User CRUD operations.

### `createUser({ email, password, name })`

Create a new user.

```javascript
import { createUser } from 'kempo/server/sdk.js';

const [error, user] = await createUser({
  email: 'user@example.com',
  password: 'password123',
  name: 'John Doe'
});
```

### `getUserById(id)`

Get a user by ID.

```javascript
import { getUserById } from 'kempo/server/sdk.js';

const [error, user] = await getUserById('user_id');
```

### `getUserByEmail(email)`

Get a user by email address.

```javascript
import { getUserByEmail } from 'kempo/server/sdk.js';

const [error, user] = await getUserByEmail('user@example.com');
```

### `getUsers({ q, limit, offset })`

List users, newest first. `q` matches part of the name or email, case-insensitively.

```javascript
import { getUsers } from 'kempo/server/sdk.js';

const [error, users] = await getUsers({ q: 'alex', limit: 25, offset: 0 });
```

### `findUsersByEmail(email)`

Find users matching an email pattern.

```javascript
import { findUsersByEmail } from 'kempo/server/sdk.js';

const [error, users] = await findUsersByEmail('example.com');
```

### `findUsersByName(name)`

Find users matching a name pattern.

```javascript
import { findUsersByName } from 'kempo/server/sdk.js';

const [error, users] = await findUsersByName('John');
```

### `searchUsers({ query, limit })`

Search users by email or name.

```javascript
import { searchUsers } from 'kempo/server/sdk.js';

const [error, users] = await searchUsers({
  query: 'john',
  limit: 10
});
```

### `updateUser(id, { email, password, name })`

Update a user's details.

```javascript
import { updateUser } from 'kempo/server/sdk.js';

const [error, user] = await updateUser('user_id', {
  name: 'New Name'
});
```

### `deleteUser(id)`

Delete a user.

```javascript
import { deleteUser } from 'kempo/server/sdk.js';

const [error] = await deleteUser('user_id');
```

## Sessions

Session management.

### `createSession({ userId, expiresAt })`

Create a new session for a user.

```javascript
import { createSession } from 'kempo/server/sdk.js';

const [error, session] = await createSession({
  userId: 'user_id',
  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
});
```

### `getSessionByToken(token)`

Get session data by token.

```javascript
import { getSessionByToken } from 'kempo/server/sdk.js';

const [error, session] = await getSessionByToken('token');
```

### `getSessionById(id)`

Get session by ID.

```javascript
import { getSessionById } from 'kempo/server/sdk.js';

const [error, session] = await getSessionById('session_id');
```

### `getSessions()`

List all active sessions.

```javascript
import { getSessions } from 'kempo/server/sdk.js';

const [error, sessions] = await getSessions();
```

### `getUserSessions(userId)`

List all sessions for a specific user.

```javascript
import { getUserSessions } from 'kempo/server/sdk.js';

const [error, sessions] = await getUserSessions('user_id');
```

### `deleteSession(token)`

Delete a session by token.

```javascript
import { deleteSession } from 'kempo/server/sdk.js';

const [error] = await deleteSession('token');
```

### `deleteUserSessions(userId)`

Delete all sessions for a user.

```javascript
import { deleteUserSessions } from 'kempo/server/sdk.js';

const [error] = await deleteUserSessions('user_id');
```

### `deleteExpiredUserSessions(userId)`

Delete expired sessions for a user.

```javascript
import { deleteExpiredUserSessions } from 'kempo/server/sdk.js';

const [error] = await deleteExpiredUserSessions('user_id');
```

## Permissions

User permission management.

### `getUserPermissions(userId)`

Get all permissions for a user.

```javascript
import { getUserPermissions } from 'kempo/server/sdk.js';

const [error, permissions] = await getUserPermissions('user_id');
```

### `getGuestPermissions({ restricted })` / `guestHasPermission(permissionName, { restricted })`

The permissions every guest holds: those of the `system:Guests` group (see [Guest sessions](../guests.md#permissions-for-guests)). A guest is a session, not a person, so there is no id to pass; the HTTP layer decides the visitor is a guest (`request.guest`) and then asks. `getGuestPermissions()` returns `[null, ['name', ...]]`; `guestHasPermission(name)` returns `[null, true|false]`, or a `400` when the name is missing. Pass `restricted: request.restricted`: a restricted guest has no permissions at all.

```javascript
import { guestHasPermission } from 'kempo/server/sdk.js';

if(!userId && request.guest){
  const [, allowed] = await guestHasPermission('my-ext:thing:use');
  if(!allowed) return response.status(403).json({ error: 'Not allowed' });
}
```

`addUserToGroup` refuses `system:Guests` with a `400`: logged-in people are never members of it.

### `userHasPermission(userId, permissionName)`

Check if a user has a specific permission.

```javascript
import { userHasPermission } from 'kempo/server/sdk.js';

const [error, hasPermission] = await userHasPermission('user_id', 'blog:posts:create');
if(!error && hasPermission){
  // User has permission
}
```

### `userHasAllPermissions(userId, permissionNames)`

Check if a user has all specified permissions.

```javascript
import { userHasAllPermissions } from 'kempo/server/sdk.js';

const [error, hasAll] = await userHasAllPermissions('user_id', [
  'blog:posts:create',
  'blog:posts:delete'
]);
```

### `userHasSomePermissions(userId, permissionNames)`

Check if a user has at least one of the specified permissions.

```javascript
import { userHasSomePermissions } from 'kempo/server/sdk.js';

const [error, hasSome] = await userHasSomePermissions('user_id', [
  'blog:posts:edit',
  'blog:posts:admin'
]);
```

### `currentUserHasPermission(token, permissionName)`

Check if the current user (by session token) has a permission.

```javascript
import { currentUserHasPermission } from 'kempo/server/sdk.js';

const [error, hasPermission] = await currentUserHasPermission(token, 'blog:posts:create');
```

### `currentUserHasAllPermissions(token, permissionNames)`

Check if current user has all specified permissions.

```javascript
import { currentUserHasAllPermissions } from 'kempo/server/sdk.js';

const [error, hasAll] = await currentUserHasAllPermissions(token, [
  'blog:posts:create',
  'blog:posts:delete'
]);
```

### `currentUserHasSomePermissions(token, permissionNames)`

Check if current user has at least one of the specified permissions.

```javascript
import { currentUserHasSomePermissions } from 'kempo/server/sdk.js';

const [error, hasSome] = await currentUserHasSomePermissions(token, [
  'blog:posts:edit',
  'blog:posts:admin'
]);
```

### `createPermission({ name, description })`

Create a new permission.

```javascript
import { createPermission } from 'kempo/server/sdk.js';

const [error, permission] = await createPermission({
  name: 'blog:posts:create',
  description: 'Create blog posts'
});
```

### `deletePermission(name)`

Delete a permission.

```javascript
import { deletePermission } from 'kempo/server/sdk.js';

const [error] = await deletePermission('blog:posts:create');
```

### `updatePermission(name, { description })`

Update a permission's metadata.

```javascript
import { updatePermission } from 'kempo/server/sdk.js';

const [error, permission] = await updatePermission('blog:posts:create', {
  description: 'Updated description'
});
```

### `getAllPermissions({ q, limit, offset, owner })`

List permissions. `q` matches part of the name or description, case-insensitively.

```javascript
import { getAllPermissions } from 'kempo/server/sdk.js';

const [error, permissions] = await getAllPermissions({ q: 'posts', limit: 25, offset: 0 });
```

### `getUserPermission(userId, permissionName)`

Get metadata for a specific user permission.

```javascript
import { getUserPermission } from 'kempo/server/sdk.js';

const [error, permission] = await getUserPermission('user_id', 'blog:posts:create');
```

### `getPermissionsForGroups(groupIds)`

Get permissions assigned to specific groups.

```javascript
import { getPermissionsForGroups } from 'kempo/server/sdk.js';

const [error, permissions] = await getPermissionsForGroups(['group1', 'group2']);
```

### `getUserGroups(userId)`

Get all groups a user belongs to.

```javascript
import { getUserGroups } from 'kempo/server/sdk.js';

const [error, groups] = await getUserGroups('user_id');
```

## Groups

User group management.

### `createGroup({ name, description })`

Create a new group.

```javascript
import { createGroup } from 'kempo/server/sdk.js';

const [error, group] = await createGroup({
  name: 'blog:Authors',
  description: 'Blog post authors'
});
```

### `getGroup(id)`

Get a group by ID.

```javascript
import { getGroup } from 'kempo/server/sdk.js';

const [error, group] = await getGroup('group_id');
```

### `listGroups({ q, limit, offset, owner })`

List groups. `q` matches part of the name or description, case-insensitively.

```javascript
import { listGroups } from 'kempo/server/sdk.js';

const [error, groups] = await listGroups({ q: 'editor', limit: 25, offset: 0 });
```

### `updateGroup(id, { name, description })`

Update a group.

```javascript
import { updateGroup } from 'kempo/server/sdk.js';

const [error, group] = await updateGroup('group_id', {
  description: 'New description'
});
```

### `deleteGroup(id)`

Delete a group.

```javascript
import { deleteGroup } from 'kempo/server/sdk.js';

const [error] = await deleteGroup('group_id');
```

### `addUserToGroup(userId, groupId)`

Add a user to a group.

```javascript
import { addUserToGroup } from 'kempo/server/sdk.js';

const [error] = await addUserToGroup('user_id', 'group_id');
```

### `removeUserFromGroup(userId, groupId)`

Remove a user from a group.

```javascript
import { removeUserFromGroup } from 'kempo/server/sdk.js';

const [error] = await removeUserFromGroup('user_id', 'group_id');
```

### `getGroupMembers(groupId)`

Get all users in a group.

```javascript
import { getGroupMembers } from 'kempo/server/sdk.js';

const [error, members] = await getGroupMembers('group_id');
```

## Settings

System and extension settings.

### `getSetting(owner, name, defaultValue)`

Get a setting value by owner and name.

```javascript
import { getSetting } from 'kempo/server/sdk.js';

const [, postsPerPage] = await getSetting('blog', 'posts_per_page', 10);
const [, commentsEnabled] = await getSetting('blog', 'allow_comments', true);
```

Returns `[null, value]` like everything else here, with the value converted to the setting's declared type. `defaultValue` is returned as the value when the setting does not exist. (An earlier version of this page said it returned the value directly; it never did, and code written that way gets the tuple.)

### `setSetting(owner, name, value, type, isPublic, description)`

Set a setting value. The arguments are positional.

```javascript
import { setSetting } from 'kempo/server/sdk.js';

const [error] = await setSetting('blog', 'posts_per_page', 20, 'number', false, 'Posts per page');
```

### `listSettings()`

List all settings.

```javascript
import { listSettings } from 'kempo/server/sdk.js';

const [error, settings] = await listSettings();
```

### `getSettingsByOwner(owner)`

Get all settings for a specific owner.

```javascript
import { getSettingsByOwner } from 'kempo/server/sdk.js';

const [error, settings] = await getSettingsByOwner('blog');
```

### `getPublicSettings()`

Get all public settings (for frontend use).

```javascript
import { getPublicSettings } from 'kempo/server/sdk.js';

const [error, publicSettings] = await getPublicSettings();
```

### `getSettingWithMetadata(owner, name, defaultValue)`

Get a setting with its type and metadata.

```javascript
import { getSettingWithMetadata } from 'kempo/server/sdk.js';

const [error, setting] = await getSettingWithMetadata('blog', 'posts_per_page');
// setting: { name, value, type, owner, public, createdAt, updatedAt }
```

### `deleteSetting(owner, name)`

Delete a setting.

```javascript
import { deleteSetting } from 'kempo/server/sdk.js';

const [error] = await deleteSetting('blog', 'posts_per_page');
```

## Pages

Page management. All page objects returned by these utilities include:

- **Default metadata**: `name`, `title`, `owner`, `author`, `description`, `locked`, `createdAt`, `updatedAt`
- **`extraMetadata`**: An object containing any additional metadata keys set by extensions. Always present (empty `{}` if none).

### Reserved Metadata Keys

The following keys are reserved and cannot be used as `extraMetadata` keys: `owner`, `name`, `author`, `created`, `updated`, `locked`, `title`, `description`. Attempting to use them will return a `400` error.

### Page Locking

A page can be marked as `locked: true` to prevent editing outside of extension admin interfaces. Locked pages cannot be updated, deleted, moved, or disabled through the standard utils. Extensions that own a locked page can still modify it using `force: true` in `updatePage`, or manage the lock state via `setPageLocked`.

### `listPages({ rootDir, owner })`

List all pages in a directory, optionally filtered by owner. `q` matches part of the name, title, URL, description or author, case-insensitively.

```javascript
import { listPages } from 'kempo/server/sdk.js';

const [error, { pages, total }] = await listPages({
  rootDir: './pages',
  owner: 'custom' // optional
});
// Each page includes: { file, url, name, title, owner, locked, author, description, createdAt, updatedAt, extraMetadata }
```

### `getPage({ rootDir, file })`

Get a specific page by file path.

```javascript
import { getPage } from 'kempo/server/sdk.js';

const [error, page] = await getPage({
  rootDir: './pages',
  file: 'posts/index.page.html'
});
// page includes: { file, name, title, owner, locked, author, description, createdAt, updatedAt, extraMetadata, contents }
```

### `createPage({ rootDir, directory, name, template, author, owner, locked, extraMetadata })`

Create a new page file.

```javascript
import { createPage } from 'kempo/server/sdk.js';

const [error, page] = await createPage({
  rootDir: './pages',
  name: 'New Post',
  directory: 'blog',
  template: 'post',
  author: 'Jane',
  owner: 'my-extension', // optional, default 'custom' — mark the page as extension-owned
  locked: true, // optional, default false
  extraMetadata: { category: 'news', status: 'draft' } // optional
});
```

### `updatePage({ rootDir, file, name, title, description, author, template, contents, extraMetadata, force })`

Update a page. Pass `extraMetadata` to merge new keys into existing extra metadata without overwriting fields set by other extensions. Pass `force: true` to update a locked page (for extensions that own the page).

```javascript
import { updatePage } from 'kempo/server/sdk.js';

const [error, result] = await updatePage({
  rootDir: './pages',
  file: 'blog/my-post.page.html',
  extraMetadata: { category: 'tutorials', status: 'published' }
});

// Force-update a locked page (extension use only):
const [error, result] = await updatePage({
  rootDir: './pages',
  file: 'blog/my-post.page.html',
  extraMetadata: { status: 'archived' },
  force: true
});
```

### `setPageLocked({ rootDir, file, locked })`

Set or clear the locked status of a page. Extensions use this to take ownership of pages and prevent editing through the standard admin interface.

```javascript
import { setPageLocked } from 'kempo/server/sdk.js';

// Lock a page
const [error] = await setPageLocked({ rootDir: './pages', file: 'blog/post.page.html', locked: true });

// Unlock a page
const [error] = await setPageLocked({ rootDir: './pages', file: 'blog/post.page.html', locked: false });
```

### `searchByMetadata({ rootDir, query })`

Search pages by `extraMetadata` key/value pairs. All keys in `query` must match exactly. Note that this scans all page files — for extensions with large datasets (thousands of pages), consider maintaining a database table instead.

```javascript
import { searchByMetadata } from 'kempo/server/sdk.js';

const [error, { pages, total }] = await searchByMetadata({
  rootDir: './pages',
  query: { category: 'tutorials', status: 'published' }
});
```

### `deletePage({ rootDir, files })`

Delete one or more pages. Locked pages cannot be deleted.

```javascript
import { deletePage } from 'kempo/server/sdk.js';

const [error] = await deletePage({
  rootDir: './pages',
  files: ['posts/old.page.html']
});
```

### `disablePage({ rootDir, file })`

Disable a page (rename to `.page-disabled.html`).

```javascript
import { disablePage } from 'kempo/server/sdk.js';

const [error, page] = await disablePage({
  rootDir: './pages',
  file: 'posts/draft.page.html'
});
```

### `enablePage({ rootDir, file })`

Enable a disabled page (rename from `.page-disabled.html`).

```javascript
import { enablePage } from 'kempo/server/sdk.js';

const [error, page] = await enablePage({
  rootDir: './pages',
  file: 'posts/draft.page-disabled.html'
});
```

### `movePage({ rootDir, from, to })`

Move or rename a page. Locked pages cannot be moved.

```javascript
import { movePage } from 'kempo/server/sdk.js';

const [error, page] = await movePage({
  rootDir: './pages',
  from: 'old-path/page.page.html',
  to: 'new-path/page.page.html'
});
```

### `listDirectories(rootDir)`

List all directories in a page root.

```javascript
import { listDirectories } from 'kempo/server/sdk.js';

const [error, dirs] = await listDirectories('./pages');
```

### `listTemplates(rootDir)`

List all template files in a directory.

```javascript
import { listTemplates } from 'kempo/server/sdk.js';

const [error, templates] = await listTemplates('./pages');
```

## Templates

Template file management. All template objects include:

- **Default metadata**: `name`, `title`, `owner`, `author`, `locked`, `createdAt`, `updatedAt`

### Template Locking

A template can be marked as `locked: true` to prevent editing outside of extension admin interfaces. Locked templates cannot be updated, deleted, moved, or disabled through the standard utils. Extensions that own a locked template can still modify it using `force: true` in `updateTemplate`, or manage the lock state via `setTemplateLocked`.

### `createTemplate({ rootDir, relativePath, title, content, locked })`

Create a new template file.

```javascript
import { createTemplate } from 'kempo/server/sdk.js';

const [error, template] = await createTemplate({
  rootDir: './templates',
  relativePath: 'post-layout.template.html',
  title: 'Post Layout',
  content: '<template>...</template>',
  locked: true // optional, default false
});
```

### `getTemplate({ rootDir, file })`

Get a specific template.

```javascript
import { getTemplate } from 'kempo/server/sdk.js';

const [error, template] = await getTemplate({
  rootDir: './templates',
  file: 'post-layout.template.html'
});
```

### `updateTemplate({ rootDir, file, title, content, force })`

Update a template. Pass `force: true` to update a locked template (for extensions that own the template).

```javascript
import { updateTemplate } from 'kempo/server/sdk.js';

const [error, template] = await updateTemplate({
  rootDir: './templates',
  file: 'post-layout.template.html',
  title: 'Updated Layout',
  content: '<template>...</template>'
});

// Force-update a locked template (extension use only):
const [error, template] = await updateTemplate({
  rootDir: './templates',
  file: 'post-layout.template.html',
  content: '<template>Updated...</template>',
  force: true
});
```

### `setTemplateLocked({ rootDir, file, locked })`

Set or clear the locked status of a template. Extensions use this to take ownership of templates and prevent editing through the standard admin interface.

```javascript
import { setTemplateLocked } from 'kempo/server/sdk.js';

// Lock a template
const [error] = await setTemplateLocked({ rootDir: './templates', file: 'post-layout.template.html', locked: true });

// Unlock a template
const [error] = await setTemplateLocked({ rootDir: './templates', file: 'post-layout.template.html', locked: false });
```

### `deleteTemplate({ rootDir, file })`

Delete a template.

```javascript
import { deleteTemplate } from 'kempo/server/sdk.js';

const [error] = await deleteTemplate({
  rootDir: './templates',
  file: 'old-layout.template.html'
});
```

### `disableTemplate({ rootDir, file })`

Disable a template.

```javascript
import { disableTemplate } from 'kempo/server/sdk.js';

const [error, template] = await disableTemplate({
  rootDir: './templates',
  file: 'post-layout.template.html'
});
```

### `enableTemplate({ rootDir, file })`

Enable a disabled template.

```javascript
import { enableTemplate } from 'kempo/server/sdk.js';

const [error, template] = await enableTemplate({
  rootDir: './templates',
  file: 'post-layout.template-disabled.html'
});
```

## Fragments

Fragment file management. All fragment objects include:

- **Default metadata**: `name`, `owner`, `author`, `locked`, `createdAt`, `updatedAt`

### Fragment Locking

A fragment can be marked as `locked: true` to prevent editing outside of extension admin interfaces. Locked fragments cannot be updated, deleted, moved, or disabled through the standard utils. Extensions that own a locked fragment can still modify it using `force: true` in `updateFragment`, or manage the lock state via `setFragmentLocked`.

### `listFragments({ rootDir })`

List all fragments in a directory.

```javascript
import { listFragments } from 'kempo/server/sdk.js';

const [error, { fragments, total }] = await listFragments({
  rootDir: './fragments'
});
// Each fragment includes: { file, name, owner, locked, author, createdAt, updatedAt }
```

### `getFragment({ rootDir, file })`

Get a specific fragment by file path.

```javascript
import { getFragment } from 'kempo/server/sdk.js';

const [error, fragment] = await getFragment({
  rootDir: './fragments',
  file: 'sidebar.fragment.html'
});
// fragment includes: { file, name, owner, locked, author, createdAt, updatedAt, markup }
```

### `createFragment({ rootDir, directory, name, author, owner, locked })`

Create a new fragment file.

```javascript
import { createFragment } from 'kempo/server/sdk.js';

const [error, fragment] = await createFragment({
  rootDir: './fragments',
  name: 'Navigation Menu',
  directory: 'components',
  author: 'Jane',
  owner: 'my-extension', // optional, default 'custom' — mark the fragment as extension-owned
  locked: true // optional, default false
});
```

### `updateFragment({ rootDir, file, author, markup, force })`

Update a fragment. Pass `force: true` to update a locked fragment (for extensions that own the fragment).

```javascript
import { updateFragment } from 'kempo/server/sdk.js';

const [error, fragment] = await updateFragment({
  rootDir: './fragments',
  file: 'sidebar.fragment.html',
  markup: '<aside>Updated content</aside>'
});

// Force-update a locked fragment (extension use only):
const [error, fragment] = await updateFragment({
  rootDir: './fragments',
  file: 'sidebar.fragment.html',
  markup: '<aside>New content</aside>',
  force: true
});
```

### `setFragmentLocked({ rootDir, file, locked })`

Set or clear the locked status of a fragment. Extensions use this to take ownership of fragments and prevent editing through the standard admin interface.

```javascript
import { setFragmentLocked } from 'kempo/server/sdk.js';

// Lock a fragment
const [error] = await setFragmentLocked({ rootDir: './fragments', file: 'sidebar.fragment.html', locked: true });

// Unlock a fragment
const [error] = await setFragmentLocked({ rootDir: './fragments', file: 'sidebar.fragment.html', locked: false });
```

### `deleteFragment({ rootDir, files })`

Delete one or more fragments.

```javascript
import { deleteFragment } from 'kempo/server/sdk.js';

const [error] = await deleteFragment({
  rootDir: './fragments',
  files: ['old-sidebar.fragment.html', 'deprecated.fragment.html']
});
```

### `disableFragment({ rootDir, file })`

Disable a fragment.

```javascript
import { disableFragment } from 'kempo/server/sdk.js';

const [error, fragment] = await disableFragment({
  rootDir: './fragments',
  file: 'sidebar.fragment.html'
});
```

### `enableFragment({ rootDir, file })`

Enable a disabled fragment.

```javascript
import { enableFragment } from 'kempo/server/sdk.js';

const [error, fragment] = await enableFragment({
  rootDir: './fragments',
  file: 'sidebar.fragment-disabled.html'
});
```

## Global Content

Sitewide content blocks managed via ID. All global content objects include:

- **Default metadata**: `id`, `name`, `owner`, `author`, `locked`, `createdAt`, `updatedAt`, `location`, `priority`

### Global Content Locking

Global content can be marked as `locked: true` to prevent editing outside of extension admin interfaces. Locked entries cannot be updated or deleted through the standard utils. Extensions that own a locked entry can still modify it using `force: true` in `updateGlobalContent`, or manage the lock state via `setGlobalContentLocked`.

### `listGlobalContent({ rootDir, includeMenu })`

List all global content entries. Menus, their items and the copies the site renders (see [Menus](../content-management.md#menus)) are included unless `includeMenu: false`.

```javascript
import { listGlobalContent } from 'kempo/server/sdk.js';

const [error, { entries, total }] = await listGlobalContent({
  rootDir: './app-public'
});
// Each entry includes: { id, name, owner, locked, menu, menuLocations, menuCopyOf, author, location, priority, createdAt, updatedAt, extra }
// `extra` holds any other attribute on the <content> tag; it is kept when the entry is saved.
```

### `getGlobalContent({ rootDir, id })`

Get a global content entry by ID.

```javascript
import { getGlobalContent } from 'kempo/server/sdk.js';

const [error, entry] = await getGlobalContent({
  rootDir: './app-public',
  id: 'content-id-123'
});
// entry includes: { id, name, owner, locked, author, location, priority, createdAt, updatedAt, markup }
```

### `createGlobalContent({ rootDir, name, author, markup, location, priority, locked })`

Create a new global content entry.

```javascript
import { createGlobalContent } from 'kempo/server/sdk.js';

const [error, entry] = await createGlobalContent({
  rootDir: './app-public',
  name: 'Site Header',
  author: 'Admin',
  markup: '<header>Welcome</header>',
  location: 'header',
  priority: 100,
  locked: true // optional, default false
});
```

### `updateGlobalContent({ rootDir, id, name, location, priority, markup, force })`

Update a global content entry. Pass `force: true` to update a locked entry (for extensions that own it).

```javascript
import { updateGlobalContent } from 'kempo/server/sdk.js';

const [error, entry] = await updateGlobalContent({
  rootDir: './app-public',
  id: 'content-id-123',
  markup: '<header>Updated</header>'
});

// Force-update a locked entry (extension use only):
const [error, entry] = await updateGlobalContent({
  rootDir: './app-public',
  id: 'content-id-123',
  markup: '<header>New</header>',
  force: true
});
```

### `setGlobalContentLocked({ rootDir, id, locked })`

Set or clear the locked status of a global content entry. Extensions use this to take ownership of entries and prevent editing through the standard admin interface.

```javascript
import { setGlobalContentLocked } from 'kempo/server/sdk.js';

// Lock a global content entry
const [error] = await setGlobalContentLocked({ rootDir: './app-public', id: 'content-id-123', locked: true });

// Unlock a global content entry
const [error] = await setGlobalContentLocked({ rootDir: './app-public', id: 'content-id-123', locked: false });
```

### `deleteGlobalContent({ rootDir, ids })`

Delete one or more global content entries.

```javascript
import { deleteGlobalContent } from 'kempo/server/sdk.js';

const [error] = await deleteGlobalContent({
  rootDir: './app-public',
  ids: ['content-id-123', 'content-id-456']
});
```

### `disableGlobalContent({ rootDir, id })`

Disable a global content entry.

```javascript
import { disableGlobalContent } from 'kempo/server/sdk.js';

const [error, entry] = await disableGlobalContent({
  rootDir: './app-public',
  id: 'content-id-123'
});
```

### `enableGlobalContent({ rootDir, id })`

Enable a disabled global content entry.

```javascript
import { enableGlobalContent } from 'kempo/server/sdk.js';

const [error, entry] = await enableGlobalContent({
  rootDir: './app-public',
  id: 'content-id-123'
});
```

## Menus

The [Menus page](../content-management.md#menus) over global content. A menu is a named list of links; a location is a `<location ... menu="true" />` in the site's templates, fragments or pages, and each shows one menu. Menus, their items and the per-location copies are all global content entries, so use these rather than the generic global content functions to change them: the copies are rebuilt on every write here.

### `listMenus({ rootDir, extensionDirs })`

```javascript
import { listMenus } from 'kempo/server/sdk.js';

const [error, { menus, locations }] = await listMenus({ rootDir: './app-public' });
// menus[0]     -> { id, name, locations: ['main-nav-links', ...], items }
// locations[0] -> { location, label, declared, menuId, extensionItems, candidates }
```

`pages` is every page a link can go to, as `{ url, title, owner }`: the site's own, then those its extensions serve under each of their scopes (a page with a `[param]` in its address is left out). An item is `{ id, label, href, icon, newTab, editable, priority, owner, disabled }`, listed highest priority first (the order they render). `extensionItems` are what extensions add to a location themselves; `candidates` are plain links already placed there that could be moved into a menu. `declared` is false for a place the theme no longer has.

### Items extensions offer

`findNavItems({ extensionDirs })` returns `[null, items]`: kempo's own items (`kempo:spacer`, a flexible gap, and `kempo:notifications`, the notification bell) and the items enabled extensions offer through `*.menu-item.html` files, each `{ key, extension, id, label, description, icon, markup }` with `key` being `<extension>:<id>`. `listMenus` returns the same, without `markup`, as `navItems`, and marks each menu item `navItem` and `available`.

### Menus

- `saveMenu({ rootDir, id, name, author })` creates a menu, or renames one when `id` is given. A new menu is not shown anywhere yet.
- `deleteMenu({ rootDir, id })` deletes a menu and its items.
- `assignMenuLocation({ rootDir, location, menuId })` chooses the menu shown in a location, or none when `menuId` is empty. It takes the location from whichever menu had it, and only a place the theme marks as a menu can be newly chosen.

### Items

- `saveMenuItem({ rootDir, id, menuId, location, navItem, label, href, icon, newTab, author })` adds an item to the end of a menu, or edits one when `id` is given. A new item names its `menuId`, or just the `location`: it joins the menu shown there, and when there is none one is made, named after the location, and shown there. Pass `navItem` (a `findNavItems` key) instead of `label`, `href`, `icon` and `newTab` to add an extension's item; one from an extension cannot be edited. Refuses a `javascript:` or `data:` link and a locked item.
- `setMenuItemEnabled({ rootDir, id, enabled })` hides an item or shows it again.
- `deleteMenuItems({ rootDir, ids })`
- `reorderMenuItems({ rootDir, menuId, ids })`: `ids` are the menu's items in their new order; they exchange the priorities they already held.
- `adoptMenuItem({ rootDir, id, menuId, menuName })` moves an existing single-link global content entry into a menu: `menuId`, else the menu shown in its location, else a new menu called `menuName` shown there.

`listGlobalContent` leaves these out when called with `includeMenu: false`.

## Admin Global Content

Admin-only content configuration.

### `listAdminGlobalContent()`

List all admin global content.

```javascript
import { listAdminGlobalContent } from 'kempo/server/sdk.js';

const [error, content] = await listAdminGlobalContent();
```

### `getAdminGlobalContent(id)`

Get admin global content by ID.

```javascript
import { getAdminGlobalContent } from 'kempo/server/sdk.js';

const [error, content] = await getAdminGlobalContent('content_id');
```

### `createAdminGlobalContent({ owner, key, value, description })`

Create admin global content.

```javascript
import { createAdminGlobalContent } from 'kempo/server/sdk.js';

const [error, content] = await createAdminGlobalContent({
  owner: 'blog',
  key: 'posts_per_page',
  value: '10',
  description: 'How many posts per page'
});
```

### `updateAdminGlobalContent(id, { value })`

Update admin global content.

```javascript
import { updateAdminGlobalContent } from 'kempo/server/sdk.js';

const [error, content] = await updateAdminGlobalContent('content_id', {
  value: '20'
});
```

### `deleteAdminGlobalContent(id)`

Delete admin global content.

```javascript
import { deleteAdminGlobalContent } from 'kempo/server/sdk.js';

const [error] = await deleteAdminGlobalContent('content_id');
```

### `deleteAdminGlobalContentByOwner(owner)`

Delete all admin global content for an owner.

```javascript
import { deleteAdminGlobalContentByOwner } from 'kempo/server/sdk.js';

const [error] = await deleteAdminGlobalContentByOwner('blog');
```

### `disableAdminGlobalContent(id)`

Disable admin global content.

```javascript
import { disableAdminGlobalContent } from 'kempo/server/sdk.js';

const [error, content] = await disableAdminGlobalContent('content_id');
```

### `enableAdminGlobalContent(id)`

Enable admin global content.

```javascript
import { enableAdminGlobalContent } from 'kempo/server/sdk.js';

const [error, content] = await enableAdminGlobalContent('content_id');
```

## Email

Email sending utilities.

### `sendEmail({ to, subject, html, template, replyTo })`

Ask for an email to be sent. Kempo does not send it itself: it is saved in the email log (**Admin > Emails**) and handed to the installed email extension (kempo-resend, kempo-smtp...) through the `email:send` hook. `template` is optional and names what kind of email it is in the log (the retention settings go by it). `replyTo` is optional: the address a reply goes to (`name@example.com` or `Name <name@example.com>`), sent as the email's Reply-To header. One address on one line; anything else is refused with a 400 before the email is saved. Older versions of kempo ignore it, so an extension that only wants it as a nicety can pass it without checking the version.

```javascript
import { sendEmail } from 'kempo/server/sdk.js';

const [error, result] = await sendEmail({
  to: 'user@example.com',
  subject: 'Hello',
  html: '<p>Email content</p>'
});
// result: { id, status: 'sent' }
// error:  { code, msg, emailId }. 503 means no email extension is installed, 502 that one tried and could not send it.
```

A success means a sender sent it. A failure is still in the log and is tried again (the `email_max_retries` setting); `emailId` is its id there.

### `listEmails({ status, type, search, limit, offset })`, `getEmail(id)`, `retryEmail(id)`, `pruneEmails()`

Read the log (`status` is `queued`, `sending`, `sent` or `failed`), try a waiting or failed email again, and delete the ones older than the retention settings.

### `sendEmailFromTemplate({ to, subject, template, data, replyTo })`

Send an email using a template with variable substitution. `replyTo` is the same as for `sendEmail`. `template` is a plain name (`'verify-email'`) for kempo's and the site's templates, or `'your-extension/name'` for an extension's own, which the site can override; see [Email Templates](creating-extensions.md#email-templates).

### `getSenderEmail()`

The bare address kempo sends its emails from (`orders@example.com`, out of `Shop <orders@example.com>`), for an extension that needs an address for the site, such as the sender of a shipping label. It is the address emails go out from: the `system:email_from` setting (admin **Settings**), else `EMAIL_FROM` (or the older `SMTP_FROM`) in the environment, else the placeholder `noreply@example.com`. Async. Returns the address, or `null` if there is none to find. Check `typeof getSenderEmail === 'function'` (or `import * as kempo`) if your extension supports kempo versions without it.

### `renderEmailTemplate({ template, data })`

The same rendering without sending. Returns `[null, html]`.

```javascript
import { sendEmailFromTemplate } from 'kempo/server/sdk.js';

const [error] = await sendEmailFromTemplate({
  to: 'user@example.com',
  subject: 'Welcome',
  template: 'welcome', // looks for templates/welcome.html
  data: { name: 'John', email: 'john@example.com' }
});
```

## Scheduled Jobs

Recurring work declared in an extension's `jobs` (see [Scheduled Jobs](creating-extensions.md#scheduled-jobs)). All return `[error, result]`. Needs the `scheduledJob` table (`npx drizzle-kit push` on an existing site).

### `listJobs()`

Every registered job with `owner`, `name`, `everyMs`, `nextRunAt`, `lockedUntil`, `lastRunAt`, `lastStatus` (`'ok'` or `'error'`) and `lastError`.

### `runJob({ owner, name })`

Runs one job now, whatever its schedule says. Returns `[null, { status, error }]`. `404` for an unknown job, `409` while another process is running it or when the extension is disabled.

### `runDueJobs()`

Runs every job that is due and not held by another process, and returns what this process ran. The scheduler calls this every 15 seconds; call it yourself in a test.

### `registerJobs({ owner, jobs })`, `unregisterJobs({ owner })`

What install, update and uninstall do for you: make an owner's schedule match `jobs`, or remove it.

### `startScheduler({ tickMs })`, `stopScheduler()`

The ticker. kempo's middleware starts it; a second `startScheduler` does nothing. `KEMPO_SCHEDULER=off` keeps a process from running jobs.

## Filesystem Utilities

Utilities for scanning and parsing files.

### `scanDir(rootDir, currentDir, callback)`

Recursively scan a directory and call callback for each entry.

```javascript
import { scanDir } from 'kempo/server/sdk.js';
import { readFile } from 'fs/promises';

const results = await scanDir(rootDir, rootDir, async (fullPath, entry, root) => {
  if(entry.isDirectory()) return null;
  
  const content = await readFile(fullPath, 'utf-8');
  return { path: fullPath, size: content.length };
});
```

The callback receives:
- `fullPath` — absolute path to the entry
- `entry` — Dirent object with `name`, `isDirectory()`, `isFile()`
- `root` — the root directory path

Return `null` to skip or exclude, otherwise return data to include.

### `parseFrontmatter(content)`

Parse YAML frontmatter from the start of a file.

```javascript
import { parseFrontmatter } from 'kempo/server/sdk.js';

const meta = parseFrontmatter(`---
title: My Page
author: John Doe
---
<page>Content here</page>`);

console.log(meta); // { title: 'My Page', author: 'John Doe' }
```

Frontmatter must be at the very start of the content, delimited by `---`.

## Hooks

Event hook management.

### Available Page Events

The following events are fired automatically during page operations. Register hooks for them in your extension's install script using `createHook`.

| Event | Data | Fired when |
|---|---|---|
| `page:created` | `{ file, url, name, author, extraMetadata }` | A new page is created |
| `page:updated` | `{ file, updatedAt }` | A page's metadata or content is updated |
| `page:deleted` | `{ file }` | A page is deleted |

### Notification Events

| Event | Data | Fired when |
|---|---|---|
| `notification:created` | `{ notification, recipientIds, refreshed }` | A notification reached at least one person; `refreshed` is true when a deduped one was updated |

### Realtime Events

| Event | Data | Fired when |
|---|---|---|
| `realtime:connected` | `{ connectionId, userId, path }` | A socket is open and its user is known |
| `realtime:disconnected` | `{ connectionId, userId, path, channels, reason }` | A socket closes |
| `realtime:before_subscribe` | `{ connectionId, userId, user, channel }` | Before a subscription is granted; throw `{ code, msg }` to refuse |
| `realtime:subscribed` | `{ connectionId, userId, channel }` | After a subscription is granted |
| `realtime:unsubscribed` | `{ connectionId, userId, channel, reason }` | After a subscription ends |

These are for lifecycle. Per-message work belongs in a channel's `onMessage` handler. See [Realtime](../realtime.md#reacting-to-connections).

**Example — reacting to page creation:**

```javascript
// hooks/page-created.js
export default async ({ file, name, extraMetadata }) => {
  // e.g. index the new page in a database table
};
```

```javascript
// install.js
import { createHook } from 'kempo/server/sdk.js';

await createHook({ event: 'page:created', callback: './hooks/page-created.js', owner: 'my-extension' });
```

### `createHook({ event, handler, owner })`

Register a hook for an event.

```javascript
import { createHook } from 'kempo/server/sdk.js';

const [error, hook] = await createHook({
  event: 'page-created',
  handler: 'hooks/on-page-created.js',
  owner: 'blog'
});
```

### `getHook(id)`

Get a hook by ID.

```javascript
import { getHook } from 'kempo/server/sdk.js';

const [error, hook] = await getHook('hook_id');
```

### `listHooks({ event, owner })`

List hooks, optionally filtered by event or owner.

```javascript
import { listHooks } from 'kempo/server/sdk.js';

const [error, hooks] = await listHooks({ event: 'page-created' });
```

### `updateHook(id, { handler })`

Update a hook.

```javascript
import { updateHook } from 'kempo/server/sdk.js';

const [error, hook] = await updateHook('hook_id', {
  handler: 'hooks/new-handler.js'
});
```

### `deleteHook(id)`

Delete a hook.

```javascript
import { deleteHook } from 'kempo/server/sdk.js';

const [error] = await deleteHook('hook_id');
```

### `triggerHook(eventName, data)`

Trigger all hooks registered for an event.

```javascript
import { triggerHook } from 'kempo/server/sdk.js';

const [error] = await triggerHook('page-created', {
  page: { id: '123', title: 'New Page' }
});
```

### `clearHandlerCache()`

Clear the internal hook handler cache (used after updating handlers).

```javascript
import { triggerHook, clearHandlerCache } from 'kempo/server/sdk.js';

clearHandlerCache();
```

## Extensions

Extension lifecycle management.

### `listExtensions()`

List all installed extensions.

```javascript
import { listExtensions } from 'kempo/server/sdk.js';

const [error, extensions] = await listExtensions();
```

### `getExtension(name)`

Get details about a specific extension.

```javascript
import { getExtension } from 'kempo/server/sdk.js';

const [error, extension] = await getExtension('blog');
```

### `installExtension(name)`

Install an extension from npm.

```javascript
import { installExtension } from 'kempo/server/sdk.js';

const [error, extension] = await installExtension('blog');
```

### `updateExtension(name)`

Update an extension to the latest version.

```javascript
import { updateExtension } from 'kempo/server/sdk.js';

const [error, extension] = await updateExtension('blog');
```

### `uninstallExtension({ name, purgeData, cascade })`

Uninstall an extension. An extension cannot stay installed without what it requires, so one that other
installed extensions require (directly or through another, disabled ones included) is **refused** with a
409 whose `error.dependents` is the whole chain. Pass `cascade: true` to uninstall that chain first,
deepest first, and then the extension; `purgeData` applies to all of them. The result is
`{ success, uninstalled }`.

```javascript
import { uninstallExtension } from 'kempo/server/sdk.js';

const [error, result] = await uninstallExtension({ name: 'kempo-files' });
// error.code === 409, error.dependents: [{ name, requires, enabled }, ...]

const [, done] = await uninstallExtension({ name: 'kempo-files', cascade: true });
// done.uninstalled: ['kempo-media', 'kempo-thumbs', 'kempo-user-dirs', 'kempo-files']
```

### `enableExtension({ name, cascade })`

Enable a disabled extension. It cannot run without what it requires, so one whose requirements are
switched off is **refused** with a 409 whose `error.requirements` is the chain of them (dependencies
first). Pass `cascade: true` to enable them with it; the result's `enabledNames` lists everything that
was enabled. A requirement that is not installed at all is refused either way, with `error.missing`.

```javascript
import { enableExtension } from 'kempo/server/sdk.js';

const [error, extension] = await enableExtension({ name: 'kempo-media', cascade: true });
// extension.enabledNames: ['kempo-files', 'kempo-thumbs', 'kempo-media']
```

### `disableExtension({ name, cascade })`

Disable an extension without uninstalling. Whatever enabled extensions require it (directly or through
another) cannot keep running, so it is **refused** with a 409 whose `error.dependents` is that chain.
Pass `cascade: true` to disable them together in one statement; the result's `disabled` lists them.

```javascript
import { disableExtension } from 'kempo/server/sdk.js';

const [error, extension] = await disableExtension({ name: 'kempo-files', cascade: true });
// extension.disabled: ['kempo-media', 'kempo-thumbs', 'kempo-user-dirs', 'kempo-files']
```

> **`cascade: true` is the caller's confirmation.** Kempo does not ask anyone anything: passing it says
> that whoever is acting has been shown the chain and agreed. Fetch it first with
> `GET /kempo/api/extensions/<name>/dependents` (add `?includeDisabled=true` for uninstalling) or
> `/requirements`, show it, and only then send `cascade: true`. Without it, nothing is changed.

## Usage in Extensions

In your extension's hook handlers, route handlers, or lifecycle scripts:

```javascript
// hooks/page-created.js
import { triggerHook } from 'kempo/server/sdk.js';

export default async (data) => {
  const { page } = data;
  
  // Trigger custom events or perform operations
  await triggerHook('my-ext:page-processed', { page });
};
```

```javascript
// public/api/posts/POST.js
import { currentUserHasPermission, createPage } from 'kempo/server/sdk.js';

export default async (request, response) => {
  const token = request.cookies.session_token;
  const [err, allowed] = await currentUserHasPermission(token, 'blog:posts:create');
  
  if(err || !allowed){
    return response.status(403).json({ error: 'Forbidden' });
  }
  
  const [pageErr, page] = await createPage({
    rootDir: './pages',
    relativePath: `posts/${request.body.slug}.page.html`,
    title: request.body.title,
    content: request.body.content
  });
  
  if(pageErr){
    return response.status(pageErr.code).json({ error: pageErr.msg });
  }
  
  response.json({ page });
};
```

## Notifications

Notifications of any type (toast, banner, notice, modal, inline, or your own) for signed-in people and guests, each with their own state, a history, dedupe and action buttons. See [Notifications](../notifications.md) for the concepts, the types, the action rules and the HTTP API. All return `[error, result]`. Needs the `notification`, `notificationRecipient` and `notificationGuestRecipient` tables, which kempo adds when the server starts. Anything that acts for one person takes `{ userId }` or `{ guestSessionId }`.

### `createNotification({ owner, title, message, type, subtype, level, priority, mustAcknowledge, cooldownSeconds, displaySeconds, actions, dedupeKey, expiresAt, userIds, guestSessionIds, permission, group })`

Sends a notification to the union of `userIds`, `guestSessionIds` (guests that exist and have not logged in), everyone holding `permission` (through groups, and all Administrators) and the members of `group`. At least one target is required; targets that resolve to nobody return `[null, { notification: null, recipientIds: [], guestSessionIds: [], refreshed: false }]`. Returns `[null, { notification, recipientIds, guestSessionIds, refreshed }]`. Errors: `400` for invalid input, including a `type` or `subtype` that is not a short word, a `priority` that is not a whole number, and an action whose `href` or `api.url` is not a path on this site.

`type` is `notice` by default; `toast`, `banner`, `modal` and `inline` are drawn by kempo's client, and any other word is your own for your own component to handle. `subtype` is any word (`level` is the older name). A `modal` must always be acknowledged. A `dedupeKey` refreshes the existing `(owner, dedupeKey)` notification in place and re-opens it (not delivered, viewed, acknowledged or dismissed) for the recipients of the call.

```javascript
await createNotification({
  owner: 'my-ext',
  type: 'banner',
  subtype: 'error',
  title: 'Thumbnail failed: cover.png',
  permission: 'my-ext:thumbnails:manage',
  dedupeKey: 'thumb:42',
  mustAcknowledge: true,
  actions: [{ label: 'Try again', api: { method: 'POST', url: '/kempo/api/my-ext/retry', body: { id: 42 } } }]
});
```

An API action is only fetched by the browser, as the person; your route does its own permission checks.

### `getNotifications({ userId, guestSessionId, type, status, unreadOnly, limit, offset })`

One person's notifications, highest priority first and then newest. `status` is `active` (the default: not dismissed and not expired), `all` (a history), or `pending`, `delivered`, `viewed`, `acknowledged`, `dismissed` or `expired`. Returns `[null, { notifications, total, unread, limit, offset }]`; each notification has `type`, `subtype`, `priority`, `status`, `expired` and the timestamps `deliveredAt`, `viewedAt`, `acknowledgedAt`, `dismissedAt` and `lastShownAt`. `unread` counts the person's unviewed notifications of that `type`. `limit` is capped at 100.

### `getPendingNotifications({ userId, guestSessionId })`

What a browser should show now: everything that is not a notice, not dismissed, acknowledged or expired, that has not been viewed or (if it must be acknowledged) is past its cooldown. Returns `[null, { notifications, config, unreadNotices }]`. A read: it changes nothing.

### `getUnreadCount({ userId, guestSessionId, type })`

Returns `[null, { count }]` of the person's unviewed notifications, optionally of one `type`.

### `markDelivered({ userId, guestSessionId, notificationIds })` / `markShown({ ..., notificationId })`

A browser fetched these, or one was put in front of the person (which starts its cooldown). Both keep the first delivery time.

### `markViewed({ userId, guestSessionId, notificationId })` / `markAllViewed({ ..., type })`

Mark one (404 if the person is not a recipient) or all of a person's notifications, or of one `type`, viewed. They keep the first time. `markRead` and `markAllRead` are the older names.

### `markAcknowledged({ userId, guestSessionId, notificationId })` / `markAcknowledged({ owner, dedupeKey })`

Marks the action done, which also views and delivers it, for one person or, with `owner` and `dedupeKey` and no person, for every recipient, guests included. Use it when you resolve the underlying problem yourself. `markHandled` is the older name.

### `deleteNotification({ notificationId, userId, guestSessionId })` / `deleteNotification({ notificationId, everyone: true })`

Dismiss for one person (it stays in their history), or delete for everyone.

### `pruneNotifications({ now, retentionDays })`

Deletes expired notifications and those last raised before the retention (`system:notification_retention_days`, default 90, 0 keeps forever). Also runs lazily, at most hourly, when a notification is created.

### `getNotificationConfig()` / `resolveRecipient({ sessionToken, guestToken })`

The poll, cooldown, toast and banner seconds. And whose notifications a request is for: the login first, then the guest, else a 401. Resolves to `[null, { userId }]` or `[null, { guestSessionId }]`.

## Guest Sessions

A guest is a visitor who has not logged in, tracked by the `kempo_guest` cookie. Guest records move to the account at login. See [Guest sessions](../guests.md) for the rules, the hooks and the HTTP API. All return `[error, result]`. Needs the `guestSession` and `notificationGuestRecipient` tables (`npx drizzle-kit push` on an existing site).

### `createGuest()`

Starts a guest session. Returns `[null, { token, createdAt }]`. The token is the cookie value and is as secret as a login token.

### `getGuest({ token, now })`

Returns an unmerged guest, renewing its last-seen time at most once a minute. Returns `[null, { guest, touched }]`. `404` for an unknown or merged guest.

### `guestPublicId(token)` / `isGuestId(id)`

The id other people know a guest by: a one-way hash of its token, `guest:` and 24 hex characters, the same every time and impossible to turn back into the token. It is the `user.id` a guest has on the realtime socket. Use it (never the token) when something you show to other people names a guest. `guestPublicId` returns `null` for no token, and `isGuestId` tells a guest id from a user's uuid.

### `mergeGuest({ guestSessionId, userId })`

Moves what a guest owns to a user in one transaction and fires `guest:merged`. Returns `[null, { merged: true, notifications }]`. `404` for an unknown guest or user, `409` if the guest was already merged, `500` if a handler threw (everything is rolled back).

### `mergeGuestIntoLogin({ guestSessionId, userId, sessionToken })`

What the login and registration routes call after the person is verified and signed in. A guest that is missing or already merged is not an error (`{ merged: false }`). A failed merge revokes `sessionToken` and returns `500`, so the login is refused. Use it when you add another way to log in.

### `restrictGuest({ token, restricted })` / `isGuestRestricted({ token })`

Restricts a guest (`restricted` defaults to `true`; `false` lifts it) and returns `[null, { token, restrictedAt }]`, or `404` for an unknown guest. A restricted guest has no permissions at all, cannot register, and is not deleted for being idle. `isGuestRestricted` returns `[null, true|false]` and does not renew the guest. `isRestricted({ guestToken, restrictedToken })` is the same for a visitor, from the guest cookie and the `kempo_restricted` cookie (either one restricted is enough). `markUserRestricted({ userId })` returns the token of the restricted record that stands for a user in the `system:Restricted` group (for the restriction cookie), or `null` for a user who is not in it. See [Guest sessions](../guests.md#restricting-a-guest-or-a-user).

### `deleteGuest({ token })`

Deletes a guest. Fires `guest:expired` first when it was not merged.

### `listGuests({ merged, limit, offset })`

The admin list. `merged` is `'merged'` or `'unmerged'`. Returns `[null, { guests, total, limit, offset, counts: { all, merged, unmerged } }]`.

### `pruneGuests({ now, days })`

Deletes guests unused for longer than `days` (default `system:guest_idle_days`, 60; 0 keeps them forever). Each guest goes in its own transaction, so a refusing handler keeps only that guest. Run daily by the scheduler.

### `planHook(event)` and `triggerPlannedHook(plan, event, data, options)`

`planHook` reads an event's handlers without running them. `triggerPlannedHook` fires them, with the same contract as `triggerHook`. Use them to fire a hook inside a transaction: read the plan before the transaction opens.

### `GUEST_COOKIE`

The cookie's name, `kempo_guest`.

## Dashboard

Widgets on the admin dashboard. See [Admin Dashboard](../dashboard.md) for sizes, the declarative `widgets` form in `kempo-config.json` and how to write the element. All return `[error, result]`. Needs the `dashboardWidget` table (`npx drizzle-kit push` on an existing site); without it `listDashboardWidgets` still returns Kempo's own widgets.

### `registerDashboardWidget({ owner, key, title, element, module, ...options })`

Adds a widget, or updates it when `owner` and `key` already exist. `options`: `description`, `icon`, `defaultWidth`, `defaultHeight`, `minWidth`, `maxWidth`, `minHeight`, `maxHeight`, `permission`, `actions` (up to 3 `{ label, href, icon, permission }` header links), `priority`, `defaultVisible`. Returns `[null, widget]`. Errors: `400` for an invalid definition (a size outside 1–4 by 1–3, an `element` that is not a custom element name, a `module` that is not a path on this site) and for the reserved owner `kempo`.

```javascript
await registerDashboardWidget({
  owner: 'my-ext',
  key: 'orders',
  title: 'Recent orders',
  element: 'k-shop-orders-widget',
  module: '/my-ext/components/OrdersWidget.js',
  defaultWidth: 2,
  defaultHeight: 2,
  permission: 'my-ext:orders:read'
});
```

### `unregisterDashboardWidget({ owner, key })`

Removes one widget, or all of the owner's when `key` is omitted. Returns `[null, { removed }]`. Removing what is not there is not an error. Uninstalling an extension does this for you.

### `listDashboardWidgets({ userId })`

Kempo's own widgets plus those of enabled extensions, ordered by `priority` then title. With `userId`, widgets, and individual actions, that person lacks the `permission` for are left out. Returns `[null, { widgets }]`.

## Realtime

Exported as a namespace: `import { realtime } from 'kempo/server/sdk.js'`. See [Realtime](../realtime.md) for the concepts.

### `realtime.publish({ channel, data })`

Sends `data` to everyone subscribed to `channel`, on any kempo process. `data` must be JSON-serializable and not `null`. Returns `[null, { id }]`, where `id` is the message id on a persisted channel and `null` otherwise.

Errors: `400` for a missing channel or bad data, `404` if the channel is not registered, `413` if the message is too large (about 7,900 bytes on a channel that does not persist, 1,000,000 on one that does).

```javascript
const [error, result] = await realtime.publish({
  channel: 'my-ext:orders',
  data: { id: 'order_123', status: 'shipped' }
});
```

### `realtime.registerChannel({ owner, name, permission, authorize, persist, retention, scope, onMessage, dropIfBackedUp })`

Registers a channel from code, for application code that cannot use `kempo-config.json`. Returns `[null, { channel }]` with `channel` being `<owner>:<name>`. A channel needs `permission` and/or an `authorize({ user, channel })` function; without one it is refused, since channels are closed by default. `scope` is `"cluster"` (default) or `"process"`; a process channel cannot `persist`. `onMessage` is a function `async ({ user, channel, data, connectionId })` that handles what clients send. `dropIfBackedUp` skips deliveries to a client that is behind. Returns `409` for a name already registered. Register at startup only; see [Realtime](../realtime.md#declaring-a-channel-in-code).

### `realtime.unregisterChannel({ channel })`

Removes a channel that was registered with `registerChannel`, and unsubscribes every subscriber this process holds, each of whom receives an `error` frame with code `410`. Returns `[null, { removed, dropped }]`; `removed` is `false` if there was nothing registered under that name. For channels that exist only while something else does, such as one per running game; see [Realtime](../realtime.md#channels-that-live-and-die-with-something-else). A channel declared in `kempo-config.json` is not affected.

### `realtime.sendToConnection({ connectionId, data })`

Sends `data` to one connection, which receives it as a `direct` frame (`realtime.onDirect` in the browser client). Returns `[null, { delivered }]`, where `delivered` is `false` if the connection was skipped for being backed up. Returns `404` if this process does not hold that connection: connection ids belong to the process that accepted the socket. To reach a user wherever they are connected, publish to `user:<id>`.

### `realtime.closeConnection({ connectionId, code, reason })`

Closes one connection held by this process (`code` defaults to `1000`). Returns `[null, { closed: true }]`, or `404`. To end a user's access on every process, delete their sessions.

### `realtime.listSubscribers({ channel })`

Returns `[null, { channel, subscribers }]`, each subscriber `{ connectionId, userId, userName }`, for the subscribers of `channel` that this process holds. Other processes hold their own.

### `realtime.listConnections()`

Returns `[null, { process, connections, channels }]` for the sockets held by this process. Each connection has `id`, `userId`, `userName`, `path`, `connectedAt`, `lastActivity` and `channels`. Session tokens are never included.

### `realtime.pruneMessages({ now })`

Deletes persisted messages older than their channel's retention and returns `[null, { deleted }]`. Kempo calls this on a schedule; it is exported for running it yourself, for example from a cron job.
