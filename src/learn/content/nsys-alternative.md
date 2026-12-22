NSYS is a good choice if you want one vendor for diagnostics, erasure, buyback, inventory and even a testing robot, with support in many languages. inphox is the alternative if you want public prices, an open grading API and cosmetic grading billed per photo instead of a monthly fee.

*Last checked: December 2026. Products and prices change, so check each vendor's site.*

Every NSYS fact below comes from NSYS's own pages, which we read on December 21, 2026. The links are in the sources section. If anything has changed, let us know and we will update the page.

## The short version

NSYS Group sells a full set of modules for companies that handle used phones. Its site lists All-in-One, Diagnostics, Data Erasure, Autograding, Buyback and Inventory, plus a phone-processing robot called Reeva Nova. The site is available in 10 languages.

NSYS shows a price on its Autograding page, which lists "$133/month". Its diagnostics, erasure and robotics pages ask you to get a quote or book a demo.

inphox covers testing, erasure, inventory and selling in inphox Diagnostics, and cosmetic grading in inphox Autograding. Every price is public. Diagnostics starts free with 25 device checks a month, then $30, $150 or $500 a month. Autograding is 6 cents a photo and at most 10 cents a device on the starting tier.

## What NSYS does well

### A wide product line

NSYS covers more steps of the device flow than most vendors. Its buyback module runs in-store trade-in and also offers a web trade-in widget or a branded mobile app. Its inventory module tracks devices by IMEI with diagnostic results and pricing attached. If you want one company for the counter, the warehouse and the trade-in website, NSYS is built for that.

### Diagnostics with a lot of tests

NSYS says its diagnostics run "60+ tests to detect over 100 possible hardware defects" on iOS and Android phones, tablets and Apple Watches, and NSYS announced Mac diagnostics in August 2026. It names non-original part detection for the display, battery, motherboard and cameras on Apple devices, and IMEI checks for SIM lock, MDM and finance status. Its Apple Watch test takes under 2 minutes with only an iPhone for pairing.

### Erasure at volume

The NSYS data erasure page says 60 devices can be connected to a single PC at once and that it is "Certified by ADISA" for erasing iPhone, iPad and Android devices. It issues a certificate for each device. The page says it is compliant with NIST SP 800-88 and does not name a revision.

### A robot if you want one

Reeva Nova is NSYS's testing robot. The page describes cosmetic grading to the CTIA Wireless Device Grading Scales, the same 60+ tests, trade-in price calculation, data erasure and inventory tracking. We found no throughput figure or price on that page. For a high-volume floor that wants to cut handling, that is a real option inphox does not offer.

### Language and support

The NSYS site is available in English, Spanish, French, German, Chinese, Arabic, Italian, Russian, Portuguese and Japanese. Its home page promises 24/7 technical support with a 3-minute response time and support in the customer's own language. For a team outside the US, or a US team with staff who prefer another language, that matters.

## Who should pick NSYS

- You want a branded trade-in app or website widget from the same vendor as your diagnostics.
- You want a testing robot now and like the idea of one vendor for robot and software.
- Your team works in one of the languages NSYS supports and you want support in that language.
- You want a monthly price for cosmetic grading instead of paying per photo.

## Who should pick inphox

- **You want a grading API.** The NSYS Autograding page does not mention an API. Autograding has an open API with webhooks, idempotency keys and a published openapi.json, so you can grade from your own app, trade-in site or warehouse system. See the Autograding API page.
- **Your volume moves around.** Autograding costs 6 cents a photo and at most 10 cents a device on the starting tier, and failed jobs are never charged. If you grade a few hundred phones one month and a few thousand the next, you pay for what you grade.
- **You want to convert other people's grades.** When a supplier or buyer shares an Autograding result with you, grade normalization converts it to your standard. Read [how grade normalization works](/learn/grade-normalization).
- **You want to share proof.** Every Autograding grade gets a share link you can send to a buyer or seller.
- **You want to know the price of the whole system first.** Every Diagnostics plan is on our pricing page.

## How the two photo grading products compare

A lot of people ask about this part. Both products grade cosmetic condition from photos and neither needs special hardware.

NSYS Autograding photographs each phone from 6 sides and grades it A to D in "less than 1 minute", according to its page. You can adjust how grades are assigned and how many there are. One public link can share the photos of a whole batch. The page mentions phones and does not name other device types.

inphox Autograding also looks at six sides. It checks for 15 kinds of cosmetic condition, rates each flaw by how severe it is and returns a 0 to 100 condition score banded into A to D grades. You set the cutoffs. It works on phones, tablets, laptops and watches.

Both are fair approaches. If you prefer a monthly price, NSYS lists one. If you want per-device billing and an API, Autograding fits better.

## Side-by-side facts

NSYS cells come from NSYS's own pages, checked December 21, 2026. "Not listed on its site" means we could not find it there.

| | NSYS | inphox |
|---|---|---|
| Diagnostics price | Not listed on its site (quote) | Free plan, then $30, $150 or $500 a month |
| Cosmetic grading price | "$133/month" listed on the Autograding page | 6 cents a photo, at most 10 cents a device on the starting tier |
| Diagnostics tests | "60+ tests" for over 100 hardware defects | Functional test of each phone |
| Devices in diagnostics | iOS and Android phones, tablets, Apple Watch, Mac | Phones |
| Phones at once | 60 devices on one PC for erasure | Many phones at once on one station |
| Lock and status checks | SIM lock, MDM and finance status through IMEI checks | IMEI, carrier, blacklist, iCloud (Activation Lock) and FRP lock |
| Erasure standard | NIST SP 800-88 (revision not named) | NIST SP 800-88 Rev 2 with cryptographic erase |
| Third-party erasure certification | ADISA certified for iPhone, iPad and Android | Not yet tested or certified by a third party |
| Photo grading speed | Under 1 minute | No published benchmark |
| Grading scale | A to D, adjustable | 0 to 100 score banded A to D, you set the cutoffs |
| Grading API | Not mentioned on the Autograding page | Open API, webhooks, openapi.json |
| Robotics | Reeva Nova testing robot | None |

## Things to check in a demo

1. Ask NSYS what the $133 a month covers, such as how many devices, users and locations.
2. Ask whether the Autograding module has an API, since the page does not say.
3. Grade the same 20 phones in both tools and compare the grades with what your best grader says.
4. Check which NIST revision each erasure certificate names. NIST published Rev 2 in September 2025, and our [Rev 2 guide for phones](/learn/nist-800-88-rev-2-phones) explains what changed.
5. Add up a year of cost at your real monthly volume for both. Our [price table](/learn/phone-diagnostics-software-pricing) lists what other vendors publish.

If you are also looking at Phonecheck, read our [Phonecheck alternative](/learn/phonecheck-alternative) page. Our [three-way comparison](/learn/phonecheck-vs-nsys) puts all three in one table. If robots are on your list, read [do you need robotics to grade phones](/blog/do-you-need-robotics-to-grade-phones) first.

You can grade one device free without an account. [Try inphox Autograding](/autograding). The free grade without an account can be paused when the daily trial budget is used up. inphox Autograding is available to customers in the United States only. New Autograding accounts get a one-time $2.00 credit.

## FAQ

### How much does NSYS cost?
The NSYS Autograding page lists $133 a month, and it does not say what that includes. The Diagnostics, Data Erasure and robotics pages show no price and ask you to request a quote or demo. We checked these pages on December 21, 2026.

### Does NSYS have an API for grading?
The NSYS Autograding page we read does not mention an API. It may still be available, so ask the NSYS team directly if you need to send photos and get grades back from your own software.

### What is the difference between NSYS Autograding and inphox Autograding?
Both grade from photos with no special hardware. NSYS lists a monthly price, six-side photos and under a minute per phone. inphox Autograding is billed per photo, returns a 0 to 100 score and an A to D grade, and has an open API with webhooks.

### Does NSYS make a grading robot?
Yes. NSYS sells Reeva Nova, a robot that its page says grades cosmetics to the CTIA scales, runs 60+ functional tests, calculates trade-in price and erases data. We found no throughput figure or price on that page.

### Why do two graders give the same phone different grades?
People read flaws differently and get tired. The NSYS Autograding page says 30% of QC techs change their mind when grading the same phone the second time. That is NSYS's figure, not ours.

## Sources

- NSYS Group home page, NSYS Group, accessed 2026-12-21. https://nsysgroup.com/
- NSYS Autograding, NSYS Group, accessed 2026-12-21. https://nsysgroup.com/products/nsys-autograding/
- NSYS Diagnostics, NSYS Group, accessed 2026-12-21. https://nsysgroup.com/products/nsys-diagnostics/
- NSYS Data Erasure, NSYS Group, accessed 2026-12-21. https://nsysgroup.com/products/nsys-data-erasure/
- NSYS Robotics (Reeva Nova), NSYS Group, accessed 2026-12-21. https://nsysgroup.com/robotics/
- Introducing NSYS Diagnostics for Mac, NSYS Group, accessed 2026-12-21. https://nsysgroup.com/blog/nsys-diagnostics-for-mac/
- SP 800-88 Rev. 2, Guidelines for Media Sanitization, NIST, September 2025. https://csrc.nist.gov/pubs/sp/800/88/r2/final
