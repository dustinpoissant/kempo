import crypto from 'crypto';

/*
  What other people may know a guest by.

  A guest's token is its identity and lives in an httpOnly cookie, so it must never reach anyone else's browser. But a guest
  that takes part in something with other people (a game, a chat) has to be told apart from them, and a user is told apart by
  its id. This is the guest's id for that: a one-way hash of the token, the same every time, that cannot be turned back into
  the token. It starts `guest:` so it can never be mistaken for a user's id, which is a uuid.

  Realtime uses it as the id of a guest's connection (`user.id` in an `authorize` function or a message handler, `userId` in
  the realtime hooks), so an extension that stores something for a guest keys it the same way.
*/
export const GUEST_ID_PREFIX = 'guest:';

export const guestPublicId = (token) => {
  if(typeof token !== 'string' || !token) return null;
  return GUEST_ID_PREFIX + crypto.createHash('sha256').update(`kempo-guest:${token}`).digest('hex').slice(0, 24);
};

export const isGuestId = (id) => typeof id === 'string' && id.startsWith(GUEST_ID_PREFIX);

export default guestPublicId;
