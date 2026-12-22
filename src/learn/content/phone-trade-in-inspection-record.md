A buyback team integrating phone grading into its trade-in workflow needs more than a letter grade passed from one system to another. An inspection record should preserve the observations that justify the condition grade, distinguish incomplete checks from completed ones, and keep the resulting offer separate. Otherwise, when a customer questions an offer, the team may have a number but no clear explanation of how it was reached.

inphox Autograding grades the cosmetic condition of a phone from photos. Each device gets a score from 0 to 100, a grade and a written condition summary. inphox Autograding has an API for uploads, grades, batches and webhooks.

[API documentation](https://autograding.inphox.net/api/docs)

## Separate the observations from the decision

Treat the inspection as a record of what was observed, not a prediction of what the phone is worth. A cosmetic condition grade describes visible wear under an agreed standard. A functional check answers a different question about operation. An offer combines relevant inspection outcomes with the buyer's commercial rules.

Apple's guide to inspecting preowned iPhones addresses physical damage, battery condition, parts history and operation separately. The distinctions matter when designing a data record, because a clean exterior cannot establish that every function works. SERI's CTIA grading Q&A also discusses the distinction between cosmetic and functional assessment.

A useful architectural rule is that the offer service consumes an inspection result rather than quietly rewriting it. Keep the grade originally returned by the inspection process available when applying a different commercial classification. A change in the offer should not change the evidence describing the phone.

## Give each part of the record a clear job

The following field groups are a suggested internal design, not an existing vendor response schema.

| Field group | Suggested contents |
|---|---|
| Identity | Internal unit reference, confirmed model, storage capacity, configuration |
| Cosmetic observations | Grade, grading standard revision, observed defects by location, relevant evidence reference |
| Functional assessment | Individual check outcomes, incomplete checks, examiner notes |
| Eligibility | Separate outcome for each applicable status check, source and check time |
| Review | Unresolved observations, reviewer decision, reason for any override |
| Offer | Decision reference, input revision, applicable offer rule, decision time |

Use a stable internal unit reference so that successive inspection attempts can be connected to the same phone. Keep the inspection attempt distinct from the unit itself: a corrected observation should create a traceable new assessment rather than silently replacing the record used for an earlier quote.

Avoid recording an empty result as a pass. A camera check that has not been performed and a camera check that passed should occupy different states. This also applies to an unreadable photo or an unresolved grade boundary.

## Translate the grade before handing it to valuation

A grading service and a valuation service may use different condition categories. RecommerceIQ's public API documentation illustrates how valuation requests can depend on device attributes and condition categories, including aesthetic classifications and broken-part inputs. Its published definitions demonstrate why mapping a letter alone is insufficient.

Keep an explicit translation between the inspection standard and the categories accepted by the downstream offer engine. Define which inputs must be present before the translation is valid. If a destination classification combines cosmetic and functional information, supplying a cosmetic letter without the required functional outcome is not enough.

Record the translation version alongside the decision. When the destination definitions change, the team can identify which offers were made under the previous mapping. Do not present a guessed translation as a confirmed match. Where the relationship between standards is ambiguous, route that unit to review.

## Walk through a phone with conflicting inputs

Consider an illustrative incoming phone with minor marks on the housing, an apparently clean display and an unfinished camera check.

The inspector records the visible observations under the team's current cosmetic criteria. The camera outcome remains pending. The eligibility checks are recorded independently as they are completed. The offer engine receives only the confirmed inputs and an indication that the camera check remains unresolved.

Depending on the buyer's rules, the workflow might return a provisional offer or defer the final decision until the missing check is resolved. Neither outcome requires changing the cosmetic observations.

Suppose the camera later fails its test. The functional assessment changes and the offer can be reconsidered. The original cosmetic evidence remains available. This distinction gives a reviewer a clearer explanation of the revised decision: it was a functional finding, not necessarily a different opinion about the visible wear.

## Handle duplicate messages and revised assessments

An integration should expect that a result may arrive again or that an older assessment may finish after a newer one. Associate each received result with its inspection attempt. Before updating a downstream decision, check that the assessment is the one currently associated with that unit.

Test the handoff with deliberately incomplete records, repeated notifications, conflicting grades and corrected observations. Confirm that a repeated message does not create a second offer and that an unresolved check cannot be turned into a completed one by omission.

For a first integration, start with the documented response fields and use a small controlled sample of phones. Compare the original inspection record with what the receiving system actually displays. A successful handoff means the receiving team can explain the inputs used for its decision, including what remains uncertain.

You can grade one device free without an account. [Try inphox Autograding](/autograding). The free grade without an account can be paused when the daily trial budget is used up. inphox Autograding is available to customers in the United States only. New Autograding accounts get a one-time $2.00 credit.

## FAQ

### Does a cosmetic grade determine the trade-in offer?

Not on its own. The buyer decides how condition, other inspection results and commercial inputs affect the offer.

### Can two grading scales share the same letter without sharing the same meaning?

Yes. Compare the actual definitions and required observations before building a translation between them.

### What should happen when a required check is missing?

Record the check as incomplete. Follow the buyer's rules for provisional offers or review rather than assuming a passing result.

## Sources

- Apple Support, If you want to buy a preowned iPhone: https://support.apple.com/en-us/104999
- SERI, CTIA Grading Q&A: https://sustainableelectronics.org/knowledge-base/ctia-grading-qa/
- RecommerceIQ, API documentation: https://www.recommerceiq.com/docs
