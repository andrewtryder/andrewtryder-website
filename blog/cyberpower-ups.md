---
title: "Reverse-engineering a CyberPower UPS driver for Apple Silicon"
date: 2026-12-25
topic: Hardware
blurb: "My Mac could tell me how much battery I had left. I wanted to check the voltage, run a self-test, and silence the buzzer, too."
projectId: cyberpower-ups
summary: "Why I reverse-engineered CyberPower's x86_64-only PowerPanel driver to build a native C++17 library and CLI for Apple Silicon Macs and Linux, and how I verified it on real hardware using UTM."
project:
  name: "CyberPower UPS"
  url: "https://github.com/andrewtryder/cyberpower-ups"
---

Sitting under my desk is a CyberPower CP1500PFCLCDa battery backup. macOS can talk to a USB UPS out of the box, which is fine if all you want is a battery icon and a basic shutdown threshold.

The trouble starts as soon as you want anything beyond what macOS exposes: checking input and output voltage, reading real-time load, running a self-test, muting the buzzer, or pulling status into a script. For that, you are pushed toward CyberPower's official PowerPanel Personal app.

In practice, PowerPanel Personal is sluggish and annoying to open just to check a number or mute an alarm. Worse, its native driver (`libppbedrvc.dylib`) is `x86_64`-only, with no native Apple Silicon build. With Intel/x86 support on macOS heading toward sunset in macOS 28, relying on a legacy x86 driver for hardware sitting on my desk every day felt like a dead end.

So I reverse-engineered the driver and built [cyberpower-ups](https://github.com/andrewtryder/cyberpower-ups): a native C++17 library, pure C API, and command-line tool (`cpups`) that talks to the UPS directly over USB HID and serial on Apple Silicon Macs and Linux.

## 1. Replacing the vendor driver, not wrapping it

My goal was to remove the proprietary `x86_64` dylib completely so there is no Rosetta layer in the path.

To move through the reverse-engineering work reliably, I put REA in front of an AI harness powered by Grok to assist with and supervise the entire operation. That setup made it dramatically faster to trace `libppbedrvc.dylib`, cross-check findings, and keep the implementation disciplined from start to finish. Digging through the driver surfaced the protocol details needed to talk to the hardware directly: the HID Power Device and Battery status usages, the model-specific HID Feature report IDs for controls like self-tests and alarm muting, and the serial text (v1, v2e, titan) and v3 binary framing protocols.

From there, I built the project in three layers:

- **A C++17 library** that isolates the OS transport layer from the protocol parser and device commands.
- **A pure C API** (`include/cyberpower/ups.h`) installed with CMake and `pkg-config` metadata, so other C or C++ tools can link against it cleanly without C++ exceptions crossing the boundary.
- **`cpups`, a day-to-day CLI** for listing devices, printing status, streaming live telemetry (`--monitor`), emitting JSON (`--json`) for scripts, and running hardware controls like self-tests or alarm toggling.

No background daemon, no sluggish desktop app to open, and no proprietary binary sitting underneath.

## 2. Making sure it really works cross-platform

It is easy to claim a C++ project is cross-platform just because it compiles on two operating systems. Hardware code does not work that way.

On macOS, `cyberpower-ups` uses native IOKit HID and POSIX serial. On Linux, it uses `hidraw` and POSIX serial. (Windows currently compiles against a clean offline transport stub while keeping the platform layer isolated.)

To test the Linux side against my actual desk UPS instead of guessing, I spun up an ARM64 Ubuntu virtual machine in [UTM](https://www.google.com/search?q=https%3A%2F%2Fmac.getutm.app%2F), passed the CP1500PFCLCDa through over USB, and ran the Linux `hidraw` transport directly against the physical unit. Seeing the same telemetry reads and Feature report controls work natively on Apple Silicon macOS and inside ARM64 Ubuntu gave me real confidence that the abstraction layer was doing its job.

## 3. Being honest about real hardware versus offline tests

One trap in reverse-engineering consumer hardware is assuming that because a command works on the unit under your desk, it works on every model from the same vendor. CyberPower's HID Feature report IDs are model-specific, and sharing a USB vendor ID (`0x0764`) does not guarantee uniform behavior across the lineup.

Rather than paper over that, I documented the recovered constants, byte offsets, and confidence levels in `PROTOCOL.md`, and drew a clear line in the repository between two categories of behavior:

- **Physically validated:** USB HID reads and Feature report controls tested directly against a real CP1500PFCLCDa (`0764:0601`) on both Apple Silicon macOS and ARM64 Linux.
- **Verified offline:** Serial framing and protocol paths covered by parser unit tests and `cpups --self-test` without physical serial hardware attached.

That distinction matters when software sends commands to power hardware. Anyone using or contributing to the library should know immediately what was tested against copper and what was tested against fixtures.

## What I'd do again

- **Drop down to a CLI when a vendor GUI gets in the way.** Running `cpups --json` or `cpups --monitor` is faster and more useful than waiting for a sluggish utility app to launch.
- **Use a local VM with USB passthrough to validate hardware code.** Emulating ARM64 Linux in UTM caught real-world transport details that a dry CI build never could.
- **Annotate confidence in reverse-engineered protocols.** Separating physically verified models from offline-tested paths keeps the codebase honest and safe to build on.

`cyberpower-ups` is MIT licensed and available on [GitHub](https://github.com/andrewtryder/cyberpower-ups) as an independent project, not affiliated with Cyber Power Systems.
