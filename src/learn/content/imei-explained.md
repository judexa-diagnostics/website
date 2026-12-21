An IMEI is the 15-digit number that identifies one mobile phone on cellular networks. It is made of an 8-digit Type Allocation Code that names the model, a 6-digit serial number for that unit, and 1 check digit that catches typos.

You need it for almost everything in the used phone trade. Blacklist checks, carrier unlock requests, police reports, inventory records and return disputes all key off the IMEI. This guide covers how the number is built, where to find it, how it differs from MEID and ESN, why some phones have two and how to check the last digit by hand.

## What the IMEI is for

The GSMA, which runs the IMEI system, puts it simply in its allocation rules: the IMEI shall uniquely identify each individual unit. Networks read it when a phone connects which is how a carrier can block a reported phone even when someone puts a new SIM in it.

Two other rules from the same GSMA document matter to anyone buying used phones:

- The IMEI shall not be changed after it is programmed into the device at the point of manufacture.
- It shall resist tampering by physical, electrical or software means.

GSMA also says that if a repair replaces the part that holds the IMEI, the old IMEI cannot be reused and a new one must be used. So if a phone's IMEI in software does not match its tray or label, you need to ask why.

## The structure: TAC, serial number and check digit

The IETF's RFC 7254 and the GSMA's TS.06 describe the same layout. The IMEI is 15 decimal digits long.

| Part | Digits | What it identifies |
|---|---|---|
| Type Allocation Code (TAC) | 1 to 8 | The device model. GSMA says each model shall have a unique TAC. |
| Serial number (SNR) | 9 to 14 | One unit of that model. |
| Check digit | 15 | Not an identifier. It validates the other 14 digits. |

A few details that trip people up:

- **The TAC names the model.** GSMA says each TAC can only be used for a single model. One brand will have many TACs across its lineup.
- **TACs come from GSMA-appointed Reporting Bodies.** GSMA has been the Global Decimal Administrator for IMEIs since 2004.
- **The check digit is not sent over the network.** RFC 7254 notes it is transmitted as zero. It exists for people and systems that type or scan the number.

### IMEISV

Some tools and carrier systems show an IMEISV instead. GSMA describes it as the TAC, the serial number and a 2-digit Software Version Number, so 16 digits with no check digit. The software version runs from 00 to 98, with 99 reserved. If a lot sheet shows 16 digits, this is usually why, and the first 14 digits still match the IMEI.

## How to find the IMEI

CTIA and GSMA both list the same main methods.

1. **Dial *#06#.** Open the phone app keypad and enter *#06#. GSMA says this displays the IMEI, MEID or ESN. It is the fastest check at a counter and it reads from the phone itself instead of a sticker.
2. **Look in Settings.** CTIA lists the device settings as a source. On most phones it sits in the About section.
3. **Check the SIM tray.** Apple etches the IMEI on the SIM tray of the iPhone 6s through iPhone 13 families and the iPhone SE (2nd and 3rd generation), including the 11 and 12 lines.
4. **Check the back cover.** Apple etches it on the back of older models such as the iPhone 5, 5s, 5c, 6, 6 Plus and the first iPhone SE.
5. **Look under the battery or on the box.** CTIA and GSMA both mention a label behind the back cover or under the battery on some devices, plus the packaging.

iPhone 14 and later models sold in the US have no SIM tray, and Apple's model identification page does not list an etched IMEI for them. For those, use *#06# or Settings.

A tray or a box can be swapped. When the number matters, such as a buy or a dispute, read it from the phone and compare it to the tray, the box and the seller's paperwork.

## IMEI vs MEID vs ESN

These three get mixed up all the time, partly because the trade still says "ESN check" for any device ID check. CTIA's Stolen Phone Checker FAQ gives the lengths.

| Identifier | Length | Network family | Where you see it now |
|---|---|---|---|
| IMEI | 15 digits | GSM and its successors | Almost every phone sold today |
| MEID | 14 digits | CDMA | Older CDMA phones, older carrier records |
| ESN | 8 or 11 digits | CDMA | Very old CDMA phones, and trade slang |

So "clean ESN" on a listing almost always means the IMEI was checked and came back clean. CTIA also notes that Wi-Fi only devices have no IMEI, MEID or ESN at all, so a Wi-Fi iPad will not have one to check. We cover what clean and bad mean in [clean vs bad ESN](/learn/blacklisted-phone-clean-vs-bad-esn).

## Why some phones have two IMEIs

A lot of you have seen a phone report two IMEIs and wondered which one to use. GSMA's rules explain it. If a device has two or more transceivers, each one must be separately identified on networks. Where two SIMs or SIM profiles can be active at the same time, each must use a separate, unique IMEI.

That covers a lot of current phones. Apple says Dual SIM needs an iPhone XS, XS Max, XR or later, and iPhone 13 models and later support Dual SIM with two eSIMs. Apple's own deployment guide shows why both numbers matter: when an organization clears Activation Lock on a dual-SIM device, Apple says to include both IMEI values in the request.

Store both on your records and run a blacklist check on both, since a carrier may have reported the one tied to the line it served.

## How the check digit works, with a worked example

GSMA says the check digit is calculated with the Luhn formula, the same one used on payment card numbers. You can do it by hand in about a minute.

We will use a made-up IMEI for this example. It is not a real device: **35000011234567** plus a check digit we will work out.

1. Write out the first 14 digits and number their positions from the left, 1 to 14.
2. Double every digit in an even position (2, 4, 6, 8, 10, 12, 14).
3. If a doubled value is 10 or more, add its two digits together (so 14 becomes 1 + 4 = 5).
4. Add up all 14 values.
5. The check digit is whatever brings that total up to the next multiple of 10.

| Position | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Digit | 3 | 5 | 0 | 0 | 0 | 0 | 1 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| Doubled? | no | yes | no | yes | no | yes | no | yes | no | yes | no | yes | no | yes |
| Value used | 3 | 1 | 0 | 0 | 0 | 0 | 1 | 2 | 2 | 6 | 4 | 1 | 6 | 5 |

The doubled digits work out like this: 5 doubles to 10, which becomes 1. 1 doubles to 2. 3 doubles to 6. 5 doubles to 10, which becomes 1. 7 doubles to 14, which becomes 5. The zeros stay zero.

The total is 3 + 1 + 0 + 0 + 0 + 0 + 1 + 2 + 2 + 6 + 4 + 1 + 6 + 5 = 31. The next multiple of 10 is 40, so the check digit is 9.

The full example IMEI is **350000112345679**.

To check a number someone gives you, run the same steps on the first 14 digits and compare your answer to digit 15. If they differ, the number was copied wrong or made up. A passing check digit does not prove the phone is real. It only proves the 15 digits are internally consistent, which anyone can fake.

## Where the IMEI shows up in your business

- **Blacklist and lock checks.** The CTIA Stolen Phone Checker and GSMA Device Check take the IMEI as input. See [how to check a used phone before buying](/learn/check-used-phone-before-buying).
- **Secondhand dealer reports.** California lets a dealer use the IMEI or MEID as the serial number for a handheld electronic device on its CAPSS reports. Florida says the IMEI can serve as the serial number for automated kiosk purchases. The state law guide has the details.
- **Inventory and returns.** The IMEI is the one number that follows the unit from intake to sale. It is how you catch a buyer who returns a different phone. Our guide to [tracking inventory by IMEI](/learn/track-used-phone-inventory-by-imei) goes into the record keeping.

A practical tip for spreadsheets: format the IMEI column as text before you paste. A lot of spreadsheet apps turn a 15-digit number into scientific notation and you lose digits you cannot get back.


inphox Diagnostics runs the IMEI, carrier, blacklist, Find My and MDM checks in one pass and keeps them on one record per device. [See inphox Diagnostics](/diagnostics); the Always Free plan includes 25 device checks a month.

## FAQ

### What is an IMEI number?
It is a 15-digit number that identifies one mobile device on cellular networks. The first 8 digits are the Type Allocation Code for the model, the next 6 are the serial number, and the last is a check digit. GSMA says it should be unique to each unit and should not change after manufacture.

### How do I find my IMEI?
Dial *#06# on the phone keypad and it appears on screen. You can also find it in the device settings, on the SIM tray of many iPhones from the 6s to the 13, or on the box. On US iPhone 14 and later models there is no SIM tray, so use *#06# or Settings.

### Why does my phone have two IMEI numbers?
Phones that can run two SIMs or SIM profiles at once need a separate IMEI for each. GSMA's rules require each active SIM to use a unique IMEI. Record both and check both when you buy or sell the phone.

### What is the difference between IMEI, MEID and ESN?
IMEI is 15 digits and is used by almost all phones today. MEID is 14 digits and ESN is 8 or 11 digits, and both come from older CDMA networks. People still say "ESN check" when they mean an IMEI check.

### Can an IMEI be changed?
GSMA's rules say the IMEI shall not be changed after manufacture and must resist tampering. If a repair replaces the part that holds the IMEI, a new IMEI must be issued instead of reusing the old one. A mismatch between the number in software and the one on the device is a reason to walk away.

### How do I know if an IMEI is valid?
Run the Luhn check on the first 14 digits and compare the result to the 15th digit. If it fails, the number was mistyped or invented. A passing check digit only shows the number is well formed, so still run a blacklist check.

## Sources
- RFC 7254, A Uniform Resource Name Namespace for the GSMA and the IMEI, IETF, 2014-05. https://www.rfc-editor.org/rfc/rfc7254.html
- TS.06 IMEI Allocation and Approval Process v27.0, GSMA, 2025-01-06. https://imeidb.gsma.com/imei/resources/documents/TS.06%20v27.0.pdf
- Stolen Phone Checker FAQs, CTIA, retrieved 2026-12. https://stolenphonechecker.org/spc/faqs.jsp
- GSMA Device Check FAQs, GSMA, retrieved 2026-12. https://devicecheck.gsma.com/rtlapp/faqs/
- Identify your iPhone model, Apple Support, retrieved 2026-12. https://support.apple.com/en-us/108044
- Learn which type SIM your iPhone or iPad uses, Apple Support, retrieved 2026-12-14. https://support.apple.com/en-us/118569
- Use Dual SIM with an eSIM, Apple Support, retrieved 2026-12. https://support.apple.com/en-us/109317
- Activation Lock (Apple Platform Deployment), Apple, retrieved 2026-12. https://support.apple.com/guide/deployment/activation-lock-depf4ab94ef1/web
- AB 1969 text of Cal. Bus. & Prof. Code 21628, California Department of Justice, approved 2020-09-27. https://www.oag.ca.gov/sites/all/files/agweb/pdfs/secondhand/capss/ab-1969.pdf
- Florida Statutes Chapter 538 (2025), The Florida Senate. https://www.flsenate.gov/Laws/Statutes/2025/Chapter538/All
