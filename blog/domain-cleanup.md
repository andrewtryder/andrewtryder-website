---
title: "Cleaning up close to 20 domains, with an assistant that checks its own work"
date: 2026-12-10
summary: "How I did a cleanup pass across close to 20 domains for personal and client projects, covering DNSSEC, email authentication, stale records, and redirects, and why having Grok Bot both verify and implement made it go well."
draft: true
---

I maintain close to 20 domains across personal and client projects. All of them are registered and served through Cloudflare, while the sites behind them live in different places, including Cloudflare Pages, Cloudflare Workers, Netlify, Vercel, and Google Cloud. Over the years, things pile up: an old subdomain nobody uses, a mail policy that was never set, a redirect that isn't quite right.

In early December I finally did a proper cleanup pass. Here's what I checked, what I changed, and why I leaned so heavily on Grok Bot, my AI assistant, to both verify the current state and carry out the changes.

## 1. Why domain hygiene is easy to put off

Domain hygiene is a best practice, not a one-time chore. A single domain is simple. Twenty of them are a system. Each one has its own mix of records and a different relationship with email. None of it breaks loudly. A forgotten record just sits there until the risk shows up:

- **Spoofing and phishing.** A domain or unused subdomain with no email policy can be forged, so mail that looks like it came from you reaches people who trust it.
- **Subdomain takeover.** A record that still points at a service you deleted can sometimes be claimed by someone else, who then serves their content under your name.
- **Expiry and hijack risk.** A lapsed registration or weak registrar settings can cost you the domain itself.
- **Trust and deliverability.** Sloppy or conflicting mail records can hurt how receivers treat the mail you *do* send, and a broken redirect or stale name makes a site look neglected.

That's why I'd treat a periodic audit as routine maintenance for anyone who owns domains. The hard part is knowing what's actually there right now, and being confident a change is safe.

## 2. DNSSEC

I turned DNSSEC on for the remaining Cloudflare-hosted zones. DNSSEC lets resolvers confirm that DNS answers haven't been forged or altered along the way. When the registrar and DNS are both Cloudflare, it's mostly a switch.

If I ever move a domain's DNS to another provider, **turn DNSSEC off first**. Otherwise, validating resolvers can reject answers while the old keys are still published, and the domain looks broken.

## 3. Email: decide what each domain is allowed to send

The biggest piece was email authentication. Every domain falls into one of a few buckets:

- **Domains that don't send mail.** I gave these an SPF record that authorizes no senders, plus a DMARC policy that tells receivers to reject anything claiming to come from them, including subdomains. It's a "null-mail" posture: parked as far as email goes, until the domain actually needs to send something.
- **Domains that forward mail.** For some personal domains, Cloudflare Email Routing forwards addresses to a main inbox. The records that make that work have to be in place and agree with the SPF and DMARC policies around them.
- **The domain that sends transactional mail.** One domain sends through Resend, which asks for its records under a dedicated sending subdomain. The key idea is **alignment**: DMARC checks that the domain in the visible "From" address matches what SPF and DKIM vouch for. Set up correctly, mail passes; set up wrong, legitimate mail can fail.

## 4. Stale names, redirects, and what's public

Next came the names themselves:

- **Removed stale subdomains,** such as an old status-check host with nothing behind it. A record pointing at a service that's gone is a dangling record, and in the wrong circumstances someone else can take over what it points to.
- **Made redirects deliberate.** A short-link subdomain now redirects where it should, and `www` and platform default addresses redirect to the canonical domain, so visitors and search engines see one address.
- **Kept home-lab names intentional.** A few names deliberately point at home. Separately, I moved the local network's own naming to `home.arpa`, so public names resolve correctly from inside the house too.

I also checked Search Console domain verification and sitemaps so the search side matched the canonical setup.

## 5. Auto-renew

I went through auto-renew domain by domain and made a deliberate choice for each one rather than accepting the default.

## 6. Working with Grok Bot

I have dedicated assistants for domains and hosting and for Cloudflare. Grok Bot was useful in two ways, and the combination is what matters.

**It verifies.** It pulled the current records for each zone, ran lookups to confirm what the internet actually sees, and compared the two. It flagged stale subdomains, conflicting mail policies, and redirects that didn't line up. Because it can check a record from the outside, "I think this is set" becomes "this is set."

**It implements.** Once I approved a change, it made it, then checked again to confirm the result. That closes the loop: the check after the change is the same as the one before it, so nothing is taken on faith.

In the past, I'd have written a shell or Python script for a job like this. That means authenticating to the DNS provider's API, listing every zone and its records, parsing the responses, comparing them against what the lookups show, and handling edge cases like duplicate records or odd quoting in TXT values. Then comes writing the changes carefully, and testing them. It's doable, but it's a lot of plumbing. Grok Bot saved me hours of that work by verifying and implementing directly, while I reviewed and approved each change.

I made the decisions, especially ones with consequences like auto-renew and email policy. The assistant did the legwork of reading, comparing, and executing.

## 7. A checklist you can reuse

- **DNSSEC:** enabled where your registrar and DNS support it. Turn it off before moving DNS elsewhere.
- **SPF:** one record per domain, listing only the services that send for you. For domains that send nothing, authorize no senders.
- **DKIM:** signing enabled for every service that sends mail.
- **DMARC:** a policy that fits the domain. Reject for domains that don't send; start with monitoring if you send mail and aren't sure everything aligns.
- **Dangling records:** look for subdomains pointing at services that no longer exist, and remove them.
- **Redirects and canonical hosts:** pick one hostname per site and redirect the rest to it.
- **Email routing:** confirm forwards go where you expect and don't conflict with SPF and DMARC.
- **CAA (optional):** limit which certificate authorities can issue certificates for a domain.
- **Registrar settings:** confirm transfer locks, contact details, and a deliberate auto-renew choice.

## What I'd do again

- **Inventory first, change second.**
- **Verify from the outside.** A record in a dashboard and the answer the internet gets aren't always the same story.
- **Make it a habit.** Put a domain audit on the calendar once or twice a year, and after any site or service is retired.

Domain hygiene isn't glamorous, but it protects your name, your mail, and your visitors, and it quietly prevents a bad day. If you own domains, make it routine maintenance. Start with email policy and DNSSEC.
