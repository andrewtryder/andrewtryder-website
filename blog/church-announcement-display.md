---
title: "A church announcement board my wife can update from Canva"
date: 2026-11-18
topic: Community
blurb: "My wife edits the weekly slides in Canva. A donated TV and a $20 Fire Stick take care of getting them in front of the congregation."
summary: "How I paired Canva, Make.com, Google Cloud Storage, and AbleSign to turn an old 32-inch TV and a Fire Stick into an announcement board for a local church, one that picks up my wife's slide changes on its own within a few hours."
---

Every church has the same small problem: the announcements change every week, and somebody has to get them in front of people.

At a local church, the "somebody" is my wife, and she is not (and should not have to be) a developer. She builds the weekly announcements as a slideshow in [Canva](https://www.canva.com/). What I wanted was for that to be the *only* thing she ever has to touch: she edits the slides, hits save, and the TV on the wall catches up on its own. No USB sticks, no re-exporting, no calling me.

This post is how I got there, using an old 32-inch TV that a church member donated, a $20 [Amazon Fire Stick](https://www.amazon.com/fire-tv-stick), [Make.com](https://www.make.com/), and a little bit of Google Cloud.

![Viewed from behind and below, an old 32-inch TV hangs on a black articulating wall arm above a window, with a bundle of power and video cables tucked around the mount.](/assets/images/blog/church-announcement-display/church-display-tv.jpg)

*The old 32-inch TV, seen from behind. The articulating arm and the cable bundle are the whole installation.*

## 1. The design constraint: it has to be boring for her

I started from the end user rather than the technology. My wife already knows Canva, so Canva stays the editing tool. Everything after "save" had to happen on its own, and the TV had to come back on its own after a power blip or a reboot.

That left three jobs to automate:

1. Turn the Canva slideshow into a video file.
2. Put that video somewhere the TV can always reach.
3. Make the TV play it, forever, without anyone pressing a button.

There was a second constraint, too. The weekly announcements are one Canva file, but there are also special events, like a community Thanksgiving service. We wanted to make a separate Canva file for those without losing or overwriting the regular weekly one.

## 2. The pipeline

Here is the whole chain:

**Canva → Make.com → Google Cloud Storage → [AbleSign](https://www.ablesign.tv/) on the Fire Stick → TV**

- **Canva** is where my wife designs the slides. Each slide is one announcement: weekly services, adult groups, a bake sale, a save-the-date.
- **Make.com** watches the "last saved" time on one specific Canva design. When that changes, it exports the design as an MP4 and puts the new file in Google Cloud Storage. Because it watches one specific file, we can keep other Canva files for special events and switch between them without losing the original.
- **[Google Cloud Storage](https://cloud.google.com/storage)** holds the finished video under one fixed file name. Every new export replaces that same file, so the TV never has to be told where the new version is. The storage is readable by the public, which is what lets the Fire Stick fetch it without logging in, and nothing private lives there.
- **AbleSign** is the player on the Fire Stick. It loads a tiny web page I host in the same storage, and that page plays the video on a loop.

On the Google Cloud side, there are no servers to keep running. There is no Cloud Run service, no Cloud Functions function, and no scheduled job. It is storage, plus the small web page. (I like deleting moving parts.)

### "Instantly" isn't quite right

It's tempting to say that saving in Canva instantly updates the TV. It doesn't, and it's worth being honest about why.

Make.com checks the Canva file every 3 hours, because we're on the Make.com free plan. And the video is served with a one-hour cache header, so a copy that was already fetched can be reused for up to an hour before the new one shows up. Put together, an edit can take a few hours to appear on the TV. For weekly announcements that's fine: she can make changes the day before, and they'll be on the screen well before Sunday. It wouldn't be the right setup if we needed changes to show up in minutes.

## 3. What the video looks like

The loop is a 90-second, 1280×720 H.264 video at 30 frames per second, about 4.8 MB, with no audio. With the slides we have now, that works out to roughly ten seconds per slide. Small enough to download quickly, sharp enough to read from across a room on a 32-inch screen.

![A TV mounted high on the wall above a window, displaying a Canva slide that reads "Save the Date: Give Thanks, Hampstead Community Thanksgiving Service, Sunday, November 22 at 4PM at the Hampstead Meeting House," with pumpkins and a cornucopia.](/assets/images/blog/church-announcement-display/church-display-slide.jpg)

*A special-event slide on the TV: a save-the-date for a community Thanksgiving service.*

## 4. The little web page that plays it

Instead of making the Fire Stick understand anything clever, I put a very small HTML page next to the video. It is a full-screen `<video>` tag with three attributes that do all the work: `autoplay`, `muted` (browsers only autoplay silent video), and `loop`. The video fills the screen on a black background.

I also wrote an experimental second version of the page. It checks the file's metadata every 30 seconds and, if the file has changed, switches to the new version at the end of the current loop so the screen doesn't flicker mid-slide. It's a nice idea, but it isn't what the TV runs. The live setup uses the simple looping page.

## 5. Making the Fire Stick behave like a sign

A Fire Stick wants to be a streaming box with a home screen full of apps. I wanted it to behave like a sign: power on, show the announcements, never ask a question.

That's AbleSign's job. It's a digital signage app, and it's the program on the Fire Stick that fetches the page and keeps it on screen. With the stick set up to open AbleSign on boot, the goal is simple: if the power flickers on Saturday night, the sign should be back by Sunday morning on its own.

## 6. What it costs and what it takes to maintain

Very little. The hardware was nearly free: a church member donated the TV, and we picked up the Fire Stick for $20. On the software side, we're on the Make.com free plan, and on the Google Cloud side the whole thing is one roughly 5 MB file plus a tiny web page in storage, so there isn't much there to bill for. Once it's set up, the only ongoing task is my wife editing her slides in Canva, which she was doing anyway.

## 7. What worked, and what I'd change

What worked best was keeping my wife's workflow exactly where it already was. She never learned a new tool. The "system" is invisible to her: she edits, saves, and the TV catches up. That's the real win here: anyone who is comfortable in Canva can keep the board up to date, with no technical knowledge at all.

The trade-off I made knowingly is speed. Staying on the free Make.com plan means polling every 3 hours instead of reacting right away. For a weekly announcement board, I'd make that trade again.

If I were doing it again, the one thing I'd consider is keeping old versions of the video. It is overwritten each time, and the storage doesn't keep previous versions, so a bad export would replace the last good one.

## Why I like this kind of project

It is not a big system, but it solves a real problem for real people. The best software for a volunteer organization is software that nobody has to think about, and this one comes close. If you run a church, library, or club and want something similar, the recipe is: pick the editing tool your volunteers already use, automate everything after "save," and make the display forget it is a computer.
