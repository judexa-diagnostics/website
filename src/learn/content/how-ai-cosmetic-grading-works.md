AI cosmetic grading takes photos of each side of a device, finds and measures visible flaws such as scratches, scuffs, dents and cracks, and turns those measurements into a score or grade using a set of rules. It only judges how the device looks. It cannot tell you whether the touchscreen, speakers, battery or cameras work, so it has to be paired with diagnostics.

This guide walks through what happens between the photo and the grade, what a camera can and cannot pick up, and how to check an AI grade before you rely on it.

## The pipeline from photo to grade

Most photo-based grading systems follow the same broad steps even if they are built differently.

### 1. Capture

Someone photographs each side of the device. For a phone that usually means the front, back and four edges. Back Market's trade-in AI grading, for example, asks customers for the front, back, top, bottom and both edges, and recommends removing the case and stickers and using good lighting. Robotic systems do the same thing with fixed cameras inside an enclosure.

### 2. Photo quality checks

Before grading, a good system checks whether each photo is usable. Is it in focus? Is the whole side in frame? Is there glare covering part of the surface? Is it the right side? A blurry or glare-heavy photo can hide a scratch or create a fake one, so a system that grades bad photos without warning you is a red flag.

### 3. Finding the device and its parts

The software locates the device in the photo and separates it from the background. Then it splits each side into regions, such as the active screen area, the bezel, the back glass, the camera lens covers and the frame. The split is needed because the same scratch counts differently on the screen than on the frame, and a lot of grading standards describe each surface separately.

### 4. Detecting flaws

Computer vision models look for patterns that match known kinds of cosmetic damage. Common ones include:

- fine scratches and hairlines
- deep scratches and gouges
- scuffs and worn coating on edges and corners
- dents and dings on the frame
- cracks and chips in front glass, back glass and camera lenses
- discoloration, fading and staining
- missing or damaged parts you can see, such as a missing SIM tray or button
- residue, engraving and stickers

Each detected flaw gets a type and a location.

### 5. Measuring each flaw

This is where photo grading differs most from a quick human look. Instead of "some scratches," the system records how many, how long, how large and where. That lets you write rules like the ones marketplaces use. eBay's Good refurbished grade, for example, allows "Less than 3 scratches <1/2 inch wide on screen" and "No more than 10 visible scuffs, nicks, or dents across body of phone." A human grader has to estimate those counts. Software can count them.

### 6. Scoring

The measurements are combined into a result. Some systems output a letter directly. Others output a numeric condition score and then band it into letters. Scoring rules usually weight the screen more than the back, and the back more than the frame, and some flaws (such as a crack) can override everything else. We explain why a number first is useful in [condition score vs letter grade](/blog/condition-score-vs-letter-grade).

### 7. Banding to your grade

The score is mapped to a grade scale. The useful systems let you set the cutoffs so the result matches your own standard instead of the vendor's. inphox Autograding works this way. It looks at six sides and 15 kinds of cosmetic condition, rates each flaw by how severe it is, returns a 0 to 100 condition score and bands it into A to D using cutoffs you set.

### 8. Output with evidence

A good result shows its work: the photos, where each flaw is, what type it is and how big it is. That evidence is what lets you audit the grade, show it to a buyer or settle a dispute.

## How the models learn

Detection models are trained on a lot of example images that people have labeled. Apkudo's quality team describes the loop as training on human-graded examples, comparing the AI's grades with human assessments, and refining the model where they disagree. It calls this "agreement calibration."

Two things follow from that. First, an AI grader can be very consistent, because it applies the same learned rules every time. Second, it can inherit the habits of whoever labeled the training data. If the labelers were strict about frame scuffs and lenient about camera lenses, the model may be too. This is one reason to audit an AI grade before you trust it.

## What AI can see well from photos

- **Surface flaws with contrast.** Scratches, scuffs, chips and cracks that catch light or break up a reflection.
- **Counts and sizes.** How many flaws, how long and how large, on which surface.
- **Location.** Whether a scratch is in the active screen area or on the bezel, which matters to buyers.
- **Cracks in glass and lens covers.** These usually show clearly in a sharp, evenly lit photo.
- **Consistency across a lot.** The same rules applied to phone number one and phone number five hundred.

## What AI cannot see from photos

For resale, this list is the more important one.

- **Function.** A photo cannot test the touchscreen, buttons, speakers, microphones, cameras, Face ID, charging or connectivity. Use a diagnostic run for those. Our [used phone test checklist](/learn/used-phone-test-checklist) covers the tests.
- **Battery health.** It has to be read from the device. Apple shows battery health on iPhone under Settings > Battery > Battery Health, and Google shows it on Pixel 8a and later.
- **Locks and IMEI status.** Activation Lock, Google FRP, MDM enrollment, carrier locks and blacklist status are invisible in a photo. Apple's buyer guidance says "If the iPhone is Activation Locked, don't buy it." See [what to check before buying a used phone](/learn/check-used-phone-before-buying).
- **Parts history.** On iPhone 12 and later, Parts and Service History under Settings > General > About shows whether the battery, display, logic board and cameras are genuine, used or unknown. A photo of a screen cannot tell you if it is genuine.
- **Display defects with the screen off.** Burn-in, dead pixels, tint and lines often show only on a lit screen with solid color test patterns. If the photos are of a dark screen, those defects will not be graded.
- **Depth you would feel.** A grader can run a fingernail across a scratch. A camera sees contrast, not depth. Deep scratches usually show more contrast, but a fine crack and a deep scratch can look alike in one photo. Buyers on Swappa's forum ask exactly that question about listings.
- **What is hidden.** Flaws under a case, a screen protector or a sticker, and dirt that looks like a scratch.
- **Liquid damage inside.** Corrosion or tripped liquid indicators inside the device are not visible in photos of the outside.

Basically, AI grading is the cosmetic part of a full device record, next to diagnostics, battery health, lock checks and parts history.

## How to audit an AI grade

Do not take any AI grade on trust, ours included. These are the checks we suggest.

1. **Open the evidence.** Look at the photos and the flaws the system marked. Does each marked flaw exist on the phone in your hand? Did it miss anything you can see?
2. **Check the photos first.** If a photo has glare, blur or a cropped edge, the grade for that side is weak. Retake it and grade again. Our [photo guide](/learn/how-to-take-grading-photos) covers capture.
3. **Check the cutoffs.** Make sure the grade bands match your written standard. A correct score banded with the wrong cutoffs gives the wrong letter.
4. **Test repeatability.** Photograph the same phone twice, at different times, and grade both. The result should be the same or very close. If it jumps a grade, the capture setup is probably inconsistent.
5. **Compare with your best grader on a reference set.** Pick 30 to 50 phones across all grades. Have your most careful grader grade them blind and compare. Look at where they disagree and why.
6. **Split by finish and color.** Check results on matte backs, glossy backs and mirror-finish frames separately, and on dark and light colors. Reflective surfaces are where photo grading is most likely to struggle.
7. **Watch the borderline phones.** Disagreements usually happen near a grade cutoff. Decide whether a person reviews phones within a few points of a boundary.
8. **Track outcomes.** Record returns and "not as described" claims by grade. If one grade comes back more than the others, your cutoffs or capture need work.
9. **Ask about data.** Find out whether the vendor keeps your photos and whether they use them for training. Photos can show reflections, labels or screen content.

For the cost and consistency tradeoffs against bench and robotic grading, see [photo vs bench vs robotic grading](/blog/photo-vs-bench-vs-robotic-grading).

## Using AI grades with buyers and sellers

The biggest practical benefit of AI grading may be trust, not speed. In an Apkudo recap of a 2026 industry panel, B-Stock's VP of Mobility is reported as saying wholesale buyers "frequently retest lots because they don't trust the original triage data." A grade that comes with photos and measured flaws gives the other side something to check, which is very different from a letter on a spreadsheet.

That also makes disputes shorter. If a buyer says a phone was graded wrong, you can show the photos and the measured flaws from the time it was graded. We cover that process in [resolving grade disputes with photos](/learn/resolve-grade-disputes-with-photos).


You can grade one device free without an account. [Try inphox Autograding](/autograding). The free grade without an account can be paused when the daily trial budget is used up. inphox Autograding is available to customers in the United States only. New Autograding accounts get a one-time $2.00 credit.

## FAQ

### Can AI grading tell if a used phone works?

No. AI cosmetic grading judges appearance from photos. It cannot test the touchscreen, speakers, cameras, battery or Face ID, and it cannot see locks or blacklist status. Pair it with a diagnostic run and lock checks on the same device record.

### Is AI grading more accurate than people?

AI grading is more consistent because it applies the same rules every time, but accuracy depends on the photos and on how the model was trained. There is no independent public benchmark we know of. The fair test is to compare an AI tool with your best grader on a reference set of your own phones and check where they disagree.

### Can AI tell a deep scratch from a crack?

Often, but not always from one photo. A camera sees contrast and shape, not depth, so a fine hairline crack and a deep scratch can look similar. One useful tip from a Swappa forum thread on this question: cracks often start or end at the edge of the glass or at a clear impact point, while scratches are placed more randomly. Sharp, evenly lit photos from more than one angle help, and anything flagged as a possible crack should get a quick human look.

### Buyers do not trust our grades and retest every lot. How do we make our grades trusted?

Share the evidence with the grade. Photos of each side, the flaws you graded on and your written grade definitions let a buyer check your work instead of redoing it. Consistent automated grading plus a shareable record per IMEI is the most direct way to build that trust.

### Does a grade go stale?

It can. Phones get handled, shipped and stored after grading, and new scuffs appear. If a grade is more than a few weeks old or the phone has moved through several hands, regrade it before a sale or dispute, and keep the date of each grade on the record.

### Does AI grading need special hardware?

Some systems use robotic enclosures, while others work from photos taken with an ordinary phone camera. Either way, consistent lighting, a plain background and clean, case-free devices give better results.

## Sources

- "What's the difference between Shake to Trade-in, Scan to Trade-in, and AI Grading?," Back Market Help Center, 2026-09-25. https://help.backmarket.com/hc/en-us/articles/16581114209820-How-does-Shake-to-Trade-in-work
- "Decoding the Cosmetic Grading Process for Used Mobile Phones," Asa Gismervik, Apkudo, 2024-12-06 (updated 2026-11-25). https://apkudo.com/post/decoding-cosmetic-grading-process-used-mobile-phones
- "The Confusion Tax: Why Lack of Trust is Costing the Secondary Device Market Billions," Kristen Barry, Apkudo, 2026-07-14 (updated 2026-11-25). https://www.apkudo.com/post/lack-of-trust-costing-secondary-device-market-billions
- eBay Refurbished Grading Criteria (PDF), eBay, retrieved December 2026. https://ir.ebaystatic.com/cr/v/c01/Refurb_Grading_Criteria_Q2-2025_05.23.24_US.pdf
- "If you want to buy a preowned iPhone," Apple Support, 2026-03-16. https://support.apple.com/en-us/104999
- "iPhone Parts and Service History," Apple Support, 2026-10-22. https://support.apple.com/en-us/102658
- "About the battery and performance of iPhone 11 and later," Apple Support, 2026-10-22. https://support.apple.com/en-us/106348
- "Pixel battery health," Google Pixel Help, retrieved December 2026. https://support.google.com/pixelphone/answer/15738128?hl=en
- "Deep scratch or crack?," Swappa Forums, retrieved December 2026. https://swappa.com/forums/thread/FWAX3626/deep-scratch-or-crack
