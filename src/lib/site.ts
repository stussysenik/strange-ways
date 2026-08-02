/**
 * The site's facts, once.
 *
 * Every string a visitor reads that is *not* body copy lives here: the route
 * registry, the shop's hours, the contact block, the event list. The nav, the
 * footer, the status bar, and the calendar are all renderings of these values,
 * so a phone number typed once cannot disagree with a phone number typed twice.
 *
 * Body copy stays in the page that owns it, verbatim from the client, and is
 * catalogued in DOCS/CONTENT.md.
 */

/** A route is a directory on disk after `npm run build`. `/calendar` is a URL, not an anchor. */
export type Route = {
	/** the path, and therefore the directory name */
	readonly href: string;
	/** the nav label: a noun, never a sentence */
	readonly label: string;
	/** the one-line answer to "what is behind this link" — used as the page's own subtitle */
	readonly holds: string;
	/** primary nav, or footer only */
	readonly rank: 'primary' | 'secondary';
};

/**
 * Arrival order is the redesign's first argument.
 *
 * The live site opens with ABOUT · FAQ · SELL YOUR COLLECTIONS. Someone arriving
 * from an Instagram story needs to know what the place is, when it is open, and
 * what is on tonight — selling a collection is the fourth thing they might want,
 * not the third. `MORE ▾` is deleted: a dropdown holding two items costs more
 * than it saves.
 */
export const ROUTES = [
	{ href: '/', label: 'Home', holds: 'The room, the reel, tonight', rank: 'primary' },
	{ href: '/calendar', label: 'Calendar', holds: 'Every night of the week', rank: 'primary' },
	{ href: '/visit', label: 'Visit', holds: '335 South Davie Street', rank: 'primary' },
	{ href: '/about', label: 'About', holds: 'A third space in Greensboro', rank: 'primary' },
	{ href: '/subscriptions', label: 'Pull List', holds: 'Your books, every Wednesday', rank: 'primary' },
	{ href: '/shop', label: 'Shop', holds: 'Shirts and prints, online', rank: 'primary' },
	{ href: '/sell', label: 'Sell', holds: 'We buy collections', rank: 'secondary' },
	{ href: '/releases', label: 'Releases', holds: 'What landed this week', rank: 'secondary' },
	{ href: '/transmissions', label: 'Transmissions', holds: 'Texts from the shop', rank: 'secondary' },
	{ href: '/faq', label: 'FAQ', holds: 'Four questions, answered', rank: 'secondary' }
] as const satisfies readonly Route[];

export const PRIMARY = ROUTES.filter((r) => r.rank === 'primary' && r.href !== '/');
export const SECONDARY = ROUTES.filter((r) => r.rank === 'secondary');

/** The shop. Verbatim from strangewayscomics.com, captured 2026-08-02. */
export const SHOP = {
	name: 'Strange Ways Comics and More',
	short: 'Strange Ways',
	street: '335 South Davie Street',
	city: 'Greensboro',
	region: 'NC',
	postal: '27401',
	country: 'US',
	phone: '743-209-0940',
	phoneHref: 'tel:+17432090940',
	email: 'shop@strangewayscomics.com',
	emailHref: 'mailto:shop@strangewayscomics.com',
	/** IANA zone. The open/closed value is computed against the shop's clock, not the visitor's. */
	timezone: 'America/New_York',
	accolade: "Triad's Best Comic Book Store"
} as const;

/**
 * Opening hours, as a machine value.
 *
 * `OPEN TUESDAYS THROUGH SUNDAYS 12:00 PM - 7:00 PM` is a sentence on the live
 * site. Here it is a number so the status bar can say `OPEN · CLOSES 7:00 PM`
 * and be right, rather than saying the same sentence at 3am.
 *
 * Index is `Date.getDay()`: 0 Sunday … 6 Saturday. `null` is closed.
 */
export const HOURS: readonly (readonly [open: number, close: number] | null)[] = [
	[12, 19], // Sun
	null, //     Mon — closed
	[12, 19], // Tue
	[12, 19], // Wed
	[12, 19], // Thu
	[12, 19], // Fri
	[12, 19] //  Sat
];

export const HOURS_LINE = 'Tue – Sun · 12:00 – 19:00';

/** New comic book day. The one weekly beat the whole shop runs on. */
export const WEDNESDAY = 3;

export type Event = {
	/** ISO date, shop-local */
	readonly date: string;
	/** 24h start, shop-local */
	readonly start: string;
	readonly title: string;
	readonly venue: string;
	readonly note: string;
};

/**
 * Published events.
 *
 * One row at capture time, against a stated cadence of "every single night of
 * the week". The calendar page renders its real structure at zero rows rather
 * than apologising for an empty list — see /calendar.
 */
export const EVENTS = [
	{
		date: '2027-01-31',
		start: '21:00',
		title: 'FSPW Boxcar Slammasters',
		venue: 'Boxcar Bar and Arcade, Downtown Greensboro',
		note: "Fire Star Pro Wrestling's show. Strange Ways is there, giving away free comics."
	}
] as const satisfies readonly Event[];

/** What the shop carries, from the About copy. Used as the inventory ledger on /about. */
export const CARRIES = [
	'Comics',
	'Graphic novels',
	'Collectibles',
	'Vintage VHS',
	'Cult VHS',
	'TTRPG',
	'Sofubi vinyl',
	'Local zines'
] as const;

/** Recurring event kinds the shop names in its FAQ. Structure for a calendar that is not yet full. */
export const PROGRAMME = [
	'Graphic novel book club',
	'Movie night',
	'Wrestling PPV',
	'TTRPG night',
	'Art gallery'
] as const;

/** Formats a 24h hour as the shop writes it. */
export const clockLabel = (hour: number): string => {
	const suffix = hour >= 12 ? 'PM' : 'AM';
	const twelve = hour % 12 === 0 ? 12 : hour % 12;
	return `${twelve}:00 ${suffix}`;
};

export type Standing = {
	readonly open: boolean;
	/** the chrome value: `OPEN · CLOSES 7:00 PM` or `CLOSED · OPENS TUE 12:00 PM` */
	readonly label: string;
};

/**
 * Is the shop open right now.
 *
 * Reads the wall clock in the shop's timezone, not the visitor's, so a customer
 * in Berlin sees Greensboro's answer. Pure over an injected `now` so the gate
 * can prove all seven days without waiting a week.
 */
export const standing = (now: Date, timezone: string = SHOP.timezone): Standing => {
	const fmt = new Intl.DateTimeFormat('en-US', {
		timeZone: timezone,
		weekday: 'short',
		hour: 'numeric',
		hour12: false
	});
	const parts = Object.fromEntries(fmt.formatToParts(now).map((p) => [p.type, p.value]));
	const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
	const day = days.indexOf(parts.weekday as string);
	// Intl renders midnight as "24" in hour12:false; normalise it to 0.
	const hour = Number(parts.hour) % 24;

	const today = HOURS[day];
	if (today && hour >= today[0] && hour < today[1]) {
		return { open: true, label: `Open · closes ${clockLabel(today[1])}` };
	}

	// Walk forward to the next open door, at most a week.
	for (let ahead = 0; ahead < 8; ahead++) {
		const probe = (day + ahead) % 7;
		const window = HOURS[probe];
		if (!window) continue;
		if (ahead === 0 && hour >= window[1]) continue;
		const when = ahead === 0 ? 'today' : ahead === 1 ? 'tomorrow' : days[probe];
		return { open: false, label: `Closed · opens ${when} ${clockLabel(window[0])}` };
	}
	return { open: false, label: 'Closed' };
};
