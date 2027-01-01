On a modern iPhone or Android phone, a factory reset done the right way destroys the encryption keys, so the old data becomes unreadable. That is real erasure. Buyers still want verified erasure and a record because a reset done by the seller leaves no proof, can be done the wrong way and often leaves locks, accounts or memory cards behind.

This guide covers what a reset does on each platform, what NIST says about it and what goes wrong in practice.

## What a factory reset does on an iPhone

Apple builds every iPhone around encryption. Apple's platform security guide says the file system key is wrapped by "an effaceable key stored in Effaceable Storage," and that erasing that key "renders all files cryptographically inaccessible." All wrapped file key handling happens in the Secure Enclave.

When you run Settings > General > Transfer or Reset iPhone > Erase All Content and Settings, Apple says the erase "obliterates all the keys in effaceable storage and renders all user data cryptographically inaccessible." The data bits may still be on the flash chip, but without the keys they are noise.

This is cryptographic erase. NIST SP 800-88 counts cryptographic erase as a Purge technique, which is the stronger of the two logical methods. NIST's 2014 Rev 1 even said that for iPhone and iPad, the full sanitize option in reset settings covers both Clear and Purge.

Apple also says a few things the seller has to do around the erase:

- Sign out of the Apple Account first. Erasing turns off Find My and Activation Lock as part of Apple's process.
- Erase the eSIM when the phone asks.
- Unpair any Apple Watch.
- Know that "your content won't delete from iCloud when you erase your device." The phone is clean, but the cloud copy is not.

## What a factory reset does on Android

Android 7.0 and higher supports file-based encryption (FBE), and Android says all devices launching with Android 10 and higher are required to use it. File contents are encrypted with AES-256 in XTS mode, or Adiantum on lower-end chips without AES acceleration. User data sits in Credential Encrypted storage, which is only available after the user unlocks the phone.

So a current Android phone is encrypted by default, and a reset that removes the keys leaves the data unreadable. How each manufacturer implements the reset is up to them. NIST's Rev 1 said a settings-menu factory reset on Android counts as Clear, while Purge "depends on the manufacturer and service provider."

### Old Android phones were a different story

A University of Cambridge study by Laurent Simon and Ross Anderson looked at Android phones running versions 2.3 to 4.3, collected in 2014. They estimated up to 500 million devices may not have properly sanitized the data partition. They recovered Google tokens on every device with a flawed reset and recovered conversations on all of them. None of the phones properly sanitized the external SD card.

Those versions are old now, but this is where a lot of the "a reset is not enough" advice comes from. Older and cheaper Android stock still turns up in bulk lots, so the study is still relevant if you buy those.

## What NIST SP 800-88 Rev 2 says

NIST published Rev 2 in September 2025. It says a manufacturer reset can count as Clear when "the device interface available to the user does not facilitate retrieval of the original data." It also says that, when possible, Purge should be used instead of Clear, and cryptographic erase is the main logical Purge technique.

Rev 2 also expects assurance after the erase: verification that the tool finished without errors, a validation decision by someone responsible, and a certificate per device. A seller who taps reset at home produces none of that. Our [NIST 800-88 Rev 2 guide](/learn/nist-800-88-rev-2-phones) covers the details.

## Why ITAD buyers still want verified erasure and a record

A lot of you already do the reset yourself before a phone goes back out. The problem is proving it.

**The buyer cannot see what happened.** A phone at the setup screen looks the same whether it was erased properly or reset from a recovery menu with an account still attached.

**Corporate sellers need evidence.** NIST Rev 2 says media given up for warranty or rebates is out of the owner's control. A trade-in is that situation. The seller cannot recheck the phone later, so they want a [certificate of erasure](/learn/certificate-of-erasure) tied to each IMEI.

**Certifications ask for it.** R2v3 requires facilities that do logical sanitization to be certified to Appendix B. SERI also says an R2 "functioning" phone must be logically sanitized per Appendix B and have no lock blocking reuse.

**Records come from software, not memory.** SERI's interpretation says simple spreadsheets a tech fills in do not count as acceptable records. A reset leaves no log at all.

## What can go wrong with a reset

These are the problems that show up at the counter and in bulk lots. The encryption is not the issue in any of them. The trouble is what the reset leaves behind.

### Activation Lock left on

Apple says Activation Lock "turns on automatically when you turn on Find My." It also says the Apple Account password is required before anyone can turn off Find My. If Find My was never turned off, the next person to set up the phone needs the previous owner's password. Apple tells buyers who see "iPhone Locked to Owner" on a phone bought online to return it, and its advice to buyers is blunt: "If the iPhone is Activation Locked, don't buy it."

Apple also says that seeing "Hello" in various languages means the iPhone has been erased. It does not tell you the phone is free of Activation Lock. You only find that out when you go through setup or run a lock check.

### Google accounts not removed (FRP)

Google's Factory Reset Protection works on Android 5.1 and higher. Google says that to factory reset a protected device you need to unlock the screen or enter the Google Account password. After a reset, the phone only accepts a Google Account that was previously synced to it.

Samsung says a reset from the Settings menu does not trigger Device Protection, but a reset from the Recovery menu does. So a seller who resets from Recovery, with their account still on the phone, hands you a phone that will ask for their account. If they change their password to help, Samsung says it can take 24 to 72 hours for the change to sync, and each wrong entry restarts the wait.

### Remote management and work profiles

Company phones may be enrolled in a device management system, and the organization that manages the phone may need to release it before the next owner can use it. Do not assume a reset took care of it. Our guide to [MDM and Remote Management locks](/learn/mdm-remote-management-lock) covers how to detect it.

### SD cards

Android describes a memory card used as traditional (portable) storage as offering "the minimal data protection." A card set up as adoptable storage is encrypted to work with only one phone, but a portable card is not. The Cambridge study found that none of its test phones properly sanitized the external SD card.

Pull every SD card at intake. Erase it separately, return it to the seller or destroy it, and note which on the device record. Do not ship a phone with a card you have not dealt with.

### SIM cards and eSIM profiles

A physical SIM left in the tray goes with the phone. An eSIM profile stays unless it is erased. Apple's checklist tells sellers to erase the eSIM when prompted. Check both at intake.

### Data that lives in the cloud

A reset clears the phone, not the account. Apple says iCloud content is not deleted when you erase the device. For a corporate seller this matters if they think a reset closed out the user's data. It closed out the phone's copy only.

## A simple intake routine

1. Check Activation Lock, FRP and remote management status before you pay. If a phone is locked, stop there.
2. Remove SIM and SD cards and record what you did with them.
3. Run your own erase, even if the seller says they reset it. Use cryptographic erase where the phone supports it.
4. Verify the result and keep a certificate for each IMEI.
5. Note any eSIM or account that remained, so you can spot repeat problems by seller.

For the consumer side of these checks, see [checking a used phone before you buy](/learn/check-used-phone-before-buying).


For lock, IMEI and functional checks, see [inphox Diagnostics](/diagnostics). The Always Free plan includes 25 device checks a month. A credit or debit card is required to open it.

## FAQ

### Is my data recoverable after a factory reset?
On a modern iPhone, Erase All Content and Settings destroys the keys in effaceable storage, so Apple says user data becomes cryptographically inaccessible. Android phones launching with Android 10 and higher must use file-based encryption, so the data is encrypted by default. Old Android versions were different: a Cambridge study of Android 2.3 to 4.3 phones recovered conversations and Google tokens after flawed resets.

### Can data be recovered after a factory reset on a Samsung Galaxy?
Current Galaxy phones use Android's file-based encryption, which Android requires on devices launching with Android 10 and higher. The bigger practical risks are a memory card left in the phone, which is not protected the same way, and a Google account left on the phone, which triggers Factory Reset Protection after a Recovery-menu reset.

### What is the difference between Reset All Settings and Erase All Content and Settings on an iPhone?
Reset All Settings puts the settings back to their defaults; Apple says "No data or media are deleted." Erase All Content and Settings is the factory reset described above: Apple says it renders all user data cryptographically inaccessible. Before a phone changes hands, use the second one.

### Does a factory reset delete everything?
It erases the phone's own storage, but it does not delete cloud data. Apple says iCloud content is not deleted when you erase the device. A portable SD card and a physical SIM card also stay as they are unless you remove or erase them separately.

### Is a factory reset NIST 800-88 compliant?
NIST SP 800-88 Rev 2 says a manufacturer reset can count as Clear when the device interface does not allow retrieval of the original data. An iPhone erase is cryptographic erase, which NIST treats as Purge. NIST also expects verification, a validation decision and a certificate per device, which a reset by itself does not give you.

### Why does a phone still ask for the old account after a reset?
On iPhone, Activation Lock stays on if Find My was not turned off before the erase. On Android, Factory Reset Protection turns on after a reset from the Recovery menu when a Google account is still on the phone, and Samsung says a password change can take 24 to 72 hours to sync.

## Sources
- Data Protection in Apple devices, Apple Platform Security, Apple, accessed December 2026. https://support.apple.com/guide/security/sece8608431d/web
- Erase Apple devices, Apple Platform Deployment, Apple, accessed December 2026. https://support.apple.com/guide/deployment/dep0a819891e/web
- What to do before you sell, give away, or trade in your iPhone or iPad, Apple Support, May 29, 2026. https://support.apple.com/en-us/109511
- Reset iPhone settings to their defaults, iPhone User Guide, Apple Support, accessed December 2026. https://support.apple.com/guide/iphone/return-iphone-settings-to-their-defaults-iphea1c2fe48/ios
- Activation Lock for iPhone and iPad, Apple Support, accessed December 2026. https://support.apple.com/en-us/108794
- If you want to buy a preowned iPhone, Apple Support, March 16, 2026. https://support.apple.com/en-us/104999
- File-based encryption, Android Open Source Project, accessed December 2026. https://source.android.com/docs/security/features/encryption/file-based
- Adoptable storage, Android Open Source Project, accessed December 2026. https://source.android.com/docs/core/storage/adoptable
- Help prevent others from using your device without permission, Google Android Help, accessed December 2026. https://support.google.com/android/answer/9459346?hl=en
- Google Device Protection on your Galaxy phone or tablet, Samsung US Support, accessed December 2026. https://www.samsung.com/us/support/frp
- What is Google FRP?, Samsung New Zealand Support, accessed December 2026. https://www.samsung.com/nz/support/mobile-devices/what-is-google-frp/
- Security Analysis of Android Factory Resets, Laurent Simon and Ross Anderson, University of Cambridge, devices collected 2014. https://www.cl.cam.ac.uk/~rja14/Papers/fr_most15.pdf
- NIST SP 800-88r2 full text (PDF), NIST, September 2025. https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-88r2.pdf
- NIST SP 800-88 Rev. 1 full text (PDF), NIST, December 2014. https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-88r1.pdf
- CTIA Grading Q&A, SERI, accessed December 2026. https://sustainableelectronics.org/knowledge-base/ctia-grading-qa/
- R2v3 Formal Interpretation 1.0: Data Sanitization Software (PDF), SERI, November 29, 2022. https://sustainableelectronics.org/wp-content/uploads/R2v3-Formal-Interpretation-1.0-Data-Sanitization-Software.pdf
