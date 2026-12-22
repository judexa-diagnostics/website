Grade normalization means regrading a supplier's phones on your own standard, recording how their grades line up with yours, and then using that record to price and check every future lot from them. In practice you build a simple conversion table for each supplier, such as "their A usually lands as our A or B," and you keep updating it.

You need this because a supplier's A is not your A. Fixably's article on grading standards says "An iPhone from one vendor graded A is not comparable to a similar grade from another vendor." Without normalization, you cannot compare prices across suppliers, and you find out what you really bought only after you have paid for it.

## What you need before you start

- **Your own written grading standard.** Measured rules per surface, a fixed viewing distance and lighting, and separate fields for battery and function. If you do not have one, start with our [phone grading scale guide](/learn/phone-grading-scale).
- **The supplier's written definitions.** Ask for them in writing, with sample photos for each grade. TG Wireless warns wholesale buyers that suppliers who only offer labels such as "excellent condition" or "like new" without proof are a red flag.
- **An IMEI log.** One line per phone, with the supplier's grade next to each IMEI. TG Wireless advises buyers to "Always request full IMEI logs" before paying the balance.
- **A place to record results per IMEI.** A spreadsheet works for a first pilot. Once you are buying regularly, you want the supplier grade, your grade, photos and test results on one record per device. See [tracking used phone inventory by IMEI](/learn/track-used-phone-inventory-by-imei).

## Step 1: Translate their written definitions first

Before any phones arrive, put the supplier's definitions next to yours and mark where they differ. Look for these gaps in particular.

| Check | Why it matters |
|---|---|
| Viewing distance | eBay's Excellent refurbished grade uses 7 inches. Back Market's Good uses 20. A supplier grading at arm's length will rate phones higher than you do at 8 inches. |
| Cracks | Does their C allow a chipped corner? Does their D include cracked back glass only, or front glass too? |
| Battery | Is battery part of their letter or a separate field? Back Market Premium needs 90%, while a lot of grades use 80%. |
| Function | Is their letter cosmetic only? Does "A" also mean fully tested? |
| In-between grades | Do they use A+, A/B, B/C or minus grades? Where do borderline phones go? |
| When they grade | Before or after cleaning, polishing or part replacement? |

This first pass tells you where to expect differences. It does not replace grading real phones. Our [grading scales comparison](/learn/grading-scales-compared) shows how the same kinds of gaps appear between big marketplaces.

## Step 2: Place a pilot order

Buy a small lot before you commit to volume. TG Wireless tells buyers to "Pilot test orders to confirm grading accuracy before scaling to large purchases." Ask for a mix of their grades, not only their best, because you need to see where each of their grades lands on your scale.

## Step 3: Regrade every phone in the pilot on your standard

Grade each pilot phone blind to the supplier's grade if you can, so their label does not anchor your grader. Record for each IMEI:

- the supplier's grade
- your cosmetic grade
- the flaws that set your grade (for example, "two screen scratches visible at 8 inches" or "dent on lower left corner")
- battery health
- functional test result and lock status
- photos of all six sides

Run the lock and IMEI checks on every unit, every time. A cosmetic grade says nothing about Activation Lock, FRP or a blacklisted IMEI, and those turn a sellable phone into a parts phone.

## Step 4: Build the conversion matrix

Count how many of each supplier grade landed in each of your grades. Put the counts in a table like this one. The letters in the cells stand for your own counts.

| Supplier grade | Phones received | Your A | Your B | Your C | Your D |
|---|---|---|---|---|---|
| Their A | n_A | a1 | a2 | a3 | a4 |
| Their B | n_B | b1 | b2 | b3 | b4 |
| Their C | n_C | c1 | c2 | c3 | c4 |

Then turn each row into shares. For their A, the share that held its grade is a1 divided by n_A. The share that dropped one grade is a2 divided by n_A, and so on. These shares are the supplier's conversion rule.

Here is an illustration with made-up numbers, only to show the arithmetic. Say a pilot had 40 phones sold as A. On your scale, 26 graded A, 12 graded B and 2 graded C. Their A then converts as 65% your A, 30% your B and 5% your C. Use your own counts, because every supplier is different.

Also record why phones moved. If a lot of the drops came from screen scratches, the supplier probably grades the screen at a longer distance than you do. If they came from frame dents, they may grade mostly on the screen. That tells you what to discuss with them.

## Step 5: Price on the normalized grade, not the label

Once you have a conversion rule, price each future lot on the grade mix you expect to receive, not the grade on the invoice.

The basic math works like this, with your own inputs:

1. Take the number of phones by supplier grade on the new offer.
2. Multiply each count by the conversion shares from your matrix to get the expected count of phones in each of your grades.
3. Multiply each expected count by what you can sell that grade for, minus your costs to test, erase, repair and list it.
4. Add those up. That is what the lot is worth to you. Compare it with the asking price.

This is also how you compare two suppliers fairly. Fixably notes that without a common standard, acquisition costs across suppliers cannot be compared. After normalization they can. A supplier with a higher price per "A" can be cheaper per phone that is actually A on your scale.

## Step 6: Use the matrix to negotiate and to back up RMAs

The matrix is evidence. Fixably recommends tracking each vendor's device quality over time because it "gives you the data you need to negotiate favorable contracts." Show a supplier their own numbers: "Of your last two shipments, about a third of your A grades came in as our B, mostly for screen scratches." That is a better conversation than "your grades are off."

Agree on the rules before the next order. Common options are:

- they grade to your written standard
- they price on your grade after you regrade on arrival
- they accept returns or credits for phones that convert down more than one grade

Get the return terms in writing. TG Wireless calls "all sales final" suppliers a red flag. When a phone does come in wrong, the photos and flaw notes from Step 3 are what make an RMA claim stick. We cover this in [resolving grade disputes with photos](/learn/resolve-grade-disputes-with-photos).

## Step 7: Keep updating the matrix

A conversion rule is not permanent. Suppliers change graders, change sources and change how strict they are. Keep regrading a sample of each grade in every shipment and update the matrix as you go.

How much to sample is your call. A reasonable pattern is to regrade every phone from a new supplier, then move to a sample of each grade once the matrix stops changing much between shipments, and go back to full regrading if the shares move. Keep doing lock and IMEI checks on every unit regardless.

Grades also go stale. In a recap of a 2026 industry panel, Apkudo argued that a device graded yesterday by a robot carries more trust than one graded three months ago by a person. Apkudo sells device testing services, so weigh that framing, but the timing point applies to any grade. Phones get handled, shipped and stored after grading so an old grade is more likely to have drifted.

## Using a common reference scale

Some buyers map every supplier to a shared reference scale first, such as CTIA's voluntary cosmetic grades, and then map that to their own. Fixably suggests mapping vendor grading processes to a standard such as CTIA's. This helps when you buy from a lot of suppliers because each one only needs one mapping.

The catch is that a short summary of CTIA's scale may not define every grade. SERI's summary defines A, B and D in short phrases and does not define C. You still need your own measured rules underneath.

## Where software helps

Normalization is mostly bookkeeping plus consistent regrading and both are slow by hand. A photo-based grading tool can do the regrading the same way every time and keep the evidence attached. inphox Autograding, for example, measures each flaw on six sides, returns a 0 to 100 score banded into your own A to D cutoffs, and has a grade normalization feature: when another seller grades with Autograding and shares the result, it is converted to your standard. Whatever tool you use, keep the per-IMEI record because the matrix comes straight from that data.

For the wider buying process, including payment terms and inspection, see our guide to [buying wholesale phone lots](/learn/buy-wholesale-phone-lots).


You can grade one device free without an account. [Try inphox Autograding](/autograding). The free grade without an account can be paused when the daily trial budget is used up. inphox Autograding is available to customers in the United States only. New Autograding accounts get a one-time $2.00 credit.

## FAQ

### How do I compare acquisition cost across suppliers whose grading criteria differ?

Regrade a pilot lot from each supplier on your own standard and record how their grades convert to yours. Then price each offer on the expected mix of your grades, not their labels. A supplier that looks more expensive per "A" can be cheaper per phone that is actually A on your scale.

### Delivered grades do not match what the supplier promised. Do I renegotiate or open an RMA?

Do both, in that order of urgency. Open an RMA or credit request for the phones that are clearly off, with photos and flaw notes per IMEI. Then use your conversion matrix to renegotiate future orders, either by having them grade to your written standard or by pricing on your grade after you regrade.

### Do I really have to pay my own staff to regrade every lot I buy?

At first, yes, for a new supplier. Once their conversion rule is stable over a few shipments, you can regrade a sample of each grade instead of every phone and go back to full regrading if the numbers move. Lock and IMEI checks should still run on every unit.

### Should I place a small pilot order to test a supplier's grading before buying in volume?

Yes. A pilot order is the cheapest way to learn how a supplier's grades convert to yours. Ask for a mix of grades, regrade every phone, and record the results per IMEI before you place a larger order.

### The supplier will not give me an IMEI log before payment. Should I go ahead?

TG Wireless advises buyers to always request full IMEI logs before paying the balance and to walk away when a supplier says documentation only comes after delivery. Without the log you cannot check locks or blacklist status, and you cannot tie grades to specific phones for an RMA.

### Is "all sales final, no RMA" normal in wholesale phones?

Some suppliers sell that way, but it shifts all the grading risk to you. TG Wireless lists "all sales final" as a red flag. If you do buy on those terms, price the lot on your own normalized grade mix, not the supplier's labels.

## Sources

- "How Poor Grading Standards Impact the Used Devices Market," Fixably, 2023-08-02. https://www.fixably.com/blog/how-poor-grading-standards-impacts-the-used-devices-market
- "Wholesale Phone Scams: 10 Red Flags Every Buyer Must Avoid," TG Wireless Editorial Team, 2026-01-11. https://tgwireless.com/wholesale-phones-blog/wholesale-phone-scams-10-red-flags-every-buyer-must-avoid
- "How to Grade Used Phones: A Wholesale Buyer's Guide," TG Wireless Editorial Team, 2026-01-11. https://tgwireless.com/wholesale-phones-blog/how-to-grade-used-phones-a-wholesale-buyers-guide
- "Lack of trust costing secondary device market billions," Kristen Barry, Apkudo, 2026-07-14 (updated 2026-11-25). https://www.apkudo.com/post/lack-of-trust-costing-secondary-device-market-billions
- "CTIA Grading Q&A," SERI, updated 2024-05-13. https://sustainableelectronics.org/knowledge-base/ctia-grading-qa/
- eBay Refurbished Grading Criteria (PDF), eBay, retrieved December 2026. https://ir.ebaystatic.com/cr/v/c01/Refurb_Grading_Criteria_Q2-2025_05.23.24_US.pdf
- "What are Back Market phone grades?," Back Market, updated 2024-09-06. https://www.backmarket.com/en-us/c/smartphones/what-are-back-market-phone-grades
