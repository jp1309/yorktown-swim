# Yorktown Swim & Dive | 2026–27

[Open the Yorktown Swim & Dive dashboard](https://jp1309.github.io/yorktown-swim/)

An independent English-language results dashboard for Yorktown High School swimmers, divers, families and staff. Check the official meet sheets if a result appears incorrect. For offline use, open **index.html** in a browser. It works offline with no installation, analytics or remote dependencies. The hosted version includes a Share button to copy a link to the current meet, event or athlete.

## Coverage

**Overall** is the default view. It combines the swimming and diving team points for each meet. Girls and boys have separate records. The other two views isolate the points earned in one discipline. The results below show Yorktown first.

| Date | Opponent | Girls swim | Girls dive | Girls overall | Boys swim | Boys dive | Boys overall |
|---|---|---|---|---|---|---|---|
| Dec 5, 2026 | McLean | 119–167 | 8–15 | **127–182** | 129–157 | 7–21 | **136–178** |
| Dec 11, 2026 | Wakefield | 142–144 | 14–9 | **156–153** | 194–87 | 17–12 | **211–99** |
| Dec 12, 2026 | Marshall | 122–164 | 14–12 | **136–176** | 170–116 | 15–8 | **185–124** |

Diving profiles show the 1-meter score, change from the previous meet, place and points awarded to Yorktown. Higher dive scores are better. Swimming profiles show times in short course yards. Lower times are better.

The posted PDF results determine time, place, lane, points and relay order. The corresponding Boys and Girls Excel entry sheets help identify abbreviated names. Entries that changed on race day follow the PDF. No attendance sheets or source documents are included.

- Each relay contributes to team totals once. Its four swimmers see a team time and leg order on their profiles. No split times are inferred.
- Individual points exclude relays. DQ entries are displayed and excluded from time comparisons. Season leaders are the fastest valid individual times. Equal times share a rank in the event view.
- Time changes compare consecutive valid swims for the same swimmer and event. They are calculated in hundredths of a second.
- Profiles show a first name and one surname. Compound surnames stay together. Search accepts known spelling variants from the results and entry sheets. The Elaine Komis profile provisionally includes the Marshall results listed as Laine Komis. Check the next roster and results for evidence that these names refer to one athlete or two. Preserve the original entries for future review.
- Anyone with the public address can see the dashboard and the data in its source. A search indexing opt-out is included. Names and results are public.

## Adding a meet

Use the same short course dual-meet format. Edit the following arrays in index.html and keep the original documents offline.

1. Append the opponent name, ISO date and venue to `meets`. Give repeat opponents distinct labels for the URL.
2. Append an object to `opponents` mapping event numbers to the opponent's published swimming points.
3. Add a row per Yorktown start to `entries`. Fields are the zero-based meet index, event number, lane, names in swim order, time or status, place and awarded points. Place is null for DQ. Record events 9 and 10 separately in `diveEntries` with meet index, event number, athlete label, dive score, place and team points. Add the opponent’s points by event to `diveOpp`. Keep subdivisions in hundredths, including trailing zeroes.
4. Check names, relay substitutions and close finishes against the posted results. Use existing display names for returning swimmers. The legacyNames dictionary keeps earlier profile links and result rows working. Add confirmed spelling variants to nameVariants. Check the team roster before combining two profiles. Never paste whole spreadsheets or untrusted markup into the site.
5. Add the swimming, diving and combined pairs to `checkedScores`, `diving` and `official` respectively in verify.mjs and run `node verify.mjs` with Node.js 18 or newer. Confirm each subtotal independently from the meet sheet.
6. Commit the changes on the Pages branch. The dashboard is static and updates only when new results are added.

## Publishing

Use GitHub Pages with the main branch and the repository root as the publishing source. No build step is necessary. Only the HTML file is needed for the site to run. The verification script and this guide are for maintenance.

The banner switches with the selected team. Both swimming images are original generated illustrations and neither depicts a team member. DM Sans and Barlow Condensed are embedded with their SIL Open Font License notices in the HTML source.

The header uses the [Yorktown High School logo](https://yhs.apsva.us/wp-content/uploads/sites/41/2023/12/yorktown-logo.png) from the [school website](https://yhs.apsva.us/). Both teams use the same unmodified PNG. The browser tab shows the shield portion. This independent dashboard is not an official school publication.
