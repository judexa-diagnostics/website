A Remote Management or MDM lock means the device is registered to an organization and is set to enroll in that organization's device management service during setup, even after a factory reset. Only the organization can remove it, by releasing the device from Apple Business Manager or deleting it from its Android enrollment service.

The trade calls this an MDM lock, a DEP lock or an ABM lock. It is different from Activation Lock, and a lot of buyers find out about it the hard way. Apple's community forums have posts asking how to remove Remote Management after a reset. This guide explains how the lock works, why corporate devices land in lots still enrolled and how to catch it before you pay.

## How a company device gets locked to the company

### Apple devices

Apple's system for company-owned devices is Apple Business Manager. Apple's current documentation calls it Apple Business, and Apple School Manager is the education version. Devices get into it in two ways, according to Apple's deployment guide:

1. **Bought from Apple, an Apple Authorized Reseller or a carrier.** These can be added to the organization's account directly.
2. **Added with Apple Configurator.** Apple says this works even for devices not purchased directly from Apple, an authorized reseller or an authorized carrier.

Once a device is in the account, it can be assigned to the organization's device management service through Automated Device Enrollment. Apple says Automated Device Enrollment is designed for all Apple devices an organization owns, and that the organization can stop the user from removing the enrollment profile. A supervised device cannot be unenrolled by the user.

Two Apple features show why a reset does not help:

- **Return to Service.** Apple describes this as preparing an iPhone or iPad for the next user. The management service sends an erase command, and after securely erasing user data, the device automatically enrolls in a device management service again.
- **Enforced enrollment on Mac.** On macOS 14 or later, a Mac registered to Apple School Manager or Apple Business that does not enroll during first setup gets a full-screen enrollment experience. After an eight-hour grace period, a user with the right permissions has to enroll it.

This means erasing is part of the management workflow, and since ownership is recorded on Apple's side, an erase does not change it.

### Samsung and Android devices

Samsung's version is Knox Mobile Enrollment. Samsung describes it as a tool to bulk-enroll corporate devices right out of the box, as soon as they boot. The workflow Samsung documents:

1. The company and a Samsung-approved reseller exchange customer and reseller IDs.
2. The company buys devices from that reseller.
3. The reseller uploads the device IDs to the Knox Reseller Portal.
4. The company approves them and assigns an enrollment profile.

Samsung also says that devices that are not enrolled in an EMM can be locked after a configurable period, a feature on its Knox Suite Enterprise Plan.

Do not confuse this with Knox Guard, which is Samsung's service for carriers and lenders to protect financed devices. We cover that one in [financed phones and buyback risk](/blog/financed-phones-buyback-risk).

## Why corporate devices arrive in lots still enrolled

The fix is on the organization's side, and it often does not happen. To clear an Apple device properly, the organization has to release it from Apple Business Manager. To clear a Samsung device, it has to delete it from the Knox console.

Apple describes release like this: you remove a device from the program if it has been sold, lost or cannot be repaired. It cannot be undone, and after release the device needs to be erased and restored. Apple's terms also say organizations need to release any devices they do not own or control.

What goes wrong in practice:

- **The device is erased but never released.** The IT team wipes it and hands it to a recycler. At the next setup it finds its way back to the company's management.
- **The device moves through several hands.** A disposal vendor sells to a wholesaler, who sells to you. Nobody in that chain can release it, only the original organization.
- **Retirement steps skip the enrollment service.** On the Android Enterprise community forum, a member described their organization's offboarding routine in November 2024: remove devices from automated enrollment, check for SIM and memory cards, then factory reset before shipping. If the first step is skipped, the reset does not help.

## Activation Lock on company devices: the order matters

Company devices can also be Activation Locked, and Apple's deployment guide describes two kinds:

- **Organization-linked**, managed by the device management service through Apple Business Manager or Apple School Manager.
- **User-linked**, tied to an employee's personal Apple Account with Find My on, which a supervised device only allows if the management service permits it.

Apple's guide says a user with the right privileges can turn off both kinds for devices the organization owns, in Apple Business Manager, under Devices. This only works if the device is in Apple Business Manager and has not been released. Apple's release page says it directly: managing Activation Lock using Apple Business is not possible after a device is released.

So the order for the organization is:

1. Turn off Activation Lock in Apple Business Manager.
2. Release the device.
3. Erase and restore it.

If a supplier releases first and the phone turns out to be Activation Locked, the easy fix is gone. For dual-SIM devices, Apple tells organizations to include both IMEI values when they ask to clear Activation Lock. For devices that an organization owns or manages, Apple's consumer support page simply says to contact that organization directly.

## How to spot an MDM or Remote Management lock

### On an iPhone or iPad that is already set up

Look through Settings for a device management profile or the name of an organization. Either one means the device is still managed.

### On an iPhone or iPad at the Hello screen

Start setup and connect to Wi-Fi. Community reports describe a Remote Management screen appearing during setup on devices still assigned to an organization. If you see it, stop. Do not finish setup on the company's terms and do not buy the device as working stock.

### On a Mac

Run setup with an internet connection. A Mac still registered to an organization may push into enrollment, or show the full-screen enrollment Apple describes for macOS 14 and later. Activation Lock also applies to Macs with Apple silicon or a T2 chip.

### On a Samsung or other Android phone

Run setup with a connection. A device registered for automatic enrollment will try to enroll in the company's management during setup, which tells you it is still registered.

### For a whole lot

You cannot boot every phone before you pay, so test a sample. Ask the supplier for:

- The IMEI or serial list.
- Written confirmation that devices were released from Apple Business Manager or deleted from the enrollment service, and that Activation Lock was turned off first.
- Return terms that cover any unit that enrolls at setup.

Run setup on a sample from every source and every model in the lot, along with the other checks in [how to check a used phone before buying](/learn/check-used-phone-before-buying). Our guide to [buying wholesale phone lots](/learn/buy-wholesale-phone-lots) covers supplier vetting.

## What to do if you already have one

1. **Do not keep resetting it.** The device will keep trying to enroll.
2. **Go back to the supplier.** Give them the serials or IMEIs and ask them to get the original organization to release the devices.
3. **Do not pay for bypass tools or services.** The only clean fix is a release by the organization, so anything else leaves the device registered to them.
4. **If you cannot get it released,** sell it only as a locked or parts device, with that disclosed, or return it.

## If you are the IT team retiring devices

A short version of what Apple's and Samsung's documentation implies:

1. Turn off Activation Lock in Apple Business Manager while the device is still in your account.
2. Release Apple devices from Apple Business Manager. Delete Samsung devices from Knox Mobile Enrollment. Samsung notes that deleting a device from the common device list removes it from all Knox cloud services except Knox Manage and Knox Guard.
3. Erase the device. Apple says a released device needs to be erased and restored.
4. Keep a record per device. A factory reset alone gives you no proof, which is why a lot of IT teams want a [certificate of erasure](/learn/certificate-of-erasure). Our article on [factory reset vs data erasure](/blog/factory-reset-vs-data-erasure) explains the difference.

If you take in corporate lots, [see how inphox Diagnostics runs iCloud and FRP checks, erases to NIST SP 800-88 Rev 2 with cryptographic erase, and issues a PDF certificate per IMEI](/diagnostics).

inphox Diagnostics runs the IMEI, carrier, blacklist, Find My and MDM checks in one pass and keeps them on one record per device. [See inphox Diagnostics](/diagnostics); the Always Free plan includes 25 device checks a month.

## FAQ

### What does Remote Management mean on a used iPhone?
It means the iPhone is assigned to an organization through Apple Business Manager or Apple School Manager and will enroll in its device management service during setup. A factory reset does not remove it. Only the organization can release the device.

### Can MDM be removed from a used corporate iPhone?
Yes, but only by the organization that owns it. It has to release the device from Apple Business Manager, after which Apple says the device needs to be erased and restored. A seller or buyer cannot do this on their own.

### Does a factory reset remove an MDM lock?
No. The device is registered to the organization in Apple's or Samsung's systems, so it tries to enroll again during setup. Apple's Return to Service feature even erases devices and re-enrolls them automatically on purpose.

### What is the difference between Activation Lock and MDM?
Activation Lock ties a device to an Apple Account through Find My. MDM enrollment ties a device to an organization's management service. A company device can have both, and Apple says the organization should turn off Activation Lock before releasing the device, because it cannot manage the lock afterward.

### How do I check a wholesale lot for MDM locks?
Ask the supplier for a device list and written confirmation that every unit was released from Apple Business Manager or deleted from its enrollment service. Then run setup on a sample from each source and model with Wi-Fi on. Any device that shows a Remote Management or enrollment screen should go back.

## Sources
- Activation Lock (Apple Platform Deployment), Apple, retrieved 2026-12. https://support.apple.com/guide/deployment/activation-lock-depf4ab94ef1/web
- Automated Device Enrollment and device management, Apple Platform Deployment, retrieved 2026-12. https://support.apple.com/guide/deployment/automated-device-enrollment-management-dep73069dd57/web
- Add Apple devices to Apple School Manager or Apple Business, Apple Platform Deployment, retrieved 2026-12. https://support.apple.com/guide/deployment/add-apple-devices-school-manager-business-depb5ae24c4a/web
- Use Return to Service for Apple devices, Apple Platform Deployment, retrieved 2026-12. https://support.apple.com/guide/deployment/use-return-to-service-for-apple-devices-dep17cb455a0/web
- Release devices in Apple Business, Apple Business User Guide, published 2026-04-14. https://support.apple.com/guide/business/release-devices-axmec4d28461/web
- Turn off Activation Lock, Apple Business User Guide, retrieved 2026-12. https://support.apple.com/guide/business/turn-off-activation-lock-axm812df1dd8/web
- How to remove Activation Lock, Apple Support, published 2026-12-07. https://support.apple.com/en-us/108934
- Activation Lock for Mac, Apple Support, retrieved 2026-12. https://support.apple.com/en-us/102541
- Knox Mobile Enrollment, Samsung Knox documentation, retrieved 2026-12. https://docs.samsungknox.com/admin/knox-mobile-enrollment
- View and manage devices (Knox Mobile Enrollment), Samsung Knox documentation, retrieved 2026-12. https://docs.samsungknox.com/admin/knox-mobile-enrollment/how-to-guides/manage-devices/view-and-manage-devices/
- Knox Guard FAQ, Samsung Knox documentation, retrieved 2026-12. https://docs.samsungknox.com/admin/knox-guard/faq/
- Community tips: how do you manage the removal of devices at the end of life, Android Enterprise Community, 2024-11-04. https://www.androidenterprise.community/android-enterprise-general-discussions-3/community-tips-how-do-you-manage-the-removal-of-devices-at-the-end-of-their-life-at-your-company-688?postid=1831
- How do I remove Remote Management from an iPhone after a reset (community thread), Apple Support Communities, retrieved 2026-12. https://discussions.apple.com/thread/256055225
