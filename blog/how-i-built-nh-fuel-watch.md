---
title: "How I built NH Fuel Watch"
date: 2027-01-01
featured: true
topic: Web applications
blurb: "I wanted to know who else would deliver heating fuel to our house. The little tool I built to find out grew into a statewide directory and price tracker."
projectId: nh-fuel-watch
summary: "How a search for heating fuel suppliers serving my town became NH Fuel Watch, a free site for finding New Hampshire dealers and comparing heating oil and propane prices."
---

I was curious who else would deliver heating fuel to our house.

Google turned up a few companies. What I couldn’t tell was whether I’d found all of them. I could keep trying different searches, but how would I know when I was done?

So I built a little tool to find other providers. I wanted as complete a list as I could get for where we live. It dawned on me that somebody one town over was probably doing the same Google searches. I turned the tool into a site where anybody in New Hampshire could look up their own town.

That’s how [NH Fuel Watch](https://nhfuelwatch.com/) got started.

## Who actually delivers here?

A search for “heating oil near me” can tell me how far I’d have to drive to get to a dealer’s office. What I want to know is whether they’ll drive a truck to my house.

That’s why the [provider directory](https://nhfuelwatch.com/providers) keeps track of two different things for each company. Where’s the office? And which towns does the company say it delivers to?

Some dealers list the towns they serve by name. Others give you a list of ZIP codes. I had to get those two lists to line up.

Take [Concord](https://nhfuelwatch.com/town/concord/heating-oil). If you type in `03301` and a dealer lists “Concord” on its delivery page, I want you to find that dealer. I also want someone who searches for “Concord” to find a dealer that lists `03301`. I mapped New Hampshire towns and cities to their ZIP codes so I could match those lists in both directions.

There’s a limit to what I can infer from a ZIP code, though. A dealer might ask you to enter one just to see a price. That tells me what the dealer quoted for that ZIP code. I still need to check the dealer’s own delivery information before I add it to a town’s list. And if all the website says is “Serving Central New Hampshire,” I don’t get to decide where Central New Hampshire ends.

I also wanted to keep companies in the directory even if they don’t post a price online. If I have to pick up the phone to get a price, I’d still like to know who to call.

## Two dealers, the same price, and a 125-gallon order

Take two of the heating oil prices the site picked up on January 1, 2027. Both dealers listed **$3.899 a gallon**.

[B&H Oil Company](https://nhfuelwatch.com/provider/bh-oil) listed that rate for orders of at least 150 gallons. [Fuel NRG](https://nhfuelwatch.com/provider/fuel-nrg) listed it for local towns with a 100-gallon minimum if you paid by cash or check.

Say I wanted 125 gallons. I’d be 25 gallons short of the first dealer’s minimum for that price. I’d meet the second dealer’s minimum, but I’d still need to check whether my town qualified for the local rate.

## Reading each dealer’s website

Those two prices would look identical in a spreadsheet if all I saved was the number. Getting the right number off the page in the first place turned out to be its own project.

I built NH Fuel Watch in TypeScript with React Router. It runs on Cloudflare Workers, and I use Cloudflare D1, a hosted SQLite database, to store the data. Scheduled jobs go out and check the dealers’ public pricing pages.

For every site I pull prices from, I have to figure out how that particular dealer lays out the information. One might put a single price in a sentence on the homepage. Another might have a table with a row for each delivery size and separate columns for cash and credit. A third might ask for a ZIP code before it’ll show you anything.

The code that reads the page is called a *parser*. In that table, picking out `$3.899` is the easy part. The parser also has to look to the left for the gallon range and up to the column heading for the payment method. Move a column around and the code could still come back with a perfectly reasonable price for the wrong order.

That’s why I save copies of dealer pages and use them as test cases. I can change a parser, run it against a page where I already know the answer, and check which price it picked up without asking the dealer’s website for the same page over and over.

## Keeping a price history

One small detail I like is how the price goes into the database. I store it in *mills*, or thousandths of a dollar. That $3.899 goes in as the whole number `3899`. Storing it in cents would lose the last digit before I’d even started comparing prices.

Every price I collect gets its own record. I keep the original text, the web address, the time I checked it, and the version of the parser that read it. That gives me a way to go back and figure out where a number came from. It’s also what makes the [price history](https://nhfuelwatch.com/trends) possible.

There’s a reason the site says **“Checked today.”** I know when my code read the page. Unless the dealer puts a date on the price, I have no idea when they last changed it.

## An easier place to start

I wanted other Granite Staters to be able to put together a short list of suppliers without spending an evening on Google. [Look up your town](https://nhfuelwatch.com/towns), see who delivers heating oil or propane, and get a feel for what they’re charging before you pick up the phone.

**I track prices. I don’t track changes to a dealer’s terms.** I include details like minimum orders and payment methods when I can, along with a link to the original listing. If a dealer raises its minimum from 100 to 150 gallons and leaves the price alone, you won’t see that change on the price chart.

For that 125-gallon order, I’d still call and ask, “Do you deliver to my address, and what would you charge me for 125 gallons if I paid by check?” The part I wanted to make easier was figuring out who to call.

And if the truck that pulls into your driveway belongs to a company I missed, [let me know](/contact/). Send me the company’s name and the town they deliver to. Somebody else on your road might be doing the same Google search I was.
