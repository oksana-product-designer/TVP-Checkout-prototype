# TVP Checkout: Design Specification

Visual design only: layout, tokens, components, states, screens. Behavior and requirements are in `prd.md`.
Figma file: https://www.figma.com/design/4cN2sjeRxYOB0Tfjh6gRKr/TVP (key `4cN2sjeRxYOB0Tfjh6gRKr`); current screens on page `Checkout flow – v3` (desktop 1440 wide, plus a 375-wide mobile section), components on `Components`. The older `Designs` page is out of date. Font: Source Sans Pro (400, 600, 700; listed as "Source Sans 3" on Google Fonts).
Use the exact component names below in code. Never hardcode colors, sizes, or spacing: use the tokens. If this file and Figma disagree, Figma wins. **[placeholder]** = sample copy or data.

## 1. Page anatomy (same on every step)
- **Top bar:** 48 high, `accent/primary`. TVP logo (119x36) at x=156. Centered white text "Talk to a person 24/7 at 1-833-TVP-VISA (887-8472)".
- **Step bar:** 88 high, transparent. "Back" link (arrow + text, brand blue) at x=40. Step indicator 1128 wide from x=156: 1px blue line through the marker centers, equal-width steps, 24px marker above the label. Reached steps, including the current one, keep a blue circle with the step number. Switching steps does not change the marker; only the current label is bold. Upcoming = white circle, gray border, number. A step already reached, including the current step, is a button and opens that step. A step not yet reached is not clickable.
- **Hero:** `surface/page` background. Trust badge pill (366x48) "Trusted by over 1 million customers for 20 years", then the page title (`display`), centered.
- **Grid:** side margins 156. Main column **696**, gutter **24**, sidebar **408** (total 1128). Main column: cards stacked with 16 gaps, then 40 below, the Previous/Next bar.
- **Sidebar:** Order summary card, then two assurance lines (inset 32, 8 apart): "Safe and secure payment", "14-day money-back guarantee". Page below the hero is white; the hero gray runs behind the top of the content.

## 2. Tokens
Suggested CSS variables: style name with `/` replaced by `-`, for example `--color-brand-primary`.

### 2.1 Color
| Token | Value | Use |
|---|---|---|
| `brand/primary`, `brand/pressed` | `#0059AC`, `#003F7D` | Current step, links, focus ring, checked checkbox, feature check icons |
| `accent/primary`, `accent/hover`, `accent/pressed` | `#F48120`, `#DC6910`, `#C45A00` | Top bar, primary button, selected option border and text, "Most popular" banner, "Add an applicant" link |
| `accent/subtle` | `#F48120` at 10% | Fill of a selected option or pricing card |
| `text/primary`, `text/secondary` | `#222222`, `#222222` at 75% | Body text; labels and descriptions |
| `text/on-dark`, `text/link` | `#FFFFFF`, `#0059AC` | Text on blue or orange; links |
| `text/danger`, `text/success` | `#CD3739`, `#1E7B3A` | Errors and asterisks; discounts, success, "(free)" |
| `text/disabled`, `icon/disabled` | `#222222` at 40% | Disabled text and icons |
| `surface/page`, `surface/card` | `#F4F6F7`, `#FFFFFF` | Hero, hover fills, unselected pricing cards, disabled fields; cards and inputs |
| `surface/popover` | black at 80% | Popover fill; text is `text/on-dark` |
| `surface/badge` | `#FDBD22` at 10% | Trust badge icon circle |
| `surface/danger-subtle`, `surface/success-subtle` | `#CD3739`, `#1E7B3A` at 10% | Error and success badge fills |
| `surface/brand-subtle` | `#0059AC` at 10% | Fill of the "Fastest" and "Cheapest" badges in dropdown options; text is `brand/primary` |
| `border/default` | `#8A8A8A` | Control borders (3.45:1 on white) |
| `border/strong` | `#222222` at 75% | Hover and filled borders, inactive step circle |
| `border/divider` | `#DBDBDB` | Dividers, disabled borders |
| `border/danger`, `border/success` | `#CD3739`, `#1E7B3A` | Error and valid input borders |
| `icon/primary`, `icon/secondary`, `icon/on-dark` | `#222222`, `#222222` at 75%, `#FFFFFF` | Icons |

### 2.2 Typography (Source Sans Pro)
| Style | Weight, size/line | Letter spacing | Use |
|---|---|---|---|
| `display` | Regular 40/48 | -2% | Page title |
| `amount` | Regular 32/32 | -2% | Totals, package price |
| `heading/large` | SemiBold 24/32 | -2% | Accordion title, Free row name |
| `heading` | SemiBold 20/24 | -2% | Card and section titles, plan names |
| `body/regular`, `body/strong` | Regular, SemiBold 16/24 | -2% | Body, input values; emphasis, summary rows |
| `body/link`, `button/underline` | SemiBold, underlined 16/24, 16/16 | -2% | Inline links; link hover |
| `link/small` | SemiBold, underlined 14/16 | +1% | Inline link next to 14px text, such as "Learn more" after a checkbox label (Text link size Small). Not in Figma yet |
| `button`, `label/regular` | SemiBold, Regular 16/16 | -2% | Buttons; inactive steps |
| `label/caps` | SemiBold 14/16, UPPERCASE | +1% | Field labels |
| `label/small` | SemiBold 14/16 | +1% | Badges, step numbers, weekday headers |
| `caption` | Regular 14/20 | +1% | Helper and error text, feature items |

### 2.3 Spacing, shape, elevation
- Spacing (px): 4, 8, 12, 16, 24, 32, 40. Card padding 32. Field gap 16. Section gap 24. Label to input 8. Section header to content 16.
- Radius 4 (cards, inputs, buttons); 999 (badges, pills, step circles). Controls 40 high; small controls 32; link buttons 24. Strokes 1px.
- `shadow/lg` = 0/16/32 black 8% (cards). `shadow/sm` = 0/4/8 black 5% (trust badge).
- Focus: 2px `brand/primary` ring outside the control (checkbox: around a 24x24 area).
- Icons: lucide-style 16px, 2px stroke, round caps: arrow-left, arrow-right, plus, chevron-up and down, info, check, tag, x, calendar, circle-alert, credit-card. Custom: verified-shield, money-back (20px), award. Logos: TVP, PayPal, PayPal Credit, Google Pay (96x24).

## 3. Shared patterns
- **Field states** (Text, Select, Date): Default `border/default`; Hover `border/strong`; Focus 2px blue ring; Filled `border/strong` and primary text; Error `border/danger` with red message below; Success `border/success` with check icon and green message; Disabled `border/divider`, `surface/page` fill, 40% text.
- **Field anatomy:** label above in `label/caps`, red asterisk if required, optional info icon at the far right of the label row. Hover or focus on an info icon that has text opens a Popover above the icon. Escape closes it. Select has a chevron, Date a calendar icon. Widths: 308 in two-column rows, 200 in three-column rows, 632 full. Messages are sentence case, `caption`, 8 under the box.
- **Single choice:** unselected = `border/default`; selected = 1px `accent/primary` border, `accent/subtle` fill where there is room, plus a check and the word "Selected".
- **Status badge:** pill with icon and label. Error: red on `surface/danger-subtle` ("5 errors"). Success: green on `surface/success-subtle` ("Complete").

## 4. Components (Figma `Components` page)
| Component | Variants | Props and notes |
|---|---|---|
| **Button** | Type: Primary, Secondary, Link, Link accent, Link danger. Size: Default, Small. State: Default, Hover, Pressed, Focus, Disabled | Label, optional leading and trailing icons. Default Primary and Secondary are 40 high, padding 12/16, gap 8. Small is Primary and Secondary only, 32 high, padding 8/16, same gap and colors. Primary `accent/primary` with white text (hover and pressed darker, disabled `border/divider` fill). Secondary white with `border/default`. Link types stay 24 high and have no Small variant. Link danger is `text/danger` with an underline on hover; it is not in the Figma set and is used for Remove |
| **Text link** | State: Default, Hover, Pressed, Focus, Disabled. Size: Default, Small | Label. `body/link` (Small: `link/small`), `text/link`, darker on hover and pressed |
| **Input field** | Type: Text, Select, Date. State: Default, Hover, Focus, Filled, Error, Disabled, Success | Label, Required, Info icon, Value, Helper text and Show helper text, Error message, Success message. Info icon with text uses Popover |
| **Popover** | none | Text. An info trigger; the panel opens above the icon on hover and focus, 8 above it, and closes on Escape. Fill `surface/popover`, text `text/on-dark`, `caption`, padding 12, radius 4, `shadow/lg`. Not in the Figma set |
| **Checkbox** | Checked: False, True. State: Default, Hover, Focus, Disabled, Error. Description: False, True | Label, Show label, Error message, Description text, Show title, Title, Title required, Title info icon. 16px box in a 24px focus area; checked fill `brand/primary`; description sits 16 below the row |
| **Button group item** | Selected: False, True. State: Default, Hover, Pressed, Focus, Disabled. Content: Text, Logo | Label and icons, or a swappable Logo (96px logo, 16 side padding). 40 high. Selected: filled `accent/primary` with `text/on-dark` semibold text, like the Primary button; hover `accent/hover`, pressed `accent/pressed`. The Figma component still shows the older outlined style (orange border and text). |
| **Button group** | Full width: False, True | Slot `Options`; items share the width. Default gap 8 (same as the service choice chips), for a group that shares a row with other fields, such as Translation's service level. Full width (`fullWidth`): a group that spans the whole section keeps a 16 gap, such as the corporate account question. The selected style is the same in both. The Figma component shows 16 only. |
| **Badge** | Type: Error, Success | Label, Show icon |
| **Step marker**, **Step** | State: Current, Upcoming, Completed | Number (marker), Label (step). Reached and current markers stay numbered blue circles. Only the current label is bold |
| **Chevron toggle** | State: Open, Closed | 16px chevron |
| **Divider** | none | 1px `border/divider` |
| **Calendar day**, **Calendar** | Day state: Default, Hover, Today, Selected, Disabled, Outside | Day cell 40x40, radius 4; Today has a blue outline and bold text; Selected is blue with white text. Calendar is 308 wide with `shadow/lg`, padding 16, prev and next arrows, a month title (prop Month), a Mon to Sun row, six week rows |
| **Trust badge**, **Assurance item** | none | White pill with `shadow/sm`, 32px icon circle, text; assurance is a 20px icon plus `body/strong` text. Label and Icon props |
| **Summary row** | Level: 1, 2, 3 (indent 0, 12, 24). Chevron: None, Closed, Open | Label, Price, Show price, Show chevron. A 16px chevron slot is always reserved so labels line up. Levels 1 and 2 SemiBold, level 3 Regular; price right-aligned |
| **Summary group** | Level: 1, 2. State: Open, Closed | Parent row plus slot `Children` shown when open. Default is Closed |
| **Total row** | none | "Order total:" and Amount (`amount` style) |
| **Order summary** | none | 408 wide, padding 32, `shadow/lg`; title, slot `Rows`, divider, Total row. The title is plain text. Applicant rows are listed; their chevron opens and closes the services. With one Applicant the row starts open; with several, each starts collapsed. The promo area was removed from the summary; the promo code now lives on the Payment page. The selected VIP package is one level-1 row after the Applicant groups, priced once for the order. Additional services on the VIP step are not summary rows. Each selected shipping method is another level-1 row after that. A validated corporate account adds a level-1 row, "Corporate account (20% off)", and an applied promo code adds one after it ("Promo test0 (10% off)"); both show the discount in `text/success`. Rows are 4 apart everywhere, including between Applicants. The gap between the last Applicant and the first order-level row (VIP package) is 16. The gap between the last order-level row and the first discount row is 8 |
| **Summary sidebar** | none | Order summary plus the two assurance lines |
| **Card** | none | White, radius 4, padding 32, `shadow/lg`; slot `Content`, 24 gap. Every form card |
| **Form section** | none | Show divider (24 around it), Show header; slot `Content`, 16 gap. Sections after the first in a card get the divider |
| **Section header**, **Form row** | none | Title (`heading`) with optional action link (Link accent, plus icon); Form row has slot `Fields`, items share the width, 16 gap |
| **Accordion header** | State: Open, Closed | Title (24px SemiBold), 20px chevron, optional status Badge at the right |
| **Corporate account** | State: No, Yes, Yes filled, Yes error, Yes valid, Yes invalid | Question, Button group, optional Account number field and Check account button |
| **Pricing card** | Orientation: Vertical (200 wide), Horizontal (632 wide). State: Inactive, Active | Name, Tagline, Price, Price note, Lead, Show price, Show lead, Show banner, Banner label; slot `Features`; exposed Select button |
| **Header**, **Step indicator**, **Step navigation** | Navigation: Step First or Other, Next Enabled or Disabled | Header: top bar, back link, indicator. Reached steps and the current step in the indicator are buttons; later steps are not clickable. Navigation 696 wide: "Back" (Secondary) left, "Next step" (Primary, arrow) right; First hides Back |

**Pricing card detail.** Vertical: 24 banner row on top (empty spacer, or an orange strip with the label), body padding 16/12 with radius 0/0/4/4. Order: name (`heading`, centered, secondary), price on one line, full-width Select button (Button size Small), tagline (`body/strong`), lead (`caption`), features slot (4 apart), "N more" link. The price line can carry a note beside the amount, "per applicant" (VIP Concierge). Executive Club shows an info tooltip icon next to the price instead, with "Available during 1 year after ordering". VIP Concierge is charged per Applicant in the summary row; Executive Club once per order. VIP Lite shows $0 with $99 crossed out. Inactive: `surface/page` fill, no border, Secondary Select button. Active: `accent/subtle`, 1px orange border, Secondary Select button reading "Selected" with a check, outlined with a 1px `accent/primary` border (all states) and `text/primary` label and check, no orange fill. Feature item: 12px check icon in `icon/primary` (black) in a 16px box with no background fill in any state, and a `caption` label.

**Delivery detail.** Documents delivery: "How will you send your documents?" and "How should we return them?", each a required select, 308 wide. Both question labels are sentence case, not `label/caps`. The summary rows stay "Ship to us" and "Ship back to you". How will you send your documents? offers Fedex 2nd Day Shipping ($24), FedEx Priority (morning) Overnight ($49), I will ship on my own, Personal Delivery To TVP VIP Office, and Personal Delivery To TVP Authorized Location. How should we return them? offers FedEx 2nd Day Shipping ($24), FedEx Priority (morning) Overnight ($49), FedEx Saturday Priority Overnight ($79), Personal Pickup From TVP VIP Office, Personal Pickup From TVP Authorized Location, and I will provide a pre-paid, pre-addressed return label. Options without a price in the label are $0 **[placeholder]**. **Drop-off and pickup card.** Shown under Documents delivery when either select is a TVP office option. Section title "Drop-off and pickup"; when only one field is shown, it takes that field's name ("Drop-off location" or "Pickup location"). One row with "Drop-off location" and "Pickup location", each a required Input field Select with search (same as the country selects), 308 wide, placeholder "Search VIP offices" or "Search authorized locations", matching the list, options "City, ST (street)". When both are needed, Drop-off is on the left and Pickup on the right. When only one is needed, it sits in the left column at half width, and the right column stays empty. A VIP option lists the 9 VIP offices; an authorized option lists the 182 authorized locations (VIP duplicates removed). Choosing a drop-off fills Pickup with the same office, still editable. Errors "Select a drop-off location" and "Select a pickup location". **Delivery address (hidden for now).** The card below is switched off with `SHOW_DELIVERY_ADDRESS = false` in `src/state/validation.js`; the code is kept. When it is switched on: the Delivery address card is hidden until at least one select is FedEx, shipping on your own, a pre-paid return label, or an authorized location. Personal Delivery To TVP VIP Office and Personal Pickup From TVP VIP Office do not show it. It also stays hidden when "I will ship on my own" is paired with "Personal Pickup From TVP VIP Office" or "Personal Pickup From TVP Authorized Location". While it is hidden, the address is not validated and any entered values are kept. When it is shown, the address fields are active. Delivery address, in order: Full name and Phone number (308 each, both required); Company, full width, optional, no asterisk; Street address, full width, required; City and State (required select of the 50 states and the District of Columbia); Country and Zip code. Country is a disabled text field, still marked required, value "United States". Phone uses the Step 1 mask `(000) 000 00 00` and the message "Enter a 10-digit US phone number." An incomplete phone shows that message as soon as the field has a value. Zip accepts digits only, exactly 5 (ZIP+4 is not accepted), message "Enter a valid ZIP code". Full name needs two letter-only words, message "Enter a first and last name using letters only". City offers up to 8 suggestions that start with the typed text; choosing one fills City and State. Company is never an error; the Errors screen leaves it in the default state.

**Services in the summary.** Each service line lists the chosen options joined with " - ", skipping parts not chosen yet: "Passport renewal - 28 pages - 2 weeks"; "Visa China - Tourist Regular - Multiple - 2 weeks" (no validity period); "Legalization Ukraine - 3 documents - 1 week"; "Translation French - 2-3 pages - Expedited". Descriptions are not shown. Long labels wrap. **Shipping in the summary.** A selected method adds one order-level row, "Ship to us (FedEx 2nd Day)" or "Ship back to you (FedEx Overnight)", after the Applicant groups and the VIP row. The price is once per order. VIP Concierge shows FedEx 2nd Day at $0.00 both ways; Priority Overnight stays $49 and Saturday Priority Overnight stays $79. Executive Club shows FedEx Priority Overnight at $0.00 both ways; 2nd Day stays $24 and Saturday Priority Overnight stays $79. VIP Lite pays the mock shipping price. The Delivery screens omit these rows and show the placeholder total $639.50. The Order summary component includes the row labels, but every amount on that component is also $639.50. Use the selector amounts, $24, $49, and $79, not $639.50.

## 5. Screens and states
Each step has a default screen plus filled (valid) and error screens, all on the page anatomy above.
- **Step 1:** affiliate banner first (hidden in the prototype for now with `SHOW_AFFILIATE_BANNER = false`; Figma still shows it): a standard Card (white, radius 4, padding 32, `shadow/lg`) with the affiliate logo (40 high) and a `body/regular` description in one row, 24 apart **[placeholder]**. Then the Timeline card (titled "Timeline", formerly "Trip dates"; only "Date you need the documents back", half width; the Travel date field was removed), then the "Applicant's details" card (rows First/Last, Nationality/State), then a "Contact info" card (one Form row: Phone number and Email address, both required with an info icon; phone mask `(000) 000 00 00` on every phone field; the SMS checkbox stays hidden), then the corporate-account card last (Button group; when No is selected, a checkbox "Email me about business accounts" followed by a "Learn more" Text link with no destination yet **[placeholder]**; Yes hides that checkbox and adds the Account number field and Check account button). Date fields open the calendar 4 under the focused field. Screens: No account, Yes empty, Yes error, Yes filled, All filled, All errors, Date picker open.
- **Processing speed dropdown:** options that cannot meet the documents-back date are not shown. Each option shows a starting price on the right, such as "from $20", in bold **[placeholder]**. An option shows one badge after the label. Fastest and Cheapest use `brand/primary` on `surface/brand-subtle`. Recommended is the Success badge without an icon, and it replaces Fastest or Cheapest on that option. The price does not change the order total.
- **Step 2:** One Applicant: one card, no accordion. Several Applicants: one card per Applicant with an accordion header; only one open at a time; closed cards show only the header (96 high); badge shows "N errors" or "Complete". Services are choice chips: Passport, Visa, Legalization, and Translation. Chips are 32 high, with 8/12 padding. An unselected chip is filled with `surface/page` and shows a plus icon. Hover and pressed use `border/divider`. A chosen chip is filled with the accent color and shows a check icon; choosing it again removes it, with the same confirmation as Remove when details are entered. Nothing is chosen by default. Each chosen Passport or Visa section sits in a `surface/page` box with a `border/divider` edge, radius 4, and 24 padding. Those boxes replace the section dividers; 24 separates the chips from the first box and each box from the next. Each Passport or Visa box has a Remove link. If a passport service or a country is already chosen, Remove opens a confirmation dialog; otherwise it clears the service immediately. The Passport section is titled Passport and shows a Select a passport service dropdown, then Number of pages (28 Pages preselected) and Processing speed, then the Passport Card additional option. The Visa section is titled Visa and shows a Select a country dropdown; after a country is chosen, the visa fields have no separate title: Visa type, Processing speed, Number of entries, and Validity period, then an "Additional services" Checkbox "Add Arrival Card (+$30)" with a description, same as the Passport Card add-on (optional, unchecked by default). Select a passport service and Select a country always stay enabled; changing them keeps the details already entered in that box (see the PRD). The preset 28 pages does not disable it by itself. Passport and Visa must be filled in. The card is titled "Select services to get started". With none chosen, Next reveals that same message. Screens: single Default, Filled, Errors; multiple Default, Filled, Errors, each with Applicant 1 open, Applicant 2 open, All collapsed. Passport and Visa can repeat (Legalization and Translation cannot): a Link accent button with a trailing plus (as "Add an applicant"), "Add another passport service" or "Add another visa", sits at the bottom of the last box of its kind, left aligned; extra boxes are titled Passport 1, Passport 2, and so on. Legalization box, in order: country Select "Documents to be used in" at half width (the other column stays empty on desktop); "Number of documents to be legalized" and "Processing speed" Selects on one row; an optional full-width Input field "Description of documents to be legalized". Translation box, in order: searchable Select "Language (English from/to)" and Select "Number of pages to be translated" (1, 2-3, 4-5) on one row, with an info icon on the pages label (Input field `infoIcon`, same tooltip as other labels): "If you need more than 5 pages, please contact us at info@travelvisapro.com or call 1-833-TVP-VISA for a fast quote."; then "Service level" as a one-line label in `label/caps` style above a Standard/Expedited Button group (default Standard), and on the same row a disabled "Processing time" Select that shows the one time matching the pages and level; an optional full-width Input field "Description of documents to be translated" with placeholder "Please be specific".
- **Step 3:** one Card titled "Select a package" with three vertical Pricing cards (none selected by default, VIP Concierge with "Most popular" banner, Executive Club; 16 gap, equal height). VIP Lite includes the former Free services and shows $0 with $99 crossed out. Selecting that package again clears it. The former "Additional services" checkbox section under the cards was removed. A selected package disables that section and shows every box checked. Screens: Default (nothing selected), Concierge selected (adds a "VIP Concierge" summary row at the package price, once per order).
- **Step 4:** page title "Delivery". "Documents delivery" card (two required selects in a row). A "Drop-off and pickup" card with Drop-off and Pickup location selects appears for TVP office options. The "Delivery address" card is hidden for now (`SHOW_DELIVERY_ADDRESS`); when switched on it is hidden until at least one method is FedEx, shipping on your own, a pre-paid return label, or an authorized location. It stays hidden when "I will ship on my own" is paired with a TVP pickup. Screens: Default, Filled, Errors. When every chosen service is an online visa (visa type name contains "Online"), Next on VIP Services opens Review and this step shows one card that names each online visa, for example "No shipping is needed for the Afghanistan tourist visa (online)." A passport or a regular visa brings the form back. See Delivery detail above.
- **Step 5:** page title "Review your order", subtitle "Check your details before you pay." in `text/secondary`. Four Cards, read from the order: Trip and applicants, Services, VIP package, and Delivery. Each card header has the title on the left and an Edit Link button on the right that opens that step. Rows are a definition list: labels about 180px in `text/secondary`, values in `text/primary`, 8 apart. On Trip and applicants, a Divider separates the trip rows from each applicant, with 24 of space around the line. On Services, the same Divider separates applicants. Applicant sub-headings use `body/strong`. Missing values show "Not provided". No errors and no terms checkbox. Primary action "Continue to payment", always enabled. The same label is used in `MobileTotalBar`. At 639px and below each label sits above its value, 4 apart (Review row component, Layout=Stacked). The order summary sidebar stays on desktop. Last, a "Note to the order" Card: an optional full-width Input field "Note", always shown, no asterisk, no link or Remove control.
- **Step 6:** page title "Payment". First a Card "Promo code": a Promo code field and a Secondary "Apply" button side by side (same pattern as the corporate Account number and Check account), Success state and "Applied" once accepted. Then one Card holding a mocked Braintree Drop-in (`BraintreeDropIn`, Payment step only, built from our tokens; not a design-system component) and the legal line under it. The widget shows the chosen method as a sheet: `border/divider` frame, radius 4; a header strip on `surface/page` with the method mark (credit-card icon or logo) and the title ("Pay with card", "PayPal", "PayPal Credit", "Google Pay"), semibold body; a 16-padded body. The widget opens with no method chosen, on "Choose a way to pay" (semibold body) and a bordered list of the four methods (as on travelvisapro.com): rows on `surface/page`, `border/divider` between them, 16 padding, `border/divider` fill on hover, focus ring inset; each row has an 80-wide mark column (card drawing in `icon/secondary`, PayPal monogram, PayPal Credit logo, Google Pay logo in an outlined pill) then the method name in body text. Picking a row opens that sheet. Under it (8 gap) sits a full-width `surface/page` strip, radius 4, padding 16, with a centered Link Button "Choose another way to pay" with a leading arrow-left icon; it brings the list back. In the reopened list, the current method's name is semibold with a check icon in `brand/primary` at the right (`aria-current`). The legal line sits under the strip, only while a sheet is shown. With no method chosen, Place order reveals "Choose a way to pay" in danger text under the list, and the list border turns `border/danger`. By Card: Card number (credit-card icon), Expiration date and CVV; "Place order" disabled until valid. Other methods: logo and one-line explanation in the sheet, enabled method-specific button **[placeholder]**.

## 6. Figma screen index (page `Checkout flow – v3`, `445:21985`)
Node IDs use `484:18044` in the API and `node-id=484-18044` in URLs. Desktop section "Desktop flow" `445:21986`; mobile section "Mobile flow – sticky total bar" `445:22339`. Mobile frames have the same names with the prefix "Mobile (sticky bar) / ", and each step adds an "Order summary open" frame.

| Screen | Desktop | Mobile |
|---|---|---|
| Step 1 / Default | `484:18044` | `445:22340` |
| Step 1 / Corporate account validated | `484:18105` | `445:22375` |
| Step 1 / All filled | `484:18166` | `445:22410` |
| Step 1 / All errors | `484:18227` | `445:22445` |
| Step 1 / Two applicants | `484:18288` | `445:22480` |
| Step 1 / Remove applicant confirmation | `484:18360` | `445:22515` |
| Step 1 / Date picker open | `484:18434` | `445:22552` |
| Step 1 / Email info popover | `484:17414` | `484:17674` |
| Step 1 / All filled / Order summary open | – | `445:23370` |
| Step 2 / Single applicant / Default | `445:22095` | `445:22624` |
| Step 2 / Single applicant / Filled | `445:22105` | `445:22656` |
| Step 2 / Single applicant / Errors | `445:22115` | `445:22688` |
| Step 2 / Multiple applicants / Applicant 1 open | `445:22125` | `445:22720` |
| Step 2 / Multiple applicants / All collapsed with errors | `445:22136` | `445:22753` |
| Step 2 / Single applicant / Processing speed open | `445:22147` | `445:22786` |
| Step 2 / Single applicant / Filled / Order summary open | – | `445:23410` |
| Step 3 / No package selected (default) | `445:22158` | `445:22819` |
| Step 3 / VIP Concierge selected | `445:22168` | `445:22851` |
| Step 3 / Features expanded | `445:22178` | `445:22883` |
| Step 3 / VIP Concierge selected / Order summary open | – | `445:23447` |
| Step 4 / Default | `445:22188` | `445:22915` |
| Step 4 / Filled | `445:22199` | `445:22948` |
| Step 4 / Errors | `445:22210` | `445:22981` |
| Step 4 / Drop-off and pickup (VIP office) | `445:22221` | `445:23014` |
| Step 4 / Pickup only (authorized location) | `445:22232` | `445:23047` |
| Step 4 / Skipped (online visa only) | `445:22243` | `445:23080` |
| Step 4 / City suggestions (address card hidden in code) | `445:22327` | `445:23112` |
| Step 4 / Filled / Order summary open | – | `445:23484` |
| Step 5 / Review | `457:13094` | `469:14399` |
| Step 5 / Review with note | `457:13862` | `469:14677` |
| Step 6 / Default (choose a way to pay) | `461:13476` | `469:15562` |
| Step 6 / No method chosen (error) | `461:13516` | `469:15812` |
| Step 6 / List reopened (Card current) | `461:13556` | `469:16064` |
| Step 6 / Card | `445:22253` | `445:23146` |
| Step 6 / PayPal | `445:22264` | `445:23179` |
| Step 6 / PayPal Credit | `445:22275` | `445:23212` |
| Step 6 / Google Pay | `445:22286` | `445:23245` |
| Step 6 / Promo applied, card filled | `445:22297` | `445:23278` |
| Step 6 / Promo invalid | `445:22308` | `445:23311` |
| Step 6 / Promo applied, card filled / Order summary open | – | `445:23522` |
| Order placed | `445:22319` | `445:23344` |

## 7. Accessibility and known gaps
- White text on `accent/primary` is about 2.6:1 and fails WCAG AA (top bar, primary button, "Add an applicant", selected border). Orange stays the brand accent by decision; consider a darker orange for text and controls. `accent/pressed` with white is about 4.6:1.
- `border/default` meets 3:1 for control boundaries; `border/divider` is for dividers and disabled controls only. Selection never relies on color alone.
- Link buttons are 24 high to meet the minimum target size.
- Gaps: the v3 screens use the 6-step stepper, payment wording and corrected copy. The older `Designs` page still has the old stepper, the "Delivery details" payment title and the typos "State of residense" and "No I'don't"; do not build from it. Not designed: tablet, loading and network-error states, and card field error states.

## 8. Mobile (≤639px)
Desktop (1024px and up) is unchanged. Tablet (640–1023px) is not designed. These rules apply only at `max-width: 639px`. Figma section `445:22339`, "Mobile flow – sticky total bar", on page `Checkout flow – v3`.

- **Top bar:** the logo is hidden. The support line is centered, wraps to two lines, and the bar is padded 12px 16px.
- **Step bar:** titles are hidden, and there is no bottom padding. The numbered markers stay, and the titles remain available to screen readers.
- **Page title:** 16px between the title and the main column. The hero gray still runs 40px behind the top of that column.
- **Cards:** padding is 16px, from `--space-card-padding`. This includes the affiliate banner, Promo code, and Order placed cards.
- **Form rows** stack full width with a 16px gap. The corporate Account number and Check account pair, the promo code and Apply pair, and a Button group of two options stay on one row.
- **Affiliate banner:** logo above the description, left aligned, 24px apart.
- **VIP packages** stack in one column, full width, each at its own height. "N more" still expands the lists.
- **Payment methods** use the same Braintree Drop-in mock as desktop; its method list is already one column.
- **Confirmation dialog:** width `calc(100% - 32px)`, max 480px, padding 24px, top offset 360px.
- **Popover** stays right-aligned to its icon and is kept 16px inside the screen edges. The calendar and select menus match their field width and open 4px below the field.
- **Sticky total bar** (`MobileTotalBar`) replaces Step navigation and the summary sidebar on steps 1–6. Order placed has no bar. It keeps the Back link, which returns to Payment. Desktop order placed has no Back link. It is fixed to the bottom, white, with a 1px divider and no shadow. The left control shows the order total (heading style) and "View order summary" (chevron up), or "Hide order summary" (chevron down) while the sheet is open. The right control is the same Primary action as Step navigation, including `aria-disabled` when the step is invalid. There is no Back button in the bar.
- **Order summary sheet:** a 50% black scrim, with the bar still visible above it. The sheet sits on the bar, full width, 4px top radius, and scrolls if it is taller than the viewport minus the bar minus 48px. It contains a drag handle, the existing Order summary without card padding or shadow (applicant groups start expanded), and a Close link. The two assurance lines are not in the sheet. It closes on Close, the scrim, Escape, or the bar control, and when the viewport grows past 639px.
