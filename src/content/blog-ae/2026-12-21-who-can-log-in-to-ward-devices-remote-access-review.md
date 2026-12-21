---
title: "Who can still log in to our devices remotely?"
description: "Vendor engineers and ex-staff may still have remote access. See what Abu Dhabi’s device cybersecurity guideline says and run a short access review."
pubDate: 2026-12-21
category: "AI Tools"
draft: false
series: data-devices-incidents
---

Many connected devices and AI tools are supported from outside the hospital. A vendor engineer logs in to fix a fault or install an update. That is useful. But months later, does that account still work? And what about the staff member who moved to another hospital? Abu Dhabi’s Department of Health (DoH) guideline on medical device cybersecurity has a section on exactly this, and it covers software-only devices as well as equipment on the ward.

## What the guideline says about remote access

The guideline (reference DOH/GL/0000002397/24) was published in November 2026 and lists January 2027 as its effective date. It applies to healthcare facilities, IT departments, biomedical engineers, distributors, vendors and manufacturers.

Section 3.2.5 names weak or misconfigured remote access as a threat, because it can let attackers control devices from outside the hospital network. Section 3.4.8 then sets out practices:

- **Secure channels.** Use secure remote access protocols, such as VPNs with strong encryption, and segment medical devices from general IT networks (3.4.8.1).
- **Strong sign-in and roles.** Require multi-factor authentication for remote access, and use role-based access so only authorised people reach a device (3.4.8.2).
- **Regular review.** Review access rights regularly and revoke access straight away for users who no longer need it, including after a role change or termination (3.4.8.2.3).
- **Logs.** Monitor and log access attempts and activity. The guideline notes that live monitoring may not be technically possible for devices that are offline in use, and leaves open whether local logs with periodic review are enough (3.4.8.3).
- **Vendors in the plan.** Work with vendors and third-party specialists during incident handling (3.4.8.6.2).

## A one-hour access review

These steps are our suggestions, not text from the guideline.

1. **Pick one device group**, such as infusion pumps or an AI imaging tool.
2. **Ask IT and biomedical engineering for a list** of every account that can reach it from outside: vendor, service partner and internal.
3. **Mark each account** with its owner, role and the date it was last used.
4. **Check the leavers.** Compare names with HR’s list of staff who left or changed role this year.
5. **Ask the vendor** how their engineers sign in, whether multi-factor authentication is used, and who on their side has access.
6. **Record what you removed** and set the next review date.

Section 3.5 encourages measures such as patch completion rates and training coverage. The number of stale accounts removed can sit on the same report.

## Who does what

The guideline gives IT and clinical engineering the main role for access controls and authentication (section 3.6). Nurse managers can help by telling them which devices are used where. Administration can make the review part of the vendor contract cycle.

## Key takeaways

- Abu Dhabi’s guideline asks for multi-factor authentication and role-based access for remote access to devices.
- Access should be reviewed regularly and removed when people leave or change roles.
- Start with one device group and list every remote account.
- This is general information, not legal advice. Confirm your duties with your compliance lead.

*Source: [DoH guideline DOH/GL/0000002397/24, Medical Device Cybersecurity in healthcare facilities](https://www.doh.gov.ae/-/media/Feature/Resources/Standards/2026/Medical-Device-Cybersecurity-in-healthcare-facilities-Guideline301026.ashx), cover page and sections 3.2.5, 3.4.8, 3.5 and 3.6; read 21 December 2026.*
