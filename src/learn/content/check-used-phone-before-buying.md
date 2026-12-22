Before you pay for a used phone, confirm six things: no Activation Lock, no Google FRP, no Samsung account lock, no MDM enrollment, a clean IMEI and a known carrier lock status. If any one of them fails and the seller cannot clear it in front of you, do not pay full price for the phone.

A lot of you already check some of these at the counter, and the trouble usually comes from the order you run them in. If you run the IMEI check last, or reset the phone before you check for Remote Management, you find out about the problem after the money has moved. This guide gives the order we use, what each screen means and what to do when a check fails.

## The six locks at a glance

| Lock | Who controls it | How it shows up | Can the seller clear it on the spot? |
|---|---|---|---|
| Apple Activation Lock | The owner's Apple Account | "iPhone Locked to Owner" at setup | Yes, with their Apple Account password |
| Google FRP (device protection) | The owner's Google Account | Setup asks for a Google Account previously synced to the phone | Yes, by removing the account before a reset |
| Samsung Reactivation Lock | The owner's Samsung account through Find My Mobile | Asks for Samsung account credentials after a reset | Yes, by turning off Find My Mobile and signing out |
| MDM / Remote Management | The organization that owns the device | Enrollment screen during setup, or a management profile | No. Only the organization can release it |
| Blacklist / blocklist | Carriers and other data contributors | IMEI flagged as lost, stolen or otherwise blocked | No. Only the reporting party can clear it |
| Carrier lock | The carrier that sold the phone | Carrier name shown next to Carrier Lock, or SIM rejected | Sometimes, if the account qualifies for an unlock |

The first three are account locks. The seller can remove them in a minute if the phone is really theirs. The last three sit outside the phone so the person in front of you may not be able to fix them at all.

## Step 1: Get the phone powered on and look at the first screen

Apple's own guidance for buying a preowned iPhone starts here. The phone should show one of three screens: the Lock Screen, the Hello screen or the "iPhone Locked to Owner" screen. If it will not turn on, charge it. Apple says that if the battery will not charge, do not buy the iPhone.

What each screen tells you:

- **Hello screen.** The iPhone has been erased. You still need to set it up and activate it before you can test it, and that setup is where Activation Lock and Remote Management appear.
- **Lock Screen.** It has not been erased. Apple suggests asking the seller to erase it while you are with them, so you can test it.
- **iPhone Locked to Owner.** Activation Lock is on. Ask the seller to enter their password to turn it off. If they cannot, Apple's advice is simple: do not buy it. If you bought online and this screen shows up when the phone arrives, Apple says to return it.

On Android, the first screen tells you less. A phone on the welcome screen may still ask for the previous Google Account a few steps later.

## Step 2: Check Activation Lock on iPhone, iPad and Mac

Activation Lock turns on by itself when the owner turns on Find My. After that, the Apple Account password is needed to turn off Find My, erase the device or reactivate it. Apple describes it as a feature that is designed to stop anyone else from using the device if it is lost or stolen.

The clean way to clear it is for the seller to do one of these:

1. On the phone, sign out of their Apple Account, then go to Settings > General > Transfer or Reset iPhone > Erase All Content and Settings. Apple notes that erasing turns off Find My and Activation Lock.
2. If the phone is not with them, sign in at icloud.com/find, select the device and choose Remove This Device.

If the seller cannot do either, the only other route is Apple's Activation Lock support request at al-support.apple.com, which needs proof of purchase. That is a route for an owner, not a counter. For devices owned or managed by an organization, Apple says to contact that organization directly.

Activation Lock also covers Macs with Apple silicon or a T2 chip, plus Apple Watch and Apple Vision Pro. For a Mac, the seller turns it off under System Settings > their name > iCloud > Find My Mac, or removes the Mac at iCloud.com/find.

## Step 3: Check Google FRP on Android

Google calls this "device protection" in its help pages, and the trade calls it FRP. It turns on once a Google Account is added to the phone. Samsung's US support page says Google Device Protection turns on after a Google account and a lock screen are added.

How the phone gets reset decides a lot here. Google says that to factory reset a protected device you need to unlock the screen or enter the Google Account password. Samsung explains that a reset from the Recovery menu triggers protection, while a reset from the Settings menu does not. After a protected reset, setup only accepts a Google Account that was previously synced to the device. Google is blunt about the result: without it, you will not be able to use the device at all.

So for Android, ask the seller to:

1. Go to Settings > Accounts and remove every Google Account.
2. Remove the screen lock.
3. Reset from the Settings menu, not from Recovery.

Then go through setup yourself until you reach the home screen. If setup asks to verify a Google Account that was previously on the phone, stop.

If the seller changed their Google password recently, Samsung says Google may need a 24-hour cool-down before the new password will unlock the device. Samsung New Zealand puts the sync window at 24 to 72 hours, and each wrong entry restarts the wait.

## Step 4: Check Samsung Reactivation Lock and Knox Guard

Galaxy phones can carry a second account lock on top of FRP. Swappa's June 2026 guide describes Reactivation Lock as tying the phone to the previous owner's Samsung account through Find My Mobile, and says it cannot be bypassed without those credentials.

Ask the seller to:

1. Open Settings > Accounts and confirm no Samsung account is signed in.
2. Open Settings > Biometrics and security > Find My Mobile and confirm every toggle is off.

Knox Guard is a different thing. Samsung describes it as a risk-management service against fraud, loss, theft or financial default, and recommends it to carriers, retailers, lenders and companies that resell devices with financing. When a financed device is paid off, the company managing it sets the status to Complete and Samsung says the policies are removed. The seller cannot remove it themselves. If a Galaxy shows a payment or lender lock screen, treat it the same as a blacklisted phone. We go deeper on this in [financed phones and buyback risk](/blog/financed-phones-buyback-risk).

## Step 5: Check for MDM and Remote Management

This is the lock that catches people who skip straight to an erase. Company-owned iPhones, iPads and Macs can be registered in Apple Business Manager and set to enroll in the company's device management service during setup. Apple's deployment guide says organizations can stop the user from removing that enrollment. A factory reset does not change who owns the device in Apple's systems.

On a phone that powers on to the Home Screen, look through Settings for a device management profile or an organization name. On a phone at the Hello screen, go through setup and watch for a Remote Management screen. Community threads on Apple's forums are full of buyers who hit that screen after a reset and found they could not remove it.

Only the organization can fix it, by releasing the device from Apple Business Manager. Apple notes that release cannot be undone and the device then needs to be erased and restored. On Samsung, the matching enrollment tool is Knox Mobile Enrollment. Our [MDM and Remote Management guide](/learn/mdm-remote-management-lock) covers how to spot both.

## Step 6: Run the IMEI against a blacklist database

Get the IMEI by dialing *#06#, from Settings, or from the SIM tray on iPhone 11 through 13 and SE models where Apple etches it. Then check it. Our guide to [the IMEI](/learn/imei-explained) explains the number itself.

The free public option in the US is the CTIA Stolen Phone Checker, powered by GSMA Device Check. CTIA says it exists to limit the resale of lost and stolen devices, and its data comes from more than 170 contributors in more than 45 countries, mainly mobile operators. A red result means "Reported Lost or Stolen" and the device is likely blocked on other networks too. A green result only means it was not on the block list when you checked.

Read the device details the check returns. GSMA says a report that does not match the device in your hand could mean a counterfeit or a tampered identity. That is a reason to walk away even when the status is clean. For more on what clean and bad ESN mean, see [clean vs bad ESN](/learn/blacklisted-phone-clean-vs-bad-esn).

## Step 7: Check carrier lock status

On iPhone, Apple says to go to Settings > General > About. If "No SIM restrictions" appears next to Carrier Lock, the phone is unlocked. If a carrier name appears, it only works with that carrier. AT&T adds that "SIM locked" in the same place means locked.

On Galaxy phones, AT&T's help page gives two paths depending on release date. For Samsung phones released after September 1, 2025, check Settings > Connections > More connection settings > Network lock status. On older ones, look under Settings > About phone > Software information. The surest check on any phone is a SIM from another carrier. A locked phone will reject it.

A locked phone can still be a fine buy. You just price it as locked, and you check whether the account qualifies for an unlock. Each carrier's rules are in [carrier unlock rules](/learn/carrier-unlock-rules).

## Step 8: Ask about payments still owed

None of the checks above tell you whether the phone is still being paid off. Swappa's IMEI check FAQ says the same thing in its own way: if you are unsure about outstanding financial obligations, contact the original carrier. Verizon, AT&T and T-Mobile all keep financed phones carrier-locked until the balance is zero, so a phone that is locked to a major carrier and less than a year or two old deserves the question. Swappa will not list a phone that is still financed or leased.

## The order we recommend at the counter

1. Seller present, phone powered on. Note the first screen.
2. IMEI by *#06#. Run the blacklist check before anything else.
3. iPhone: Carrier Lock line, [Parts and Service History](/learn/iphone-parts-and-service-history), Battery Health. Android: accounts screen, Find My Mobile on Samsung.
4. Seller signs out of every account and resets from Settings.
5. You run setup to the Home Screen. Watch for Activation Lock, FRP and Remote Management.
6. Only then run the [functional test checklist](/learn/used-phone-test-checklist) and grade it.
7. Pay.

If you take phones as a business, your state may also want an ID record and the IMEI on a police report. The [trade-in counter checklist](/learn/trade-in-counter-checklist) covers that part.

## What to do when a check fails

- **Activation Lock, FRP or Samsung lock, seller present.** Ask them to clear it now. Do not take a promise to do it later.
- **Activation Lock, seller gone.** A locked phone cannot be set up without the owner's account. Apple's removal request needs proof of purchase from the original buyer.
- **Remote Management.** Only the organization can release it. Do not buy it as a working phone.
- **Red blacklist result.** Do not buy it. CTIA tells owners of stolen devices to contact their carrier and local police.
- **Carrier locked.** Price it as locked, or confirm the account qualifies for an unlock first.


inphox Diagnostics runs the IMEI, carrier, blacklist, Find My and MDM checks in one pass and keeps them on one record per device. [See inphox Diagnostics](/diagnostics); the Always Free plan includes 25 device checks a month.

## FAQ

### How can I tell if a used iPhone is iCloud locked before I buy it?
Turn it on and go through setup. If it shows "iPhone Locked to Owner", Activation Lock is on and the owner's Apple Account password is needed. Apple's advice is to not buy an Activation Locked iPhone. Ask the seller to sign out and erase it in front of you.

### Can a used iPhone become iCloud locked after I have bought it?
Activation Lock is tied to Find My on an Apple Account. Apple says that if setup asks for the previous owner's Apple Account, the phone is still linked to them. Have the seller sign out or remove it at icloud.com/find, then set it up yourself, and if it never asks for their account during your setup, it is tied to yours.

### How do I check a used Android phone for FRP?
Ask the seller to remove their Google Account and screen lock, then reset from the Settings menu. Run setup yourself. If setup asks you to verify a Google Account that was on the phone before, FRP is still active and you should not buy it.

### How do I check if a phone is blacklisted for free?
Dial *#06# to get the IMEI and enter it in the CTIA Stolen Phone Checker. A red result means it was reported lost or stolen. A green result means it was not on the block list at the time you checked, and it does not tell you if the phone is still being paid off.

### How do I check if an iPhone is carrier locked?
Go to Settings > General > About and look at the Carrier Lock line. "No SIM restrictions" means unlocked. A carrier name means it only works with that carrier.

### What does Remote Management mean on a used iPhone?
It means the device is registered to an organization and set to enroll in its device management service during setup. Only that organization can release it. A factory reset does not remove it.

## Sources
- If you want to buy a preowned iPhone, Apple Support, published 2026-03-16. https://support.apple.com/en-us/104999
- Activation Lock for iPhone and iPad, Apple Support, retrieved 2026-12. https://support.apple.com/en-us/108794
- How to remove Activation Lock, Apple Support, published 2026-12-07. https://support.apple.com/en-us/108934
- Activation Lock for Mac, Apple Support, retrieved 2026-12. https://support.apple.com/en-us/102541
- Activation Lock (Apple Platform Deployment), Apple, retrieved 2026-12. https://support.apple.com/guide/deployment/activation-lock-depf4ab94ef1/web
- What to do before you sell, give away, or trade in your iPhone or iPad, Apple Support, published 2026-05-29. https://support.apple.com/en-us/109511
- Identify your iPhone model, Apple Support, retrieved 2026-12. https://support.apple.com/en-us/108044
- Automated Device Enrollment and device management, Apple Platform Deployment, retrieved 2026-12. https://support.apple.com/guide/deployment/automated-device-enrollment-management-dep73069dd57/web
- Release devices in Apple Business, Apple, published 2026-04-14. https://support.apple.com/guide/business/release-devices-axmec4d28461/web
- Help prevent others from using your device without permission, Google Android Help, retrieved 2026-12. https://support.google.com/android/answer/9459346?hl=en
- Google Device Protection on your Galaxy phone or tablet, Samsung US, retrieved 2026-12. https://www.samsung.com/us/support/frp
- What is Google FRP?, Samsung New Zealand, retrieved 2026-12. https://www.samsung.com/nz/support/mobile-devices/what-is-google-frp/
- Samsung Reactivation Lock and Knox: What Buyers Must Know, Swappa Blog, 2026-06-29. https://swappa.com/blog/samsung-reactivation-lock-knox-used-galaxy
- Knox Guard FAQ, Samsung Knox documentation, retrieved 2026-12. https://docs.samsungknox.com/admin/knox-guard/faq/
- Knox Mobile Enrollment, Samsung Knox documentation, retrieved 2026-12. https://docs.samsungknox.com/admin/knox-mobile-enrollment
- Stolen Phone Checker FAQs, CTIA, retrieved 2026-12. https://stolenphonechecker.org/spc/faqs.jsp
- GSMA Device Check FAQs, GSMA, retrieved 2026-12. https://devicecheck.gsma.com/rtlapp/faqs/
- Learn how to unlock AT&T phones or devices, AT&T, last updated 2026-06-29. https://www.att.com/support/article/wireless/KM1008728/1000/
- ESN check FAQ, Swappa, retrieved 2026-12. https://swappa.com/faq/answer/esn-check
- Listing Conditions, Swappa, retrieved 2026-12. https://swappa.com/en/about/conditions
