# TVP Checkout Flow: Product Requirements

General context for building a working prototype. It covers what the product does and how it behaves. Visual design is in `design.md`; working rules for the coding agent are in `AGENTS.md`.
**[placeholder]** = sample data or copy, not final. **[assumption]** = decided in design without client confirmation. Fields marked * are required.

- **Client:** Travel Visa Pro (TVP), a service that helps customers with passports and visas. Redesign of its service ordering/checkout; client kick-off 2026-10-29.
- **Design source:** Figma file "TVP" (https://www.figma.com/design/4cN2sjeRxYOB0Tfjh6gRKr/TVP).

## TL;DR
- Desktop checkout wizard with **6 steps**: Trip and applicants, Services, VIP Services, Delivery, Review, Payment.
- Customers order passport and visa services for **one or more Applicants**, optionally add a **VIP package**, enter delivery details, and pay by card, PayPal, PayPal Credit, or Google Pay.
- A persistent **order summary** shows Applicants, services, add-ons, promo, and the running total.
- Forms validate inline, per field. Every step has a designed filled (valid) state and an error state.
- Not designed yet: mobile/tablet, order confirmation, loading and server-error states.

## 1. Overview
- **Goal:** one clear checkout: Applicant details, services and processing speed, optional VIP package, delivery, payment.
- **Users:** individual customers (for themselves or several Applicants) and corporate customers with a TVP corporate account.
- **Scope:** the 6-step checkout and its order summary. Out of scope: marketing site, account area, order tracking, confirmation page.
- **Done for the prototype:** every designed screen and state works with real form logic (validation, Next enabled or disabled, accordion, promo, package selection, summary totals) on mocked data.

## 2. The flow

| # | Step | Page title | Purpose |
|---|---|---|---|
| 1 | Trip and applicants | Trip and applicants | Timeline, Applicant details, corporate account question |
| 2 | Services | Services | Services, options, processing speed per Applicant |
| 3 | VIP Services | Service package | Optional VIP package, or continue with free services |
| 4 | Delivery | Delivery | Documents delivery and drop-off/pickup locations (the delivery address is hidden for now). Skipped when every service is an online visa |
| 5 | Review | Review your order | Read-only check of the order before payment. Always continues |
| 6 | Payment | Payment | Choose how to pay |

- Use the 6-step stepper. Early Step 1 and 2 designs show an older 6-step version with a separate "Speed" step; speed is now a field in Step 2. Those screens do not include Review.
- Every step has Back and Next step. Step 1 has no Back. On Review the primary action is "Continue to payment" and it is always enabled. On Payment the primary action is the payment action. A "Back" link is at the top of every step. In the step indicator, a step already reached and the current step can be opened. A step not yet reached cannot.

## 3. Requirements by step

### 3.1 Step 1: Trip and applicants
**Affiliate banner (hidden for now):** switched off in the prototype with `SHOW_AFFILIATE_BANNER = false` in `src/steps/travelers/AffiliateBanner.jsx`; the Figma screens still show it. When shown, it is the first section on the step, above Timeline. A Card with the affiliate's logo and a short description. Display only: no input, nothing in the order. Logo, name and copy are **[placeholder]** and live in `src/mocks/affiliate.json`.

**Corporate account:** after Contact info and before the Consents section. "Do you have a corporate account?" with "No, I don't" (default) and "Yes, I have". When No is selected, a checkbox reads "Email me about business accounts", followed by a "Learn more" text link. It has no target page yet, so it does nothing and is marked `aria-disabled` for assistive tech; its look is unchanged. The link has no destination yet **[placeholder]**. The checkbox is hidden when Yes is selected. Checking it does not change the price.
- Yes shows an **Account number*** field and a **Check account** button (enabled only when the field has a value).
- Valid: success state, "Account verified", and the button reads "Account verified". Invalid: "Account number not found. Check the number and try again." **[placeholder]**. Empty on continue: "Enter your account number to continue".
- Next needs a validated number when Yes is chosen.
- A validated account takes **20% off the whole order** (services, VIP package and shipping, before any promo code) as soon as it is validated. The summary shows a green "Corporate account (20% off)" row with the amount. The discount stops when the number is edited or the answer changes to No. The rate is **[placeholder]** and lives in `src/mocks/corporate-accounts.json`.

**Timeline** (formerly "Trip dates") is the first section while the affiliate banner is hidden (otherwise right after it): "Date you need the documents back"* only. The optional Travel date field was removed. The field placeholder is "Day/month/year". The value is still stored as DD/MM/YYYY. Date picker: single date **[assumption]**, weeks start Monday, past dates disabled **[assumption]**.

**Applicant's details** (an "Add an applicant" action adds an Applicant): First name*, Last name*, Nationality* (select), State of residence* (select). **Contact info** is its own card after Applicant's details and before the corporate account: Phone number* and Email address* on one row, each with an info tooltip. They belong to the order and are stored on Applicant 1, so Review shows them as Applicant 1's "Contact" row and Delivery can prefill the phone. **Terms and consent** **[placeholder title]** is the last section of the step, in its own card after the corporate account: **Terms & Conditions*** ("I have read and agree to the Terms & Conditions and Privacy Policy." **[placeholder]**), required, error "Accept the Terms & Conditions to continue"; and **SMS Consent**, optional, with TVP's SMS wording. Both are unchecked by default and stored in `order.consents`. Their Privacy Policy and Terms & Conditions links have no pages yet and are `aria-disabled` **[placeholder]**. Copy lives in `src/mocks/consents.json`. The Phone number field has no info tooltip. The `SHOW_APPLICANT_CONTACT` switch in `src/state/validation.js` turns the card off. Passport and visa services are chosen on Step 2. Email error: "Enter an email address like name@example.com". Phone error: "Enter a 10-digit US phone number." The phone field still groups digits as `(000) 000 00 00`.

### 3.2 Step 2: Service
- **Service choice** is made here, per Applicant, with choice chips: Passport, Visa, Legalization, and Translation. An unselected chip is filled gray and shows a plus icon. A chosen chip is filled with the accent color and shows a check icon. Choosing it again removes it, with the same confirmation as Remove when details are entered. Nothing is chosen by default. Each chosen Passport or Visa must be filled in before Next. With none chosen, Next reveals "Select services to get started". Each chosen Passport or Visa section sits in a gray box. Each Passport or Visa box has a Remove link. If a passport service or a country is already chosen, Remove asks for confirmation before deleting those details. An empty service is removed immediately. The Passport section is titled Passport and shows **Select a passport service***. The chosen passport service has **Number of pages***, preselected to 28 Pages (Standard), **Processing speed***, and an optional **Passport Card** add-on (+$30). The Visa section is titled Visa and asks for a country, then the visa fields with no separate title: **Visa type*** and **Processing speed*** on the first row, and **Number of entries*** and **Validity period*** on the second. Under them, an optional **Arrival Card** add-on checkbox, "Add Arrival Card (+$30)", with the description "We fill in the arrival card your destination asks for, so it is ready before you land" **[placeholder]** (price and copy in `src/mocks/addons.json`). When checked, the visa line in the summary is split into "Visa service" and "Arrival Card" rows, and Review adds "Arrival Card added". The passport service, visa country and legalization country dropdowns always stay enabled. Choosing a different one keeps what the user already entered in that box: pages, processing speed and Passport Card for a passport; processing speed for a visa, plus visa type, entries and validity period when the new country offers the same option (otherwise that field is cleared and must be picked again); and every field for a legalization. Each chosen Legalization sits in a gray box titled Legalization with: **Documents to be used in*** (country select, same list as Visa); **Number of documents to be legalized*** (select, 1 to 10, default 1) and **Processing speed*** (the same dropdown as Passport and Visa) on one row; and an optional "Description of documents to be legalized" text field with the placeholder "Please be specific". Legalization costs $99 per document **[placeholder]**, in `src/mocks/legalization.json`. The summary shows one line per Legalization box ("Legalization <country>"). Translation is ordered only as its own service, not inside Legalization. Each chosen Translation sits in a gray box titled Translation with: **Language (English from/to)*** (searchable select: Arabic, Chinese, French, German, Hebrew, Italian, Portuguese, Russian, Spanish, Other) and **Number of pages to be translated*** (select: 1, 2-3, 4-5, default 1) on one row, with an info icon on the pages label whose tooltip says "If you need more than 5 pages, please contact us at info@travelvisapro.com or call 1-833-TVP-VISA for a fast quote."; **Service level** as a Standard/Expedited Button group, default Standard; **Processing time**, a disabled dropdown with the one time for the chosen pages and level (Standard 5-6, 5-7 or 7-8 days; Expedited 3-4, 3-5 or 5-6 days); and an optional "Description of documents to be translated" text field with the placeholder "Please be specific". Error: "Select a language". Price depends on language and page bracket (for example Spanish $99/$159/$219, Arabic $124/$234/$344), plus $30 for Expedited. The summary shows one line per box ("Translation <language>"), split into the translation and "Expedited service" rows when Expedited is chosen. Languages, prices and times come from travelvisapro.com/translations and live in `src/mocks/translation.json` **[placeholder]**. Translation cannot repeat. Processing speed uses the same choices for both. The choices adjust to the "Date you need the documents back" from Step 1: a speed whose days exceed the days left until that date is not shown (the fastest is always shown). Badges: each option shows at most one. **Fastest** (shortest) and **Cheapest** (slowest) mark those speeds. **Recommended** marks the slowest speed that still meets the date, and replaces Fastest or Cheapest on that option. With no date, every speed is shown and nothing is recommended. Changing the date clears any chosen speed that no longer fits, so it must be picked again. Days per speed are **[placeholder]** in `src/mocks/processing-speeds.json`. Each option also shows a starting price, such as "from $20", from `fromPrice` in that file **[placeholder]**. The price is display only and does not change the order total.
- Usually one passport service and one visa country are chosen per Applicant, but an Applicant can occasionally need more of either. Legalization is one box per Applicant. An accent link with a plus icon (the same pattern as "Add an applicant") sits at the bottom of the last box of each kind: "Add another passport service" under the last Passport box, "Add another visa" under the last Visa box. It adds another box of that kind. With more than one, the boxes are titled Passport 1, Passport 2 (or Visa 1, Visa 2), and so on. Passport and Visa boxes offer only the passport services or countries not chosen in the other boxes of their kind, and their link disappears once every option has a box. Each box follows the same rules as a single one: it is required, priced and summarized on its own, and its Remove removes only that box (with the same confirmation). Unselecting the Passport or Visa chip removes all boxes of that kind, with the confirmation if any has a service or country chosen.
- Next stays unavailable until every Applicant has each chosen service filled in.
- **One Applicant:** the card has no accordion.
- **Several Applicants:** one expandable card per Applicant ("Applicant N | Name"). Only one is open at a time; the open one can be collapsed, so all can be collapsed. A status label shows next to the name, open or collapsed: red "N errors" (N = invalid fields), green "Complete" when all required fields are valid, nothing while untouched.
- The order summary updates with services, add-ons, and totals.

### 3.3 Step 3: Service package
Select one of three packages, or none. Nothing is selected by default, and Next is enabled either way. Selecting a package adds it; selecting that same package again clears it. There is no separate Free option.

| Option | Price **[placeholder]** | Includes |
|---|---|---|
| VIP Lite | $0, with $99 crossed out | Document pre-check, Form preparation, Passport photo service, Free corrections, VIP offices and authorized locations, acceptance agent appointment (DS-11) |
| VIP Concierge ("Most popular") | $299 | Lite plus adult US passport renewal (DS-82), consular appointment booking, dedicated VIP team, shipping protection inbound and return (up to $500), free 2nd day shipping both ways |
| Executive Club ("Premium") | $499 | Concierge plus on-demand mobile service, free overnight shipping both ways, dedicated personal assistant, 1-on-1 video support, letter and invitation help, FedEx signature, protection up to $3000, trip registration, passport replacement coverage |

- VIP Concierge is priced per Applicant (card note "per applicant"; the summary row reads "VIP Concierge × N applicants" at price × N). VIP Lite is also per Applicant ($0, card note "per applicant", summary "VIP Lite × N applicants" at $0.00). Executive Club's summary row reads "Executive Club · covers N applicants" at its single price. N is the number of Applicants on Step 1, "applicant" when there is one, and updates when Applicants are added or removed. Executive Club is once per order (info tooltip next to the price: "Available during 1 year after ordering"). A chosen package adds one summary line, including VIP Lite at $0.00. With none chosen, there is no VIP row. The selected package's button is the orange Primary button and reads "Selected".
- Each option shows a short feature list with "N more". Legacy lists have 6 (Lite), 13 (Concierge), 23 (Executive Club) items.
- The package card is titled "Select a package". The **Additional services** checklist (Document pre-check, Passport photo service, Form preparation, Free corrections) was removed from this step. They no longer appear anywhere in the flow, including Review. The list stays in `src/mocks/additional-services.json` **[placeholder]**.

### 3.4 Step 4: Delivery
- **Documents delivery:** How will you deliver your documents?*, How should we return them?* Both labels are sentence case. How will you deliver your documents? offers Fedex 2nd Day Shipping ($24), FedEx Priority (morning) Overnight ($49), I will ship on my own, Personal Delivery To TVP VIP Office, and Personal Delivery To TVP Authorized Location. How should we return them? offers FedEx 2nd Day Shipping ($24), FedEx Priority (morning) Overnight ($49), Personal Pickup From TVP VIP Office, Personal Pickup From TVP Authorized Location, and I will provide a pre-paid, pre-addressed return label. Prices without an amount in the label are $0 **[placeholder]**. FedEx Saturday Priority Overnight ($79) is hidden on purpose: it stays in `src/mocks/shipping-methods.json` with `"hidden": true` and is left out of the Delivery step, Review, the order summary and the totals. Removing the flag brings it back. Both questions live in that file too, so the Delivery step and Review use the same text. The order summary still names those legs "Ship to us" and "Ship back to you".
- **Drop-off and pickup:** a card under Documents delivery, shown when either leg is a TVP option. It has two required searchable selects in one row, titled "Drop-off and pickup" (or "Drop-off location" / "Pickup location" when only one field is shown). Each placeholder names its list: "Search VIP offices" or "Search authorized locations": "Drop-off location" (shown when the send leg is a Personal Delivery To TVP option) and "Pickup location" (shown when the return leg is a Personal Pickup From TVP option). When only one leg is a TVP option, its field sits in the left column at half width. Each list matches its leg: a VIP option lists the 9 TVP VIP offices; an authorized option lists the 182 authorized locations, without the 9 that are also VIP offices. Each option reads "City, ST (street)". Typing filters the list, as in the country and nationality selects. Choosing a drop-off location fills Pickup location with the same office when that office is in the pickup list and Pickup is empty or still follows the previous drop-off; the user can then change Pickup on its own. Changing a leg clears a location that is no longer in its list. Errors: "Select a drop-off location", "Select a pickup location". On Review, the Delivery card repeats each question with the answer under it. A TVP VIP office or authorized location adds a "Drop-off location" or "Pickup location" title, same as the Delivery step, with the chosen office under it ("City, ST (street)"). FedEx, own shipping and a pre-paid label show the option only. Data comes from travelvisapro.com/locations and lives in `src/mocks/tvp-locations.json` **[placeholder]**.
- **Delivery address (hidden for now):** the card, its validation and the Review "Address" row are switched off with `SHOW_DELIVERY_ADDRESS = false` in `src/state/validation.js`. The code is kept; setting the flag to `true` brings back the rules below. "How should we return them?" still offers all six options, the three FedEx returns included, although no return address is collected while the card is hidden.
- **Delivery address (when switched on):** hidden until at least one leg is FedEx, shipping on your own, or an authorized location. Personal Delivery To TVP VIP Office and Personal Pickup From TVP VIP Office do not show it. It also stays hidden when "I will ship on my own" is paired with "Personal Pickup From TVP VIP Office" or "Personal Pickup From TVP Authorized Location". While it is hidden, the address is not validated and any entered values are kept. When it is shown, the fields are active: Full name*, Phone number*, Company (optional), Street address*, City*, State* (select), Country (fixed "United States", not editable), Zip code*.
- **Prefill:** the first time the step opens, Full name and State are filled from Applicant 1 (and Phone number, while the Applicant contact fields are shown). When a corporate account is validated, its known details (contact name, phone, company, street, city, state, zip) fill the address once per validated account, replacing those values. All fields stay editable, and edits are never overwritten. Account details are **[placeholder]** in `src/mocks/corporate-accounts.json`.
- **Online visas skip delivery.** A visa type counts as online when its name contains "Online" (Business Online, Tourist Online). Delivery is skipped only when every chosen service on the order is an online visa. A passport, a regular visa, or a mix of those with an online visa still requires this step.
- When delivery is skipped, Next on VIP Services opens Review. Back on Review opens Delivery, which shows the skip message, and Back on Payment opens Review. The Delivery step stays in the stepper and is treated as complete. Opening it shows an empty state that names each online visa, for example "No shipping is needed for the Afghanistan tourist visa (online)." Several visas are joined with "and". Shipping is omitted from the total, and any shipping already entered is kept.
- If the user later changes an online visa to a regular visa or adds a passport, Delivery is required again. Next on VIP Services stops on Delivery. A shipping choice that is still valid is kept. The stepper cannot open Review or Payment until Delivery is valid.

### 3.5 Step 5: Review
Read-only, except the optional note. Title "Review your order", subtitle "Check your details before you pay." Four cards, filled from the order: Trip and applicants, Services, VIP package, and Delivery. Each card has an Edit link that opens that step. On Trip and applicants, a divider separates the trip rows from each applicant. On Services, a divider separates applicants. Missing values show "Not provided". There is no terms checkbox and no error state. Below the Delivery card, a "Note to the order" card (the note moved here from the delivery address form): an optional "Note" field, always shown, that can be left empty. The note is kept on the order (`order.note`), is never validated, and does not affect the summary or totals. The primary action is "Continue to payment" and it is always enabled. When delivery was skipped, the Delivery card shows the same skip message as the Delivery step.

### 3.6 Step 6: Payment
Methods: **Card**, **PayPal**, **PayPal Credit**, **Google Pay**, shown in a **Braintree Drop-in** widget that copies the one on travelvisapro.com. This is a visual mock only: no Braintree script, no real payment. Nothing is chosen at first: the widget opens on "Choose a way to pay", a list of the four methods, each with its mark (card drawing, PayPal monogram, PayPal Credit logo, Google Pay pill) and name. Picking one opens its sheet ("Pay with card" for Card) with a "Choose another way to pay" link below it, which brings the list back; the reopened list marks the current method with a check. A Place order click while the list is open closes it, so the chosen method's errors show. Card details are kept when switching. Place order needs a method: clicking it with none chosen shows "Choose a way to pay" under the list. The legal line sits under the chosen method's sheet and matches it; it is hidden while the list is open.
- **Card:** inside the widget, Card number*, Expiration date* (MM/YY), CVV*. Legal line: "By paying with my card, I agree to the Travel Visa Pro privacy policy." Primary button "Place order", disabled until valid. PayPal and PayPal Credit keep their own PayPal privacy line.
- **PayPal, PayPal Credit, Google Pay:** no fields. A short explanation of the redirect or confirmation and an enabled, method-specific primary button, for example "Continue with PayPal". All copy is **[placeholder]**.

## 4. Order summary and promo
- Always visible next to the form. Hierarchical: Applicants contain services, services can contain cost lines. Applicant rows are listed under the title; their chevron opens and closes the services. With one Applicant the row starts open, so every service is visible; with several, each starts collapsed. The title is not a toggle. Shows the running total.
- Each service line names what was chosen, joined with " - ". Parts not chosen yet are skipped.
  - Passport: "<service> - <pages> pages - <processing speed>", for example "Passport renewal - 28 pages - 2 weeks". Passport Card stays a separate row under it.
  - Visa: "Visa <country> - <visa type> - <entries> - <processing speed>", for example "Visa China - Tourist Regular - Multiple - 2 weeks". Validity period is left out. Arrival Card, when added, is a separate row under it.
  - Legalization: "Legalization <country> - <documents> - <processing speed>", for example "Legalization Ukraine - 3 documents - 1 week".
  - Translation: "Translation <language> - <pages> - <service level>", for example "Translation French - 2-3 pages - Expedited". Expedited still splits into the translation and "Expedited service" rows.
  - The optional descriptions are not shown in the summary; Review shows them.
- **Promo:** moved to Step 6 (Payment), where it is the first section above the payment methods: a Card titled "Promo code" with a Promo code field and an Apply button. A valid code shows "Promo code applied", the button reads "Applied", and the summary gets a green row such as "Promo test0 (10% off)" with the discount, under the Corporate account row (or under the services list when there is none) and above the total. Editing the code removes the discount. Invalid: "This promo code is not valid or has expired" **[placeholder]**. The order summary itself no longer has a promo area.
- Amounts in the designs are **[placeholder]** and do not always add up. Shipping costs are not in the summary yet.
- Under the summary: "Safe and secure payment" and "14-day money-back guarantee".

## 5. Cross-cutting behavior
1. **Validation:** inline, per field, message under the field; required fields marked; errors appear on a continue attempt and clear when the value becomes valid. Every phone field uses spaces, `(000) 000 00 00`. A phone that is not 10 digits shows "Enter a 10-digit US phone number."
2. **Next step:** disabled until the step is valid, but a click on an incomplete form must reveal the errors (use `aria-disabled`, not a real `disabled`).
3. **Optional fields** (Company, SMS consent) never block Next.
4. **State:** one order object (Applicants, trip, services, VIP package, delivery, payment method, promo); the summary and totals are derived from it.
5. **Accessibility:** native inputs with labels, errors linked with `aria-describedby`, visible focus, package choice as a radio group, accordion as expandable regions.
6. **Mock data:** corporate account `123456789` is the only valid number; promo `test0` (10% off) is the only valid code; JSON for services, packages, shipping, states, countries.

## 6. Not designed yet
Mobile and tablet; order confirmation page; loading, server-error, and empty states; error and filled states for the card form; what "Add an applicant" does after the click.

## 7. Open questions and inconsistencies
1. ~~Executive Club ($499) is cheaper than VIP Concierge ($770) although it is the premium tier.~~ Resolved: VIP Concierge is now $299 per Applicant, below Executive Club ($499). Real prices still **[placeholder]**.
2. Should shipping costs and the VIP package be separate summary lines, and when do real prices appear?
3. Error screens mark the optional Company as invalid for completeness. Realistic?
4. Date picker: single date confirmed? Limits beyond "no past dates"?

Design inconsistencies: the current screens are on the Figma page `Checkout flow – v3`, desktop and mobile, including Review. The older `Designs` page still shows a Speed step and no Review, Payment titled "Delivery details", and the typos "State of residense" and "No I'don't". Values are placeholders throughout.

## 8. References
- Figma file "TVP": https://www.figma.com/design/4cN2sjeRxYOB0Tfjh6gRKr/TVP (current screens on `Checkout flow – v3`, components on `Components`).
- `design.md`: tokens, components, layouts, states, Figma screen index. `AGENTS.md`: rules for the coding agent.

## 9. Payment flow (branch `payment`)
An alternative checkout for paying an amount to TVP, such as a fee on an existing order. Based on travelvisapro.com/payment. Services, VIP Services and Delivery are not part of it.

- **Steps:** 1 Your details, 2 Review, 3 Payment, then the confirmation. The stepper shows three steps.
- **Step 1 "Make a payment":**
  - Applicant's details: First name, Last name (required).
  - Contact info: Phone, Email (required), Company (optional).
  - Payment details (separate card): Service (required, list from the live page), Description of payment (optional, multi-line, helper "Please be specific…"), Order ID (optional), Amount to be paid (required, more than 0, up to two decimals, shown with `$`).
  - Terms and consent: Terms & Conditions required, SMS optional (same card as the main flow).
- **Order summary:** one row, the chosen service (or "Payment") with the amount. The total is the amount. No promo code on Payment.
- **Review "Review your payment":** "Your details" (name, phone, email, company) and "Payment details" (service, description, order ID, amount). Both Edit links go back to step 1.
- **Payment:** same methods as the main flow. The card button reads "Pay $amount".
- **Confirmation:** "Your payment has been received", receipt line, "Make another payment".
- Copy and the service list live in `src/mocks/payment-form.json` **[placeholder]**.
- Open: the live page also asks for a billing address (country, street, city, state, ZIP); not included here. Figma has no screens for this flow yet.

## 10. Appointment flow (branch `appointment`)
Book a visit to a TVP office and pay the reservation fee. Based on travelvisapro.com/appointment. Built from the payment flow (section 9); Services, VIP Services and Delivery are not part of it.

- **Steps:** 1 Your details, 2 Review, 3 Payment, then the confirmation.
- **Step 1 "Schedule an appointment":**
  - Applicant's details: First name, Last name (required).
  - Contact info: Phone, Email (required), Company (optional).
  - Appointment details (separate card):
    - Office: required select with search, 9 VIP offices first, then 182 authorized locations (same list as Delivery). Helper "Most of our locations are open Monday to Friday, 9:00 AM to 4:00 PM."
    - Appointment date (required, date picker, today or later) and Appointment time (required, 09:00 AM to 04:00 PM every 15 minutes) side by side.
    - Reason for your visit: required, multi-line, helper with examples.
    - Order ID (if known): optional.
    - Reservation fee: required checkbox "The Appointment Reservation fee is $79 and will be credited to your order."
  - Terms and consent: same card as the main flow.
- **Errors:** "Select the office you want to visit", "Select an appointment date", "Select today or a later date", "Enter a date as DD/MM/YYYY", "Select an appointment time", "Tell us the reason for your visit", "Accept the reservation fee to continue".
- **Order summary:** one row "Appointment reservation fee" $79; the total is $79. No promo code on Payment.
- **Review "Review your appointment":** "Your details" and "Appointment details" (office, date, time, reason, order ID, fee). Both Edit links go back to step 1.
- **Confirmation:** "Your appointment has been scheduled", "Schedule another appointment".
- Copy, the fee and the time slots live in `src/mocks/appointment-form.json` **[placeholder]**.
- Open: the live page also asks for a billing address; not included. Weekends are not blocked in the date picker, only described in the helper. Figma has no screens for this flow yet.

