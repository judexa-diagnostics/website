Manual bench grading costs the least to start but is the least consistent, robotic grading is the most controlled but needs real capital and floor space, and photo-based AI grading sits in between with low setup cost and the same rules applied to every phone. Which one fits depends on your volume, your space and whether your phones arrive at your bench or stay with the customer.

None of the three tests function. Cosmetic grading of any kind tells you how a phone looks. You still need diagnostics, battery checks and lock checks, which we cover in our [used phone test checklist](/learn/used-phone-test-checklist).

## The three methods in plain terms

### Manual bench grading

A person picks up the phone, looks at each side under a lamp, sometimes with a loupe or magnifier, and assigns a grade from a written standard or from memory. This is how a lot of repair shops, pawn stores and small refurbishers grade today.

### Photo-based AI grading

Someone photographs each side of the phone, either with a normal phone camera or at a simple photo station, and software finds and measures flaws and returns a grade. The photographer does not need grading skill, only a repeatable way to take photos.

Marketplaces already use this with consumers. Back Market's trade-in flow has a "Grade with AI" option where the customer photographs the front, back, top, bottom and both edges, and the AI "suggests the overall grade of your device, appearance-wise." Functional questions come after that.

### Robotic grading

A machine handles the phone and photographs it inside a controlled enclosure, often a tunnel or fixture with fixed cameras and lighting. Software grades the images. Apkudo, a device automation company, describes companies using "AI-based robotics" to analyze device surfaces. These systems are built for high, steady volume in one location.

## Side-by-side comparison

| Factor | Manual bench | Photo-based AI | Robotic |
|---|---|---|---|
| Upfront cost | A lamp, a magnifier and a trained person | A phone or simple photo station and a software plan | Equipment purchase or lease, installation, floor space |
| Ongoing cost | Grader time on every phone | Capture time plus a per-device or per-photo fee | Maintenance, operator time, software |
| Skill needed at the station | High. Grading judgment | Low. Taking consistent photos | Low to medium. Loading and running the machine |
| Consistency | Varies by grader and by shift | Same rules on every phone. Depends on photo quality | Same rules in fixed light. Usually the most controlled |
| Evidence | Only if the grader also takes photos | Photos are the input, so evidence is built in | Images are captured, sharing depends on the system |
| Works away from your site | Only if a trained person is there | Yes, from any phone camera | No |
| Model changes | A person adapts right away | Software has to support the model or type | Fixtures and handling may need setup per form factor |
| Function testing | No | No | No |

## Consistency: what the evidence says

### Manual grading is not consistent with itself

NSYS wrote in 2021 that "Even the same employee may grade the same device differently." Apkudo's quality team says manual grading "introduces subjectivity" and that graders can be affected by fatigue.

There is one number that gets repeated a lot. In a recap of a Mobile Disrupt 2026 panel, Apkudo wrote that "Manual grading accuracy tops out at around 40%-60%." The recap does not say how that was measured or who measured it, and Apkudo sponsored the panel and works in grading automation, so treat it as a claim from an interested party, not a study. We have not found an independent public benchmark of manual grading accuracy. That is why we suggest testing your own team below.

### Automated grading is consistent with itself, if the input is consistent

Software applies the same rules every time, so the same photos in should give the same grade out. The variable is the input. Robotic systems control the input with fixed lights and positions which is their main advantage. Photo-based grading depends on the person taking the photos, which is why capture guidance matters so much. Our [guide to taking grading photos](/learn/how-to-take-grading-photos) covers it.

Automated grading depends on the rules and training behind it. Apkudo describes training AI on human-graded examples, comparing AI grades with human grades and refining the model where they disagree, which it calls "agreement calibration." That is a sensible approach, and it also means an AI model can inherit the bias of the people who labeled its training data. Our guide on [how AI cosmetic grading works](/learn/how-ai-cosmetic-grading-works) explains how to audit one.

## Cost: a worked example with your own inputs

We do not quote market averages for labor or equipment here because we have not found reliable public ones. You can run the math on your own numbers instead. The example figures below are made up for illustration only. Replace every one with yours.

### Manual bench cost per phone

Cost per phone = (seconds to grade one phone ÷ 3,600) × loaded hourly labor cost

Example with made-up inputs: if grading takes 90 seconds and labor costs $20 an hour, that is 90 ÷ 3,600 × $20 = $0.50 per phone. Add the cost of regrading the phones that come back as disputes.

### Photo-based cost per phone

Cost per phone = (seconds to photograph one phone ÷ 3,600) × hourly labor cost + software cost per phone

Example with made-up inputs: if photographing six sides takes 30 seconds at the same $20 an hour, that is about $0.17 in labor. Add the software fee. For inphox Autograding that is 6 cents a photo and at most 10 cents a device on the starting tier, with no charge for a device that fails to grade, so the example comes to about $0.27 per phone. Other tools price differently, some by subscription.

### Robotic cost per phone

Cost per phone = (equipment cost ÷ phones graded over its useful life) + (yearly maintenance and software ÷ phones per year) + operator time per phone

The first term is the one people forget. A machine that costs a lot but grades a huge number of phones over its life can come out cheap per phone. The same machine at a site that grades a few hundred phones a week can come out expensive. Ask the vendor for the full cost of ownership and divide it by your real volume, not their rated throughput.

### The cost you do not see on the invoice

Every method also has an error cost. A phone graded too high comes back as a return or a "not as described" claim. A phone graded too low sells for less than it could have. If you track returns by grade and regrades per grader, you can put a number on this for your own shop. Fixably notes that buyers who cannot trust incoming grades end up paying for their own labor and tools to regrade, which is the same cost showing up one step later.

## How to test consistency in your own shop

You can measure this without any vendor's help. Pick 30 to 50 phones that cover all your grades.

1. **Repeatability.** Have the same grader grade every phone twice, a few days apart, without seeing the first result. Count how many got the same grade both times.
2. **Reproducibility.** Have two or three graders grade the same phones independently. Count how often they agree.
3. **Automated comparison.** Run the same phones through any automated method you are considering, twice. Count how often it agrees with itself and with your best grader.
4. **Look at the disagreements.** A lot of them will be borderline phones. Check whether your written standard covers them clearly.

These counts come from your own phones so they tell you more than any number a vendor quotes, including ours.

## Which method fits which operation

| Situation | What usually fits |
|---|---|
| Repair shop or pawn store grading a few phones a day | Bench grading with a written standard, or photo grading for consistency and evidence |
| Buyback program where customers grade at home | Photo grading, since the phone is not at your bench |
| Multi-location operation that wants the same grade everywhere | Photo grading with a shared standard |
| Wholesaler regrading incoming lots | Photo grading for speed and evidence, bench review for borderline units |
| Very high, steady volume in one facility | Robotic grading, if the cost per phone works at your real volume |
| Any of the above | Separate functional diagnostics and lock checks on every phone |

A lot of operations end up with a mix. An automated method grades every phone, and a person reviews the borderline ones and anything flagged. We go deeper on the hardware question in [do you need robotics to grade phones](/blog/do-you-need-robotics-to-grade-phones), and compare tools in [best phone grading software](/blog/best-phone-grading-software).


You can grade one device free without an account. [Try inphox Autograding](/autograding). The free grade without an account can be paused when the daily trial budget is used up. inphox Autograding is available to customers in the United States only. New Autograding accounts get a one-time $2.00 credit.

## FAQ

### How accurate is manual phone grading really?

There is no independent public benchmark we know of. Apkudo, which sponsored the panel, wrote in a 2026 recap that manual grading accuracy "tops out at around 40%-60%," without explaining the method. The best answer for your shop is to measure it: have graders regrade the same phones blind and count how often they agree.

### What is the difference between Shake to Trade-in, Scan to Trade-in and AI grading on Back Market?

According to Back Market's help center, Shake to Trade-in estimates your phone's trade-in value when you shake it, and Scan to Trade-in detects the model from a photo. AI grading is the step where you photograph each side of the phone and the AI suggests an appearance grade. You then answer functional questions, which lead to the trade-in offer.

### How does cosmetic grading of used phones work step by step?

The phone is cleaned and taken out of any case, then each side is inspected for scratches, scuffs, dents, cracks and display marks under set lighting. Each flaw is compared with the grade definitions, and the worst surface or a combined score sets the grade. Function, battery and locks are checked separately because cosmetic grading cannot see them.

### How much money do grading mistakes cost?

It depends on your volume and prices, and we have not found a reliable industry figure. Overgrading shows up as returns and "not as described" claims, while undergrading shows up as lost margin. Tracking returns by grade and the share of phones regraded on review gives you your own number.

### Does photo grading need special hardware?

Not always. Some photo grading tools work with photos from any phone camera, while robotic systems need their own enclosure. Consistent lighting and a plain background improve results with any camera.

## Sources

- "What's the difference between Shake to Trade-in, Scan to Trade-in, and AI Grading?," Back Market Help Center, 2026-09-25. https://help.backmarket.com/hc/en-us/articles/16581114209820-How-does-Shake-to-Trade-in-work
- "Decoding the Cosmetic Grading Process for Used Mobile Phones," Asa Gismervik, Apkudo, 2024-12-06 (updated 2026-11-25). https://apkudo.com/post/decoding-cosmetic-grading-process-used-mobile-phones
- "The Confusion Tax: Why Lack of Trust is Costing the Secondary Device Market Billions," Kristen Barry, Apkudo, 2026-07-14 (updated 2026-11-25). https://www.apkudo.com/post/lack-of-trust-costing-secondary-device-market-billions
- "Top-5 problems of refurbished phone grading and how to fix them," Diana Kisling, NSYS Group, 2021-05-14. https://nsysgroup.com/blog/top-5-problems-of-refurbished-phone-grading
- "How Poor Grading Standards Impact the Used Devices Market," Fixably, 2023-08-02. https://www.fixably.com/blog/how-poor-grading-standards-impacts-the-used-devices-market
