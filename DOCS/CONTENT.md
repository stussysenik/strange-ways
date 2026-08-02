# Content

The client's own words, captured from `strangewayscomics.com` on 2026-08-02. Verbatim
where quoted. This file is the single home for client copy; pages read from it, never
paraphrase around it.

Source pages fetched: `/`, `/calendar`, `/new-page` (Sell), `/new-page94550e52`
(Subscriptions). `/shop-online`, `/blog`, `/weekly-email` are external or empty at time
of capture and are recorded as such.

## Identity

| Fact | Value |
|---|---|
| Name | Strange Ways Comics and More |
| Address | 335 South Davie Street, Greensboro, NC 27401, US |
| Phone | 743-209-0940 |
| Email | shop@strangewayscomics.com |
| Hours | Tuesday–Sunday, 12:00 PM – 7:00 PM |
| Instagram | @acmecomicsdtwn |
| Facebook | Acme Comics Downtown |
| Accolade | "TRIAD'S BEST COMIC BOOK STORE" |

The Instagram and Facebook handles belong to Acme Comics Downtown, the sibling store.
Recorded as found; **not** presented as the Strange Ways handle anywhere in the build.

## Brand assets

| Asset | File | Note |
|---|---|---|
| Wordmark, white line art | `assets/brand/horizontal+header.png` | bolt-S + STRANGE WAYS, transparent |
| Wordmark on grunge | `assets/brand/swforvidlogo.png` | 1080×1920, black concrete ground |
| Grunge ground | `assets/brand/DarkGrunge_Textures01.jpg` | 2302w |
| Hero video | `assets/brand/SLG51NiYSHesqsWDe0F4_SWvideoforsite-v.mp4` | VHS-transferred footage, scanlined |
| Hero poster | `assets/brand/SLG51NiYSHesqsWDe0F4_SWvideoforsite.v2.0000000.jpg` | 1920×1080 |

The mark is pure white line art with a black keyline on black. The palette follows it:
paper and ink, no third hue except state.

## Verbatim copy

### About

> Strange Ways Comics and More isn't just a comic book store, toy store, or video store.
> Strange Ways is a gathering space for those who have felt left out of conventional third
> space. We intend specialize in a diverse range of comics, graphic novels, collectibles,
> and vintage VHS tapes, ensuring there's something for everyone. From the latest in comics
> and graphic novels, to cult VHS, TTRPG necessities, Sofubi Vinyl Toys, Local Zines, and so
> much more.

> With events happening every night of the week, we want to foster a vibrant community
> where fans can connect, share, and celebrate their passion for everything they love.

> We can't wait to meet you!

`We intend specialize` is a typo in the source. Fixed to `We specialize` in the build and
flagged here so the client can veto the fix.

### FAQ — four questions, verbatim

**WHAT EXACTLY IS STRANGE WAYS?**
> Strange Ways is something new. We're not just a comic book store or toy store. Strange
> Ways is a gathering place for those desperately looking for a third space. We're actively
> updating the inventory that we carry and the events that we hold because we want YOU to
> feel like you belong!

**YOU GUYS HAVE EVENTS?**
> Yes! We intend to host events every single night of the week! Graphic Novel Book Clubs,
> Movie Nights, Wrestling PPV Streaming, TTRPG Nights, Art Galleries, and so much more!

**DO YOU OFFER SUBSCRIPTION SERVICES?**
> We offer subscriptions to all upcoming comic books and graphic novels as well as
> periodicals like Fangoria, Thrasher Magazine, and more!

**CAN I SELL MY COLLECTIBLES TO YOU?**
> Absolutely! We want to take care of the items you've loved and put them in the hands of
> others who will love them in the years to come! We're always looking to expand our
> collection.

### Sell your collections

> Classic Comics? Vintage VHS Tapes? Old School Action Figures? We're always buying! Our
> goal is to take care of your collections! You've loved them and we want to connect them
> with someone else who will love them too!

Call to action, verbatim: **SET UP AN APPOINTMENT**

### Subscriptions

> Managing your pull list Strange Ways has never been easier.

> In fact, it's why we were voted the TRIAD'S BEST COMIC BOOK STORE!

> Using the free League of Comic Geeks app, you can subscribe to ongoing series, drop titles
> you no longer want, browse upcoming releases, track your collection, and make special
> requests for upcoming titles or graphic novels anytime/anyplace from your phone or
> computer.

> Simply create a free account and connect your League account to Strange Ways Comics & More.
> It's that simple!

> We'll do the lifting and make sure your favorite books are ready and waiting each Wednesday.
> It's the easiest way to stay organized, discover new comics, and never miss what you want!

Call to action, verbatim: **STRANGE WAYS ON LEAGUE OF COMIC GEEKS**

### Contact block

Heading, verbatim: **BANG OUR LINE!**
> Questions? Comments? Concerns? Hit us up!

### Calendar

One event published at time of capture.

| Date | Time | Title | Where |
|---|---|---|---|
| January 31 | 9:00 PM | FSPW BOXCAR SLAMMASTERS | Boxcar Bar and Arcade, Downtown Greensboro |

> Strange Ways Comics will be present at Boxcar Bar and Arcade in Downtown Greensboro for
> Fire Star Pro Wrestling's event, giving away free comics.

The client's stated cadence is "events every single night of the week" and the published
calendar holds one event. The calendar page is built to show real structure at zero rows
and to fill from one array — see `src/data/events.mjs`.

## The client's own information architecture, as found

```
ABOUT · FAQ · SELL YOUR COLLECTIONS · EVENTS · SUBSCRIPTIONS · SHOP ONLINE ·
NEW RELEASES · GET TEXTED STRANGE TRANSMISSIONS · MORE ▾
```

Nine top-level items, one of them a dropdown holding two of the other nine. `ABOUT` and
`FAQ` are same-page anchors while the rest are routes, so the nav mixes two kinds of
destination without marking which is which.

## The reorganisation

Arrival order is the change. A first-time visitor arriving from an Instagram story does not
need `SELL YOUR COLLECTIONS` in position three; they need to know what the place is, when
it is open, and what is on tonight.

| Route | Holds | Was |
|---|---|---|
| `/` | The one-pager. Video, what it is, tonight, hours, the rest as sections. | `/#dm` |
| `/about` | The gathering-space copy, the inventory list, the room. | `/#about` |
| `/calendar` | Every event, by date. | `/calendar` |
| `/subscriptions` | Pull list, League of Comic Geeks, Wednesday. | `/new-page94550e52` |
| `/sell` | Buying collections, appointment. | `/new-page` |
| `/shop` | Online storefront. | `/shop-online` |
| `/releases` | What landed this Wednesday. | `/blog` |
| `/visit` | Address, hours, phone, map, parking. | footer only |
| `/transmissions` | SMS list signup. | `/weekly-email` |
| `/faq` | The four questions. | `/#faqs` |

`/visit` is new: hours and address were footer-only, and they are the two facts a visitor
most often arrives for. `MORE ▾` is deleted — a dropdown holding two items is a dropdown
that costs more than it saves.
