---
title: "Cleaning up close to 20 domains, with an assistant that checks its own work"
date: 2026-12-10
summary: "How I did a cleanup pass across close to 20 domains for personal and client projects, covering DNSSEC, email authentication, stale records, and redirects, and why having Grok Bot both verify and implement made it go well."
draft: true
---

I maintain close to 20 domains across personal and client projects. All of them are registered and served through Cloudflare, while the sites behind them live in different places, including Cloudflare Pages, Netlify, Vercel, and Workers. Over the years, things pile up: an old subdomain nobody uses, a mail policy that was never set, a redirect that isn't quite right.

In early December I finally did a proper cleanup pass. Here's what I checked, what I changed, and why I leaned so heavily on Grok Bot, my AI assistant, to both verify the current state and carry out the changes.

## 1. Why domain hygiene is easy to put off

A single domain is simple. Twenty of them are a system. Each one has its own mix of records and a different relationship with email. None of it breaks loudly. A forgotten record just sits there, and the risk shows up later, as a spoofed email or a subdomain someone else can claim.

The hard part isn't typing a record. It's knowing what's actually there right now, and being confident a change is safe.

## 2. DNSSEC

I turned DNSSEC on for the remaining Cloudflare-hosted zones. DNSSEC lets resolvers confirm that DNS answers haven't been forged or altered along the way. When the registrar and DNS are both Cloudflare, it's mostly a switch.

If I ever move a domain's DNS to another provider, **turn DNSSEC off first**. Otherwise, validating resolvers can reject answers while the old keys are still published, and the domain looks broken.

## 3. Email: decide what each domain is allowed to send

The biggest piece was email authentication. Every domain falls into one of a few buckets:

- **Domains that don't send mail.** I gave these an SPF record that authorizes no senders, plus a DMARC policy that tells receivers to reject anything claiming to come from them, including subdomains. It's a "null-mail" posture: parked as far as email goes, until the domain actually needs to send something. A domain that never sends mail is still tempting for someone else to forge.
- **Domains that forward mail.** For some personal domains, Cloudflare Email Routing forwards addresses to a main inbox. The records that make that work have to be in place and agree with the SPF and DMARC policies around them.
- **The domain that sends transactional mail.** One domain sends through Resend, which asks for its records under a dedicated sending subdomain. The key idea is **alignment**: DMARC checks that the domain in the visible "From" address matches what SPF and DKIM vouch for. Set up correctly, mail passes; set up wrong, legitimate mail can fail.

## 4. Stale names, redirects, and what's public

Next came the names themselves:

- **Removed stale subdomains,** such as an old status-check host with nothing behind it. A record pointing at a service that's gone is a dangling record, and in the wrong circumstances someone else can take over what it points to.
- **Made redirects deliberate.** A short-link subdomain now redirects where it should, and `www` and platform default addresses redirect to the canonical domain, so visitors and search engines see one address.
- **Kept home-lab names intentional.** A few names deliberately point at home. Separately, I moved the local network's own naming to `home.arpa`, the name reserved for home networks, so public names resolve correctly from inside the house too.

I also checked Search Console domain verification and sitemaps so the search side matched the canonical setup.

## 5. Auto-renew

I went through auto-renew domain by domain and made a deliberate choice for each one rather than accepting the default. A lapsed domain is a much bigger problem than any DNS record.

## 6. Working with Grok Bot

I have dedicated assistants for domains and hosting and for Cloudflare, and this cleanup is where they earned their keep. Grok Bot was useful in two ways, and the combination is what matters.

**It verifies.** It pulled the current records for each zone, ran lookups to confirm what the internet actually sees, and compared the two. It flagged stale subdomains, conflicting mail policies, and redirects that didn't line up. Because it can check a record from the outside, "I think this is set" becomes "this is set."

**It implements.** Once I approved a change, it made it, then checked again to confirm the result. That closes the loop: the check after the change is the same as the one before it, so nothing is taken on faith.

The riskiest moment in DNS work is the gap between "proposed" and "confirmed." A person can approve a change, forget to check it, and only find out later. With an assistant doing both halves, the check is part of the workflow.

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
- **Use an assistant for both halves.** Verifying and implementing, with me approving, made a tedious job fast and careful at the same time.

Domain cleanup isn't glamorous, but it quietly prevents a bad day. Start with email policy and DNSSEC.
