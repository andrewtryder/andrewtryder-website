---
title: "Teaching Home Assistant to tell us when the pills are running low"
date: 2026-12-01
summary: "Why I built a Home Assistant integration and a Python library for the Hero Health pill dispenser, how the low-medication announcements work, and what I learned shipping it to HACS and PyPI."
draft: true
---

Our house has a Hero Health pill dispenser, and it is a really good product. [Add one line on why it's in your house, in whatever level of detail you're comfortable sharing.] It holds the medications, knows the schedule, and keeps a record of what was taken and when.

What it doesn't do on its own is tell *the rest of the house* anything. And in our house, the thing we most need to know is the boring, practical one: **which pills are running low**, early enough to get a refill without a scramble.

We already use our Home Assistant announcements for the things we want to hear without looking at a screen. So the goal was simple: when a medication is getting low, the house should say so out loud.

This post is how that turned into two open-source projects: a Home Assistant integration and a Python library.

## 1. What I wanted

I started with a short wish list:

- A spoken announcement, twice a day, naming any medication that's running low.
- A dashboard that shows the dispenser's status at a glance: whether it's connected, when the next dose is, what's been taken, and how full each slot is.
- Nothing that quietly records private health information somewhere I didn't intend.

Hero doesn't publish a public API, so getting the data out took some digging. I'll leave it at that, because the more interesting part is what happened once the data was flowing.

## 2. The first version was a one-off

My first attempt was a small private dashboard running as a Cloudflare Worker. It proved the idea, but it lived off to the side of everything else in the house. Home Assistant is where our lights, sensors and announcements already live, so the right home for this was an integration, not another website to check.

In September 2026 I started the Home Assistant version in a fresh repository. The Worker was only ever a behavioral reference for it, and after the integration took over I deleted the Worker and its repository entirely, at the end of October.

## 3. What the integration does

The integration, **Hero Health for Home Assistant**, adds your dispenser as a device with a set of entities:

- **Dispenser connectivity**, so you can tell when it has dropped offline.
- **Next scheduled dose** and **last dose taken**.
- **Doses taken**, **doses missed** and **seven-day adherence**.
- **Low medications**, a sensor whose state is the number of medications currently running low, with the medication names and slot numbers available as attributes.
- **One sensor per medication slot**, plus a "low" flag for each slot.

All of it shows up in Home Assistant's normal device page, so it works in dashboards, history, and automations without any special tricks.

### The announcement that started it all

This is the use case I care about most. The automation is called "Medication Level Check and Announcement," and the example I published in the repository follows a simple pattern:

1. At 7:15 AM and 6:15 PM, ask the integration to refresh, so the numbers are current.
2. At 7:30 AM and 6:30 PM, refresh once more and look at the low-medications sensor.
3. If nothing is low, say nothing. A device that talks all day gets muted.
4. If something is low, read the medication names aloud: "Attention. One medication is running low," followed by the name or names.

One detail is worth passing along. The sensor's *state* is a count, and the names live in an attribute. My first instinct was to speak the state directly, which would have announced "1" instead of the medicine. The example in the repository reads the names from the attribute instead, and it only speaks when the count is above zero.

The example in the documentation sends the message through Home Assistant's Google Assistant SDK notification service. [Describe your actual setup: which speakers or displays the announcement plays on, and whether it uses that service or something else.]

It's a small thing, but it turns a number buried in an app into something the whole household hears at breakfast and dinner.

## 4. A feature I was careful with

The integration can also ask the dispenser to dispense a scheduled dose, through a button and an administrator-only action. It's the part I spent the most time on, because it controls a physical machine that holds medication.

The safeguards are deliberately strict:

- It only works inside the same window the physical dispenser allows: from 30 minutes before a scheduled dose until 6 hours after.
- It's limited to Home Assistant administrators, and it re-checks the dispenser's state right before acting.
- Every attempt is written to a durable journal, so a restart can't cause a duplicate dispense.
- If the connection drops at a bad moment and the outcome is unknown, it **stops and refuses to try again** until someone has checked the dispenser in person.

If you only want monitoring and announcements, you can ignore the button completely. The README also carries a plain warning: don't treat an automation as a substitute for checking the dispenser.

## 5. Privacy defaults

Home Assistant records entity history in a database that ends up in backups. I didn't want medication details quietly piling up there, so detailed attributes (pill types, exact counts, schedule specifics) are excluded from history. The documentation explains how to keep the medication names on the slot sensors out of history too, and diagnostics downloads leave out credentials, account details and health data.

## 6. How the project got built

I built this with a lot of help from AI coding agents. The early commits in the repository were authored by an AI coding agent, and I merged and shipped that work, then kept iterating through pull requests. [Add anything about your own workflow here: which tools you used, how you review and test on the real dispenser, and how much of the later pull requests were AI-assisted.]

The repository grew quickly. The first commit was on September 3, and by the end of that day it had already shipped three tagged releases. By November 9 it was at version 0.6.5, with 18 releases in all. A few habits made that pace manageable:

- **Automated releases.** Every change uses a conventional commit message, and a bot (release-please) assembles the changelog and version bump into a pull request. I merge it when I'm ready to ship.
- **Strict checks on every pull request.** Linting, an offline test suite that must not touch the network, Home Assistant's own validation (hassfest), and the HACS validation action.
- **Dependabot** to keep tooling and workflow dependencies current.
- **An offline test suite.** The tests never touch the live service or a real dispenser, and the project's contributor guidance asks for a regression test with each protocol fix.

Most of the September releases were that kind of tightening. Examples include making sure a dose's eligibility is rechecked at dose time, closing timezone gaps, keeping timers on Home Assistant's event loop, and avoiding false "low" alerts when a count wasn't known.

## 7. Getting into HACS

On September 22 I submitted the integration to the default HACS repository list, which lets people install it from inside Home Assistant without adding a custom repository. It was approved and merged on October 19.

The reviewer approved it and left one small note for a future release: the integration wasn't closing its HTTP session when a configuration entry reloaded. I fixed it and shipped it as 0.6.3 three days after the approval, and I liked that the review caught something real.

Real users have found things too. In late October someone reported that setup failed for their account, and they'd already narrowed it down: the list of linked accounts came back empty. Their detailed report made the fix straightforward, and it shipped in 0.6.5 on November 9. That's what open source is supposed to feel like.

## 8. The Python library

Along the way, the code that talks to Hero's cloud grew up enough to be useful on its own. On November 30 I published it as **herohealth** on PyPI, an unofficial Python library and command-line tool for reading your dispenser's data, with a README aimed at people who just want to use it.

Publishing took one very busy day: six releases, from 0.1.0 to 0.2.1. That day was mostly about making the release process trustworthy. Publishing now goes through GitHub Actions using PyPI's trusted publishing instead of a long-lived password, and the changes are gated behind the same kind of release-please pull requests as the integration. The library is deliberately cautious: it never retries a medication operation when the outcome is unknown, and its documentation tells you not to publish its output, since it can contain personal health information.

Both projects are MIT licensed, and both say clearly that they're independent community projects, not affiliated with Hero Health.

## 9. A note for Hero Health

I'll say this plainly: Hero Health makes a genuinely good product, and I'd encourage anyone who needs help managing medications to look at it. It's the reason this project exists.

Which brings me to a friendly request. The thing that would make Hero even more useful is an official, open API. Every household that has one of these dispensers has some small, specific thing it wishes the dispenser could tell it, and the best ones are rarely the ones a product team would think to build. Mine was "announce what's running low." Yours might be something I'd never guess.

And, a little tongue-in-cheek: if anyone at Hero Health is reading this and would like help shaping an official API or integration, I know someone who already has strong opinions, a pile of changelogs, and a suspiciously well-tested dispense button. He'd be happy to chat.

## What I'd do again

- **Start with the real household need.** "Announce what's running low" was specific enough to guide every decision.
- **Be extra conservative when software touches hardware that touches health.** Fail closed, journal everything, and write the warning in the README.
- **Ship small and often.** Eighteen small releases were easier to trust than one big one.

If you have a Hero dispenser and use Home Assistant, you can find the integration on [GitHub](https://github.com/andrewtryder/ha-herohealth) or through HACS, and the library on [PyPI](https://pypi.org/project/herohealth/).
