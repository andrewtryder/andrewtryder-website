---
title: "Teaching Home Assistant to tell us when the pills are running low"
date: 2026-11-25
topic: Home automation
blurb: "Our pill dispenser tracks what’s left. I wanted our speakers to tell us when it was time to order a refill."
projectId: ha-herohealth
summary: "Why I built a Home Assistant integration and a Python library for the Hero Health pill dispenser, how the low-medication announcements work, and what it took to ship them to HACS and PyPI."
---

Our house has a [Hero Health](https://herohealth.com/) pill dispenser, and it is a really good product. It holds the medications, knows the schedule, and keeps a record of what was taken and when.

What it doesn't do on its own is tell *the rest of the house* anything. And in our house, the thing we most need to know is the boring, practical one: **which pills are running low**, early enough to get a refill without a scramble.

We already use our [Home Assistant](https://www.home-assistant.io/) announcements for the things we want to hear without looking at a screen. So the goal was simple: when a medication is getting low, the house should say so out loud.

This post is how that turned into two open-source projects: a Home Assistant integration and a Python library.

## 1. Starting from a household need

Hero doesn't publish a public API, so getting the dispenser's data into Home Assistant took some digging. I'll leave that part at that, because the more interesting story is what happened once the data was flowing.

My first attempt was a small private dashboard on Cloudflare. It proved the idea, but it sat off to the side of everything else in the house. Home Assistant is where our lights, sensors and announcements already live, so that was the right home. I rebuilt it as a proper integration, and eventually retired the one-off dashboard.

## 2. What the integration does

The integration adds the dispenser to Home Assistant as a device. From its device page you can see whether it's connected, when the next dose is, what has been taken or missed, how well things have gone over the past week, and how each medication slot is doing. It works in dashboards and automations like any other Home Assistant device.

The integration is also careful about privacy. Detailed medication information is kept out of Home Assistant's stored history by default, so it doesn't pile up in backups.

## 3. The announcement that started it all

This is the use case I care about most. Twice a day, morning and evening, Home Assistant checks the dispenser's low-medication sensor. If nothing is low, it says nothing, because a device that talks all day gets muted. If something is low, it reads the medication names aloud: "Attention. One medication is running low," followed by the name.

One small lesson is worth passing along. The sensor's main value is a *count*; the names live alongside it. My first instinct was to speak the count, which would have announced "1" instead of the medicine. The automation uses the names, so what the house hears is actually useful.

The announcement plays over the speakers we already have around the house, so nobody has to open an app to find out it's time to call the pharmacy.

It's a small thing, but it turns a number buried in an app into something the whole household hears at breakfast and dinner.

## 4. Being careful with a machine that holds medication

The integration can also ask the dispenser to dispense a scheduled dose. It's the part I spent the most time on, because it controls a physical machine that holds medication.

The safeguards are deliberately strict. Dispensing only works inside the same window the dispenser itself allows. It's limited to Home Assistant administrators, and it re-checks the dispenser's state right before acting. If the connection drops at a bad moment and the outcome is unknown, it **stops and refuses to try again** until someone has checked the dispenser in person.

If you only want monitoring and announcements, you can ignore that button completely. The README also carries a plain warning: don't treat an automation as a substitute for checking the dispenser.

## 5. How it got built and shipped

I built this with a lot of help from AI coding agents, and I reviewed, tested and shipped the work myself. That combination let me move quickly without lowering the bar.

A few highlights I'm proud of:

- **It was accepted into the default [HACS](https://www.hacs.xyz/) repository list**, so anyone can install it from inside Home Assistant.
- **Safety came first.** Much of the early work was tightening the dispense logic, and the integration's tests run offline, never touching the live service or a real dispenser.
- **Real users and reviewers made it better.** The HACS review caught a small resource leak that I fixed soon after, and a user's careful bug report about a setup failure led to a fix in the next release.
- **The code grew into a Python library.** The part that talks to Hero's cloud became useful on its own, so I published it on PyPI as an unofficial library and command-line tool. Releases go out through automated, trusted publishing rather than a long-lived password.

Both projects are MIT licensed, and both say clearly that they're independent community projects, not affiliated with Hero Health.

## 6. A note for Hero Health

I'll say this plainly: Hero Health makes a genuinely good product, and I'd encourage anyone who needs help managing medications to look at it. It's the reason this project exists.

Which brings me to a friendly request. The thing that would make Hero even more useful is an official, open API. Every household that has one of these dispensers has some small, specific thing it wishes the dispenser could tell it, and the best ones are rarely the ones a product team would think to build. Mine was "announce what's running low." Yours might be something I'd never guess.

And, a little tongue-in-cheek: if anyone at Hero Health is reading this and would like help shaping an official API or integration, I know someone who already has strong opinions, a pile of changelogs, and a suspiciously well-tested dispense button. He'd be happy to chat.

## What I'd do again

- **Start with the real household need.** "Announce what's running low" was specific enough to guide every decision.
- **Be extra conservative when software touches hardware that touches health.** Fail closed, and write the warning in the README.
- **Ship small and often.**

If you have a Hero dispenser and use Home Assistant, you can find the integration on [GitHub](https://github.com/andrewtryder/ha-herohealth) or through HACS, and the library on [PyPI](https://pypi.org/project/herohealth/).
