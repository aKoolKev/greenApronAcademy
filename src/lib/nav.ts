import { resolve } from '$app/paths';
import { CircleUserRound, Coffee, NotebookText } from '@lucide/svelte';

// The app's main destinations, shared by the mobile bottom bar and the desktop header so both
// always show the same tabs. Plain functions: each component keeps its own $derived, so
// reactivity stays in the component. Phones fit 5 tabs; mark extras desktopOnly.
// Sign in isn't a tab: only the owner signs in (to edit drinks), from the footer's link.

export interface NavLink {
	label: string;
	href: ReturnType<typeof resolve>;
	icon: typeof Coffee;
	/** Only in the desktop header, not the phone's bottom bar */
	desktopOnly?: boolean;
	/** Shows the user's profile picture in place of the icon, once there is one (page.data.avatarUrl) */
	avatar?: boolean;
}

/** Tabs for the current user; Profile only shows once signed in. */
export function navLinks(signedIn: boolean): NavLink[] {
	const links: NavLink[] = [
		{ label: 'Practice', href: resolve('/'), icon: Coffee },
		{ label: 'Menu', href: resolve('/menu'), icon: NotebookText }
	];
	if (signedIn) {
		links.push({
			label: 'Profile',
			href: resolve('/profile'),
			icon: CircleUserRound,
			avatar: true
		});
	}
	return links;
}

/** Whether a tab matches the current page. "/" must match exactly, since every path
 *  starts with it; other tabs also match their sub-paths. */
export function isActive(href: string, pathname: string) {
	if (href === resolve('/')) return pathname === href;
	return pathname === href || pathname.startsWith(href + '/');
}
