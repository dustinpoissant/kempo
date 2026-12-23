# Users, Auth & Permissions

## Users

Users have an email address, password (hashed), and an email verification status. They are created through registration (`/register`) or via the admin panel at `/admin/accounts/users`. The first administrator is created by `npx kempo init` or the one-time `/setup` page.

## Authentication

Kempo uses cookie-based session authentication. On login, a `session_token` cookie is set. The auth middleware validates this cookie on every request and makes the session available to route handlers.

### Auth Routes

| Route | Purpose |
|---|---|
| `POST /kempo/api/auth/login/email` | Log in with email + password |
| `POST /kempo/api/auth/logout` | Log out (deletes session) |
| `POST /kempo/api/auth/register` | Register a new account |
| `GET /kempo/api/auth/session` | Get the current session |
| `POST /kempo/api/auth/change-password` | Change password (requires current password) |
| `POST /kempo/api/forgot-password` | Send a password reset email |
| `POST /kempo/api/auth/reset-password` | Reset password from email token |
| `POST /kempo/api/auth/verify-email` | Verify email from token |

### Adding Other Ways to Sign In

The login and register forms are the `<k-login>` and `<k-register>` components, which live in kempo rather than in the site's pages, so updating kempo updates every site's forms. A site's page is just the element:

```html
<k-login redirect="/account">
  <location name="login-form-after" />
</k-login>
```

`redirect` is where to go after signing in (a same-site `?next=` in the URL wins); `<k-register>` also takes `verify-redirect`. Content inside the element is kept and shown between the form and the links, so each form has a named slot a kempo (CMS) extension can fill (kempo-oauth's "Continue with Google" buttons, for example):

| Page | Slot |
|---|---|
| `/login` | `login-form-after` |
| `/register` | `register-form-after` |
| `/account` | `account-details` (after the profile lines, for things like a balance) and `account-links` (among the buttons, for a link to a page of the extension's own) |

An extension fills one with a `*.global.html` file in its `public/` directory (see [Creating Extensions](extensions/creating-extensions.md#push-globalhtml)). An empty slot renders nothing.

**Upgrading a site that has its own full login/register pages:** replace `public/login/index.page.html` and `public/register/index.page.html` with the stock ones from `node_modules/kempo/app-public/`, then re-apply any customisation as attributes. This is needed once; after it, updating kempo is enough.

### Checking Authentication in Route Handlers

```javascript
import getCurrentUser from 'kempo/server/utils/users/getCurrentUser.js';

export default async (request, response) => {
  const token = request.cookies.session_token;
  const [error, user] = await getCurrentUser({ token });
  if(error) return response.status(401).json({ error: 'Not authenticated' });

  response.json({ user });
};
```

## Groups

Groups are named roles (e.g. `system:Administrators`, `blog:Bloggers`). Users can belong to multiple groups. Groups are managed in the Admin under **Accounts > Groups**.

### Group Name Convention

Group names use a colon-separated prefix to indicate ownership: `owner:GroupName`. System groups use `system:`, extensions use their package name. The name and description of a group kempo or an extension owns are set by its code, but what `system:Users`, `system:Guests` and `system:Restricted` hold is the site's to choose: add and remove their permissions on the group's admin page (or `POST`/`DELETE /kempo/api/groups/:name/permissions`).

### Adding Users to Groups

Via the admin panel or programmatically:

```javascript
import addUserToGroup from 'kempo/server/utils/groups/addUserToGroup.js';

const [error] = await addUserToGroup({ userId, groupName: 'blog:Bloggers' });
```

## Permissions

Permissions are named access rights (e.g. `system:pages:update`). They are assigned to groups, not directly to users. A user has a permission if they belong to at least one group that has that permission.

### Permission Name Convention

`owner:resource:action` — for example:
- `system:users:read` — can read user list
- `system:pages:update` — can edit pages
- `blog:posts:create` — can create blog posts

### Checking Permissions in Route Handlers

```javascript
import currentUserHasPermission from 'kempo/server/utils/permissions/currentUserHasPermission.js';

export default async (request, response) => {
  const token = request.cookies.session_token;
  const [err, allowed] = await currentUserHasPermission(token, 'system:pages:update');
  if(err) return response.status(err.code).json({ error: err.msg });
  if(!allowed) return response.status(403).json({ error: 'Forbidden' });

  // proceed...
};
```

### Checking Multiple Permissions

```javascript
import currentUserHasAllPermissions from 'kempo/server/utils/permissions/currentUserHasAllPermissions.js';
import currentUserHasSomePermissions from 'kempo/server/utils/permissions/currentUserHasSomePermissions.js';

// Requires ALL permissions
const [err, allowed] = await currentUserHasAllPermissions(token, [
  'system:users:read',
  'system:users:update',
]);

// Requires at least ONE permission
const [err, allowed] = await currentUserHasSomePermissions(token, [
  'system:admin:access',
  'blog:posts:create',
]);
```

### Showing Part of a Page to Some People

`<k-permission>` shows what is inside it only to people who qualify, and shows nothing until it knows the answer. It uses the SDK, so several on one page share a single request.

```html
<script type="module" src="/kempo/components/Permission.js"></script>

<k-permission logged-in>Welcome back.</k-permission>
<k-permission has="system:admin:access">Admins only.</k-permission>
<k-permission all="a:b:c, d:e:f">Needs both.</k-permission>
<k-permission some="a:b:c, d:e:f">Needs either.</k-permission>
<k-permission logged-in has="a:b:c">The same as the permission alone.</k-permission>
```

`logged-in` shows its content to anyone who is signed in. This only hides content in the browser; it is not a lock. To keep a whole page from people, use `require-login` and `require-permissions` in its frontmatter ([Restricting a Page](content-management.md#restricting-a-page)), and check on the server in any route that returns private data.

### Restricting a Whole Page

The frontmatter keys `require-login`, `require-permissions`, `login-required-redirect` and `permission-denied-redirect` restrict a page before it is rendered. See [Restricting a Page](content-management.md#restricting-a-page).

## Default Permissions

Kempo seeds these permissions on first run:

| Permission | Purpose |
|---|---|
| `system:admin:access` | Access the admin panel |
| `system:users:read` | View the user list |
| `system:users:create` | Create users |
| `system:users:update` | Edit users |
| `system:users:delete` | Delete users |
| `system:groups:read` | View groups |
| `system:groups:manage` | Create/edit/delete groups |
| `system:permissions:read` | View permissions |
| `system:permissions:manage` | Create/edit/delete permissions |
| `system:pages:read` | View pages |
| `system:pages:update` | Edit pages |
| `system:pages:create` | Create pages |
| `system:pages:delete` | Delete pages |
| `system:settings:read` | View settings |
| `system:settings:update` | Edit settings |
| `system:custom-settings:manage` | Create/delete non-system settings |
| `system:extensions:read` | View extensions |
| `system:extensions:install` | Install extensions |
| `system:extensions:uninstall` | Uninstall extensions |
| `system:extensions:manage` | Enable/disable/update extensions |

## Default Groups

| Group | Permissions |
|---|---|
| `system:Administrators` | All system permissions |
| `system:Editors` | Pages, templates, fragments, global content |
| `system:Members` | Authenticated users with no special access |
| `system:Restricted` | Permissions in it are taken away from whoever is restricted. See [Guest sessions](guests.md#restricting-a-guest-or-a-user) |
| `system:Guests` | What every guest (a visitor who has not logged in) may do. No permissions by default. See [Guest sessions](guests.md#permissions-for-guests) |
