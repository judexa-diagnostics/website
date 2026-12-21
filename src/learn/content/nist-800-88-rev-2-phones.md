NIST SP 800-88 Rev 2, published in September 2025, replaces the 2014 Rev 1 and moves the guidance from device-by-device technique tables to a full sanitization program with documented assurance. For a phone shop or refurbisher, this means a factory reset alone is no longer the whole story. You need a written policy, an erase method you can justify (usually cryptographic erase on modern phones), a verification step and a certificate for each device.

Below we go through what changed, what Clear, Purge and Destroy mean for phones, the rules for cryptographic erase and a short plan you can put in place this month.

## What NIST SP 800-88 is

SP 800-88 is the National Institute of Standards and Technology's guide to media sanitization. NIST says Rev 2 "will assist organizations and system owners in setting up a media sanitization program." It is written for federal agencies, but a lot of private buyers, ITAD contracts and certifications point to it. R2v3, for example, ties its physical sanitization rules to NIST 800-88.

The final Rev 2 is dated September 26, 2025. It supersedes Rev 1 from December 17, 2014. The authors are R. Chandramouli of NIST and E. Hibbard of Samsung Semiconductor. NIST released a public draft in July 2025 and took comments through August 29, 2025 before the final version.

## What changed from Rev 1 to Rev 2

NIST published an FAQ that sums up the shift. Rev 1 focused on hands-on techniques for each media type and put them in tables. Rev 2 takes a program-level approach. The table shows the changes that matter for phones.

| Topic | Rev 1 (2014) | Rev 2 (2025) |
|---|---|---|
| Main focus | Techniques per media type, in tables | Building a sanitization program for the whole organization |
| Device instructions | Specific steps for devices such as iPhone and Android phones | No per-media technique tables. Points to evolving standards such as IEEE 2883 |
| Term for storage | Electronic (soft copy) media | Information storage media (ISM), which also covers cloud and other logical storage |
| Proof | Certificate of sanitization recommended | Sanitization assurance in two phases, verification then validation, plus a certificate per ISM |
| Overwriting | Overwrite guidance per media | Says multi-pass overwriting is unnecessary for Clear |
| Degaussing | Covered in the media tables | Treated as a Purge technique, not Destroy |

### Rev 1 had phone steps and Rev 2 does not

This is the change phone people notice first. Rev 1 had an appendix with minimum steps per device. For iPhone and iPad it said to select the full sanitize option in the reset settings for both Clear and Purge, and it noted that cryptographic erase makes this fast. For Android it said a factory reset through the settings menu counts as Clear, while Purge depends on the manufacturer and service provider.

Rev 2 drops those tables. The NIST FAQ says Rev 2 no longer recommends specific techniques per media type and instead refers to industry standards such as IEEE 2883, the IEEE Standard for Sanitizing Storage, published in August 2022. NIST also says it refrains from endorsing product-specific measures. The one technique it does give guidance on is cryptographic erase, which has its own prerequisites.

This means you cannot point to a Rev 2 table that says "iPhone reset equals Purge." You have to show why your method meets the outcome Rev 2 describes, and keep records that prove it ran.

### The decision is about the data, not the device

Rev 2 says the sanitization decision "is based on the confidentiality of the information rather than the type of media." Media should be assumed to hold data at the low, moderate or high confidentiality level of the system it came from. A phone from a hospital fleet and a phone from a teenager might be the same model, but the policy can treat them differently.

Rev 2 also says media exchanged for warranty or rebates and not returned is out of the organization's control. A trade-in is that situation from the customer's side. Once the phone leaves them, they cannot sanitize it again, which is why business customers ask the buyer for proof.

## Clear, Purge and Destroy for phones

Rev 2 keeps the three methods. This is what each one means for a phone.

### Clear

Rev 2 defines Clear as "a method of sanitization that applies logical techniques to sanitize data in all user-addressable storage locations." The FAQ says this is typically done in a single pass with standard read and write commands, and that multi-pass patterns such as the old seven-pass approach add little protection and can shorten the life of flash media.

Where a device cannot be rewritten, a manufacturer factory reset can serve as Clear. Rev 2 gives a basic cell phone as the example. A reset counts as Clear if "the device interface available to the user does not facilitate retrieval of the original data." Rev 2 also warns that "a frequent misconception is that a sanitized ISM will resemble a factory-fresh drive."

### Purge

Purge techniques "apply physical or logical techniques that make the recovery of target data infeasible." Cryptographic erase is a logical Purge technique, and degaussing is a physical one for older magnetic media. Rev 2 says that "when possible, the purge sanitization method should be used instead of the clear sanitization method."

For phones, Purge is usually where you want to be and cryptographic erase is how modern phones get there.

### Destroy

Destroy techniques "render target data recovery infeasible using state-of-the-art laboratory techniques." The FAQ says pulverizing and shredding should be avoided for anything but the lowest security categories, because modern media packs a lot of data into small chips. It points to incineration, such as melting, for media like SSDs. IEEE 2883 lists melt as a destruct method and, per the NIST FAQ, deprecates shredding and pulverizing for modern drives.

For a refurbisher, Destroy is for phones that will not boot, will not connect to an erase tool or cannot be verified. It also ends the phone's resale value so it should be the exception.

## How cryptographic erase works on phones

Cryptographic erase (CE) is "based on the sanitization of keys used to encrypt data," in Rev 2's words. If every byte of user data is encrypted and you destroy the keys, the data that remains is unreadable.

Modern phones are built for this.

- **iPhone and iPad.** Apple's platform security guide says the file system key is wrapped by "an effaceable key stored in Effaceable Storage" and that erasing that key "renders all files cryptographically inaccessible." Apple's deployment guide says Erase All Content and Settings "obliterates all the keys in effaceable storage." Key handling happens in the Secure Enclave.
- **Android.** Android 7.0 and higher supports file-based encryption (FBE), and all devices launching with Android 10 and higher must use it. File contents use AES-256 in XTS mode, or Adiantum on devices without AES acceleration. Credential Encrypted storage is only available after the user unlocks the phone.

### The CE prerequisites in Rev 2

The NIST FAQ lists what has to be true for CE to count.

1. Federal agencies must use cryptographic modules validated to the current FIPS 140 standard.
2. No sensitive data was stored in plaintext before the encryption keys were set up.
3. The algorithm has at least 128-bit security strength, such as AES.
4. The random number generator's entropy meets or exceeds the key length.
5. The target keys are permanently sanitized through zeroization.

Rev 2 also suggests that organizations using CE seek independent validation of these points, or ask the vendor how its product addresses them. The FIPS rule is written for federal agencies. If a private client writes it into a contract, ask them what evidence they want and check it for each device family before you promise it.

Rev 2 says CE's effectiveness "does not depend on documentation," but documentation affects whether an organization accepts it. Write down how your tool handles errors and whether any keys are escrowed.

## Sanitization assurance: verification then validation

This is the biggest practical change for shops. Rev 2 splits assurance into two steps.

**Verification** is the operational check right after the erase. For logical Clear and Purge, Rev 2 says it means "checking the completion status of the tools and identifying errors, anomalies, and the health of the ISM." For destruction, it means inspecting what is left and recording the equipment used. Rev 2 says elaborate sampling of a device's contents "is not necessary" unless your own policy requires it.

**Validation** is the decision. Someone reviews the verification data against how sensitive the data was and either approves the sanitization as effective or rejects it. Rev 2 does not say who must do it. In a small shop, that is usually the owner or a lead who signs off on a batch.

On a phone, verification in practice looks like this: the erase command returned success, the phone booted to the setup screen, no user accounts remain, and the tool logged no errors. Apple's own buyer guidance says that if you see "Hello" in various languages, the iPhone has been erased. That is a useful visual check, but it is not a record by itself.

## The program elements Rev 2 expects

The NIST FAQ lists what a sanitization policy should cover. Section 4.1 of Rev 2 says the same things in more detail.

- Alignment of your low, moderate and high data categories with Clear, Purge and Destroy.
- Documentation and evidence requirements, such as a certificate of sanitization for each device.
- Roles, responsibilities and mandatory training.
- Tool configuration, including calibration, testing and maintenance.
- Verification and validation steps.
- Requirements for disposal or reuse, and assurances from vendors.

Rev 2 says "a certificate of sanitization should be completed for each ISM that has been sanitized." It lists the fields in section 4.6, and we cover each field with a sample in our [certificate of erasure guide](/learn/certificate-of-erasure).

## What a phone shop or refurbisher should do now

You do not need a compliance team to line up with Rev 2. A lot of shops already wipe every phone. The work is in writing it down and keeping the proof.

1. **Write a one-page sanitization policy.** Say which method you use for each kind of device, which data level you assume (most shops assume the customer's data is sensitive), who verifies and who validates.
2. **Use cryptographic erase on phones that support it.** On iPhone that is Erase All Content and Settings. On Android, use a method that removes the encryption keys on devices with FBE, and keep a note of how your tool does it per brand.
3. **Clear locks before the erase.** Activation Lock, Google Factory Reset Protection and remote management can block the erase or leave the phone unusable for the next owner. See our guide to [MDM and Remote Management locks](/learn/mdm-remote-management-lock).
4. **Verify every device and log the result.** Record tool success or failure, any errors and the post-erase state. Do not batch-mark a whole tray as passed.
5. **Validate in batches.** Have a named person review failures and sign off. Rejected devices get a second erase or go to destruction.
6. **Issue a certificate per device.** Tie it to the IMEI and serial number, and store it with the device record.
7. **Keep your tool and its version on record.** Rev 2 asks for tool calibration and maintenance, and R2v3 asks that erase software be kept patched.
8. **Train staff and keep the training record.** Rev 2 lists mandatory training as part of the program.
9. **Decide what goes to Destroy.** Phones that fail to boot, fail verification twice or cannot connect go to a destruction vendor that can document the method.

If you hold R2v3, your Data Sanitization Plan already covers a lot of this. Check that it references Rev 2 language where your clients expect it. Our [R2v3, e-Stewards, NAID AAA and ADISA guide](/learn/r2-e-stewards-naid-adisa) explains which certification needs what.


## How inphox handles this

inphox Diagnostics erases phones to NIST SP 800-88 Rev 2 using cryptographic erase and produces a PDF certificate for each IMEI. The lock checks for iCloud Activation Lock and FRP run in the same pass as the test, so a locked phone is flagged before you try to erase it.


inphox Diagnostics runs the IMEI, carrier, blacklist, Find My and MDM checks in one pass and keeps them on one record per device. [See inphox Diagnostics](/diagnostics); the Always Free plan includes 25 device checks a month.

## FAQ

### What do NIST 800-88 Rev 2 Clear, Purge and Destroy mean for phones?
Clear uses logical techniques to sanitize all user-addressable storage, and a manufacturer reset can count as Clear when the phone's interface does not let anyone retrieve the old data. Purge makes recovery infeasible, and cryptographic erase is the main way modern phones reach it. Destroy makes recovery infeasible even with lab techniques, and NIST says shredding should be avoided for anything but low-sensitivity data. Most refurbishers aim for Purge through cryptographic erase.

### Is a factory reset NIST 800-88 compliant?
It can count as Clear under Rev 2 if the device interface does not allow retrieval of the original data. On iPhone, Erase All Content and Settings destroys the keys in effaceable storage, which is cryptographic erase and a Purge technique. Rev 2 still expects verification, a validation decision and a certificate per device, so the reset alone does not cover everything the guideline asks for.

### What changed between NIST 800-88 Rev 1 and Rev 2?
Rev 1 (2014) gave media-specific technique tables, including steps for iPhone and Android. Rev 2 (September 2025) removes those tables, points to standards such as IEEE 2883, and asks organizations to run a sanitization program with policy, training, tool maintenance, verification, validation and certificates. It also says multi-pass overwriting is unnecessary for Clear and treats degaussing as Purge.

### Is shredding phones safer than wiping them?
Not by default. The NIST FAQ says pulverizing and shredding should be avoided for anything but the lowest security categories, because modern chips store a lot of data in a small area. It points to incineration, such as melting, when destruction is needed. A verified cryptographic erase keeps the phone usable for resale.

### Is an MDM wipe enough for compliance?
An MDM wipe triggers the device's own erase, but it usually gives you no per-device verification record. Rev 1 noted that remote wipes count as Clear and cannot be verified. If you need to show compliance in an audit, run an erase you can verify and keep a certificate for each phone.

### Who has to follow NIST 800-88?
NIST writes it for federal agencies, which must use FIPS 140 validated modules for cryptographic erase. Private companies follow it because contracts, auditors and certifications such as R2v3 reference it. A phone shop is not bound by it in general, but business sellers often ask for erasure to NIST 800-88 in writing.

## Sources
- SP 800-88 Rev. 2, Guidelines for Media Sanitization (publication page), NIST CSRC, September 26, 2025. https://csrc.nist.gov/pubs/sp/800/88/r2/final
- NIST SP 800-88r2 full text (PDF), NIST, September 2025. https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-88r2.pdf
- SP 800-88r2 FAQ (PDF), NIST, accessed December 2026. https://csrc.nist.gov/files/pubs/sp/800/88/r2/final/docs/sp800-88r2-faq.pdf
- Guidelines for Media Sanitization: Draft SP 800-88r2, NIST CSRC, July 21, 2025. https://csrc.nist.gov/news/2025/guidelines-for-media-sanitization-draft-sp-800-88r
- SP 800-88 Rev. 1 (publication page), NIST CSRC, December 17, 2014. https://csrc.nist.gov/pubs/sp/800/88/r1/final
- NIST SP 800-88 Rev. 1 full text (PDF), NIST, December 2014. https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-88r1.pdf
- IEEE 2883-2022, IEEE Standard for Sanitizing Storage, IEEE Standards Association, August 17, 2022. https://standards.ieee.org/ieee/2883/10277/
- Data Protection in Apple devices, Apple Platform Security, Apple, accessed December 2026. https://support.apple.com/guide/security/sece8608431d/web
- Erase Apple devices, Apple Platform Deployment, Apple, accessed December 2026. https://support.apple.com/guide/deployment/dep0a819891e/web
- If you want to buy a preowned iPhone, Apple Support, March 16, 2026. https://support.apple.com/en-us/104999
- File-based encryption, Android Open Source Project, accessed December 2026. https://source.android.com/docs/security/features/encryption/file-based
- Difference between Data Security vs Data Sanitization Requirements, SERI, October 28, 2021. https://sustainableelectronics.org/knowledge-base/difference-between-data-security-vs-data-sanitization-requirements/
- R2v3 Formal Interpretation 1.0: Data Sanitization Software (PDF), SERI, November 29, 2022. https://sustainableelectronics.org/wp-content/uploads/R2v3-Formal-Interpretation-1.0-Data-Sanitization-Software.pdf
