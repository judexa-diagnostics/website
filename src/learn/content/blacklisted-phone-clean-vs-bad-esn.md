A clean ESN means the phone's IMEI is not flagged on a device block list, so carriers will let it activate. A bad ESN means the IMEI has been reported, usually as lost or stolen, and participating carriers will refuse it service.

The words are old since ESN was a CDMA identifier, and today almost every phone is checked by its 15-digit IMEI. The trade kept the phrase, so "clean ESN" on a listing nearly always means "the IMEI was checked and came back clear." For the number itself, see [IMEI explained](/learn/imei-explained).

## What a block list actually is

Carriers share reports of lost and stolen phones through a central database run by the GSMA. GSMA Device Check is the lookup service on top of it. GSMA says its data is provided by mobile network operators and approved commercial device owners.

In the US, the public face of this is CTIA's Stolen Phone Checker. CTIA describes it as a public service designed to limit the resale of lost and stolen mobile devices in the United States, and it is powered by GSMA Device Check. According to CTIA's FAQ:

- Data comes from more than 170 contributors in more than 45 countries.
- Those contributors are mainly mobile operators, and can include third parties such as insurers or large distributors.
- A red result means the device is "Reported Lost or Stolen", is on the GSMA Block List, and is likely also blocked on other cellular networks.
- A green result means the device was not on the Block List when you ran the query.

When GSMA announced it was powering CTIA's checker in May 2017, it listed AT&T, Sprint, T-Mobile, US Cellular and Verizon Wireless as the US operators involved, and said data came from over a hundred carriers worldwide.

## What clean and bad really tell you

Here is what each result does and does not say.

| Result | What it means | What it does not tell you |
|---|---|---|
| Clean / green | The IMEI was not flagged at the moment you checked | That the phone is paid off, that it will stay clean, or that it is not locked to an account |
| Bad / red | The IMEI is flagged on the GSMA Block List | Whether the person in front of you stole it |
| Details do not match the phone | Possible counterfeit or tampered identity, per GSMA | Anything good |

Two points from the official FAQs are worth repeating to every new hire.

First, green is a snapshot. CTIA says the result reflects the status at the time of the query. A phone can be reported after you buy it. Swappa's forum has a real example: a buyer's SIM stopped working in April 2023, about a month after the purchase, and T-Mobile told them the phone had been reported stolen.

Second, read the device details as well as the color. GSMA says that if the report does not match the device in your hand, it could be a counterfeit or its electronic identity may have been tampered with. A green result on a phone that the database calls a different model is not a clean phone.

## Bad ESN reasons beyond theft

GSMA's FAQ names lost and stolen devices, then says devices can also be flagged for other reasons that make them unsuitable for use on cellular networks.

In trade slang, "bad ESN" also gets used for phones blocked over unpaid accounts. CTIA's Stolen Phone Checker site says a carrier may block a device because of billing issues with the owner, and that such a device would not appear on the GSMA Block List. So a green result does not rule it out. Carrier unlock policies add to this. Verizon's prepaid policy, effective February 18, 2026, says the lock is removed after 365 days unless the device is deemed stolen or fraudulently purchased. We cover the financing side in [financed phones and buyback risk](/blog/financed-phones-buyback-risk).

## How to check a phone's ESN status

1. Dial *#06# to read the IMEI from the phone. If it shows two IMEIs, check both.
2. Enter it in the CTIA Stolen Phone Checker or another GSMA Device Check based service.
3. Compare the returned make and model to the phone in your hand.
4. Save the result with the date and time. A screenshot is better than nothing. A record tied to the IMEI is better.
5. Check again before you resell or ship, because the status can change.

Some states make this part of the law for certain sellers. Washington, for example, requires automated kiosks that buy phones to check the IMEI or MEID against stolen-item databases (RCW 19.60.105). The state law guide has more.

## What a blacklisted phone is worth

We do not have a published price gap to give you and we would rather not make one up. Its value comes from what a blocked phone can and cannot do.

- **It will not get cellular service** on the networks that honor the block list. CTIA says a reported phone is likely blocked on other networks too.
- **It may still work on Wi-Fi** as a media player or camera, if it is not also account locked.
- **Its parts may not be as useful as you expect.** Apple extended Activation Lock to iPhone parts in 2024, and Apple's Repair Assistant page says a part that someone else installed might be locked to another Apple Account. A part pulled from a locked phone can carry that problem into the next repair.
- **It can create legal exposure.** In Washington, once police notify a dealer that property is stolen, the dealer must hold it for 120 days unless the law enforcement agency releases it in writing or a court orders it (RCW 19.60.045). Other states have their own hold rules.

A lot of buyers in wholesale call these "blacklisted stock" and price them as parts or as-is, if they take them at all. If you buy lots, insist on an IMEI log before you pay. Our guide to [buying wholesale phone lots](/learn/buy-wholesale-phone-lots) covers that.

## What to do if you bought a blacklisted phone

### If you are a consumer

1. **Contact the seller first.** Swappa's FAQ says the first step for a device blocked after purchase is to report it to the seller.
2. **Use your payment protections.** Swappa points buyers to PayPal's dispute process first. If that window has passed, it expects the seller to pay back the current market value or replace the device, and suggests contacting your bank or card company if they refuse.
3. **Contact your carrier and the police if it was reported stolen.** That is CTIA's advice for a device reported stolen.
4. **Do not pay for "IMEI repair" or blacklist removal services.** GSMA's rules say an IMEI shall not be changed after manufacture and must resist tampering. Only the party that filed the report can clear it.

### If you are a business

1. Stop. Do not reset, repair or list the phone.
2. Record the IMEI, the result, the date and the seller's details from your intake records.
3. Check what your state requires. A lot of states require holds and police reporting for secondhand dealers.
4. Contact the seller if you can. If the report was a mistake, only the reporting carrier or owner can clear it.
5. Treat the cost as a loss until it is resolved. Do not pass it to the next buyer as a working phone.

## How shops cut the risk

- Check the IMEI before you pay, not after.
- Check again before resale or shipment.
- Keep the seller's ID and a signed ownership statement where your state requires one.
- Look for account locks and financing on the same visit. See [how to check a used phone before buying](/learn/check-used-phone-before-buying).


inphox Diagnostics runs the IMEI, carrier, blacklist, Find My and MDM checks in one pass and keeps them on one record per device. [See inphox Diagnostics](/diagnostics); the Always Free plan includes 25 device checks a month.

## FAQ

### What does bad ESN mean on a phone?
It means the phone's IMEI is flagged on a block list, usually because it was reported lost or stolen. Carriers that use the list will not activate it. The term comes from old CDMA phones, but people still use it for IMEI checks.

### What does clean ESN mean?
It means the IMEI was not on the block list when it was checked, so it can activate. It does not mean the phone is paid off or free of account locks. It can also change if someone reports the phone later.

### Can a phone become blacklisted after I buy it?
Yes. CTIA says a check only reflects the status at the time you run it. Swappa's forums include a case where a phone was reported stolen about a month after the sale and stopped working.

### What should I do if I bought a blacklisted phone?
Contact the seller and ask for a refund, and use your marketplace or card protections. If it was reported stolen, CTIA says to contact your carrier and local police. Do not pay for services that claim to change or clean the IMEI.

### Is the CTIA Stolen Phone Checker free?
CTIA describes it as a public service for checking whether a device was reported lost or stolen in the US. It is powered by GSMA Device Check and draws on data from more than 170 contributors in more than 45 countries.

**This is a summary, not legal advice. Check your state's rules and your carrier's current terms.**

## Sources
- About CTIA and Stolen Phone Checker, CTIA, retrieved 2026-12. https://stolenphonechecker.org/spc/about.jsp
- Stolen Phone Checker FAQs, CTIA, retrieved 2026-12. https://stolenphonechecker.org/spc/faqs.jsp
- GSMA Device Check FAQs, GSMA, retrieved 2026-12. https://devicecheck.gsma.com/rtlapp/faqs/
- GSMA Device Check powers CTIA's Stolen Phone Checker, GSMA, 2017-05-18. https://www.gsma.com/newsroom/article/gsma-device-check-powers-ctia-stolen-device-checker-service/
- TS.06 IMEI Allocation and Approval Process v27.0, GSMA, 2025-01-06. https://imeidb.gsma.com/imei/resources/documents/TS.06%20v27.0.pdf
- Phone reported stolen over a month after purchase, Swappa Forums, 2023-04-13. https://swappa.com/forums/thread/FXDY3177/phone-reported-stolen-over-month-after-purchase
- What happens if a device I buy gets blocked in the future?, Swappa FAQ, retrieved 2026-12. https://swappa.com/faq/answer/imei-blacklist-future
- Device Unlocking Policies, Verizon, effective 2026-02-18. https://www.verizon.com/about/consumer-safety/device-unlocking-policy
- Apple to expand repair options with support for used genuine parts, Apple Newsroom, 2024-04-11. https://www.apple.com/newsroom/2024/04/apple-to-expand-repair-options-with-support-for-used-genuine-parts/
- Use Repair Assistant to finish an iPhone or iPad repair, Apple Support, published 2026-11-05. https://support.apple.com/en-by/120579
- RCW Chapter 19.60, Pawnbrokers and second-hand dealers, Washington State Legislature, retrieved 2026-12. https://lawfilesext.leg.wa.gov/law/RCWPDF/RCW%20%2019%20%20TITLE/RCW%20%2019%20.%2060%20%20CHAPTER/RCW%20%2019%20.%2060%20%20COMBINEDCHAPTER.pdf
