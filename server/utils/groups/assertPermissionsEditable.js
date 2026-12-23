import assertEditable from './assertEditable.js';
import { SITE_CONFIGURED_GROUPS } from '../setup/systemGroups.js';

/*
  Whether the permissions a group holds can be changed through the API. They can for a group a person made (see assertEditable) and
  for the system groups a site configures (SITE_CONFIGURED_GROUPS: system:Users, system:Guests and system:Restricted), whose names
  and descriptions stay kempo's. Every other group is set by its code, and the Administrators group holds every permission already.
*/
export default async name => (SITE_CONFIGURED_GROUPS.includes(name) ? [null, { owner: 'system' }] : assertEditable(name));
