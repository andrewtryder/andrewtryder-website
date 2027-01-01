---
title: "Playing my Plex music library on Google Home speakers without Home Assistant"
date: 2026-12-18
topic: Home automation
blurb: "I wanted anyone in the house to be able to pick an album and a speaker without having to cast from a phone."
projectId: plex-cast-bridge
summary: "Why I built Plex Cast Bridge, a self-hosted Docker web app that streams a Plex music library to Google Home, Nest, and Chromecast speakers on the local network, with optional Gemini radio mixes and Google Home voice controls."
project:
  name: "Plex Cast Bridge"
  url: "https://github.com/andrewtryder/plex-cast-bridge"
---

If you keep your own music library in [Plex](https://www.plex.tv/) and have Google Home or Nest speakers around the house, getting the two to talk to each other is still more awkward than it ought to be.

You can cast from a phone, or you can wire everything through [Home Assistant](https://www.home-assistant.io/) and build dashboards and automations around it. I use Home Assistant for plenty of things in our house, and I like it, but I didn't want everyday music playback tied to my home automation server. What I wanted was a standalone, self-hosted bridge on the local network that streams straight from Plex to our Google Home speakers and Cast groups, with no Home Assistant required.

That turned into [Plex Cast Bridge](https://github.com/andrewtryder/plex-cast-bridge), an open-source Docker app you can drop onto a home server in a few minutes.

## 1. Starting from a simple goal

The requirement was straightforward: browse our Plex music library, pick a speaker or speaker group, and play music without pulling another platform into the middle.

Keeping it independent from Home Assistant had two immediate benefits:

- **Fewer moving parts.** Restarting or tinkering with home automations doesn't interrupt music in the kitchen, and someone who doesn't run Home Assistant at all can still use the bridge.
- **A UI built for music.** Instead of shoehorning library search, queues, and speaker volumes into a general-purpose smart-home dashboard, the web interface only has one job.

## 2. How it's built and deployed

Under the hood, Plex Cast Bridge is a Python backend serving a zero-build vanilla HTML, CSS, and ES module frontend. Skipping a heavy frontend build pipeline keeps the codebase easy to read, quick to test, and simple to package.

Deployment is aimed at the way most home-labbers actually run self-hosted apps: pull the published container image (`ghcr.io/andrewtryder/plex-cast-bridge:latest`) in Docker Compose or paste the stack into Portainer, open `http://<host>:8000/`, sign in to Plex, discover the Cast devices on your LAN, and hit play.

A few practical choices shaped the setup:

- **Trusted-LAN first.** The local dashboard and API have no login screen. On a home network, anyone in the house should be able to open the page, adjust volume, or skip a track without hunting for a password. (Because of that, it's meant strictly for a trusted LAN, not exposed to the public internet.)
- **State survives upgrades.** Plex authentication, discovered Cast speaker IDs, custom volume settings, saved mixes, and Google Home sync state all live in persistent storage so pulling a new container image doesn't wipe out your setup.

## 3. Being honest about Google Home voice control

One of the reasons I built the bridge was to use our Google Home speakers naturally, so I added an optional Google Home integration using a personal Google Cloud project. Figuring out what Google actually allows took a lot of digging, and it's worth being clear about what you do (and don't) get.

Google doesn't let a self-hosted app register as a native Google Assistant music provider, and the integration doesn't tell you which Nest microphone heard a voice command. Instead, the bridge exposes whichever LAN speakers or Cast groups you choose as *virtual Plex devices* in Google Home. Newly discovered speakers default to off, so you opt in only the destinations you want synced and assign them to rooms in the Google Home app.

In day-to-day use, you pick the music from the web dashboard, and then hands-free voice controls like pausing or skipping to the next track route cleanly to the virtual device or room. There isn't much we can do to change Google's platform rules other than work around what's exposed, and anyone setting this up should recognize that even these workarounds could change or go away later. Being upfront about that boundary in the README mattered to me, because there's nothing worse than spending an evening configuring OAuth only to find out an integration can't do "Hey Google, play obscure album X."

## 4. Queues, saved mixes, and optional Gemini radio

Once reliable casting and speaker-group control were working, the fun part was making it nicer to live with.

The dashboard handles library search, browsing, queue management, and saved mixes so favorite playlists are one click away. I also wired in optional Gemini-powered radio mixes. Because everyone has a completely different collection of music in their Plex library, generic playlists or fixed genre rules only go so far. Letting Gemini look at what you actually own lets it build a radio mix tailored to your library without you hand-picking every track. If you don't want any AI in the loop, you leave that feature off and it works as a plain Plex-to-Cast player.

## What I'd do again

- **Decouple single-purpose tools from Home Assistant when they don't need it.** Home Assistant is great when devices need to react to each other; a music player is often happier standing on its own.
- **Make container upgrades boring.** Preserving Plex auth, speaker IDs, and saved mixes across image updates is the difference between a weekend experiment and something the household actually relies on.
- **Document the platform limits plainly.** I had to dig deep to map out where Google draws the line on third-party voice and media control. There's nothing we can do to change those limits except work around what's there, while staying realistic that Google could tighten or remove even those paths down the road. Spelling that out up front avoids a lot of confusion.

Plex Cast Bridge is MIT licensed and available on [GitHub](https://github.com/andrewtryder/plex-cast-bridge), with Docker and Portainer install guides in the repository.