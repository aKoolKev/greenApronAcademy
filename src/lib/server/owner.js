import { env } from '$env/dynamic/private';

/**
 * Whether this signed-in user is the site's owner, the only one who can add, edit or retire drinks. The owner
 * is the account whose email matches OWNER_EMAIL (.env locally, Netlify's environment variables
 * live). Anyone else who signs in can play like a visitor, but can't change anything.
 *
 * @param {{ email?: string | null } | null | undefined} user locals.user
 */
export function isOwner(user) {
	const owner = env.OWNER_EMAIL?.trim().toLowerCase();
	return Boolean(owner && user?.email && user.email.toLowerCase() === owner);
}
