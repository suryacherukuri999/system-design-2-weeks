title: Day 13 out loud
sum: Twenty minutes without reading: what if this box dies, one system in many countries, four numbers to watch, six habits against attackers, and two designs.
words: review day 13 self test recall quiz speaking practice official words vocabulary
speak: 10
---
Today was about everything that a good engineer does **after** the drawing is finished. In the interview this is the last quarter of an hour, and it often decides about the level that they give you.

## The day in one line
::flow Two sentences for each box
What if it dies?:hl@0,0 | Zones, regions:s@1,0 | A home for each person:db@2,0
One order per document:ok@0,1 | On loan:w@1,1 | Four numbers:cache@2,1
What if it dies? > Zones, regions
Zones, regions > A home for each person
A home for each person > Four numbers
Four numbers > On loan
On loan > One order per document
::

## Say it out loud (9 minutes)
::stack Five small talks
cols: Explain this | Time | These words must be in it
{hot} The finger on each box | 2 min | exists once, twin, zone, room for the others
{tcp} A user in India, servers in the USA | 2 min | read near, write far, home, 200 ms
{good} "How do you know that it works?" | 1 min | traffic, errors, p99, full, product number
{ip} Your security minute | 1 min | HTTPS, token, owner, input, few rights
{eth} The scheduler, or Google Docs | 3 min | clock, queue, loan / order, place, diary
::

## The finger game
Look at this drawing. What happens if each box dies, one after the other?

::flow Put your finger on each box
Users:c@0,0 | Load balancer:lb@1,0 | App servers, 4:s@2,0 | Redis, one:cache@3,0
Queue:q@2,1 | Leader:hl@3,1
Workers:w@1,1 | Follower:db@3,2
Users > Load balancer
Load balancer > App servers, 4
App servers, 4 > Redis, one
App servers, 4 > Leader
App servers, 4 > Queue
Queue > Workers
Leader > Follower
::

## Quick sums
::stack Without a calculator
cols: The question | Your answer?
{plain} Three regions, and one may die. How full may each one be? | ?
{plain} Two parts in a row, each 99.9%. How good are they together? | ?
{plain} The goal is 99.9%, and 20 million requests come a month. How many may fail? | ?
{plain} 60 million tasks a day. How many per second? | ?
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 13
cols: They say | In simple words
{plain} **Active-passive, active-active** | One works and one waits, or both work
{plain} **Rolling, canary, blue-green** | One server after the other, 1% first, or two complete systems
{plain} **Feature flag** | A switch inside the program
{plain} **SLI, SLO, SLA** | What you measure, your goal, and your promise to customers
{plain} **Multi-region, disaster recovery** | Several parts of the world, and being ready when one fails
{plain} **RPO, RTO** | How much may be lost, and how long it may be gone
{plain} **Data residency** | The data must stay in a certain country
{plain} **Metrics, traces, logs** | That it is wrong, where, and why
{plain} **Least privilege** | Each service may do only what it needs
{plain} **Encryption in transit, at rest** | Locked on the way, and locked on the disk
::

## If something was missing
::stack Read only this again
cols: You got stuck at | Read again
{plain} Twins, zones, new versions | [Staying up](staying-up.html)
{plain} Read near, home, more than half | [Many countries](many-regions.html)
{plain} Metrics, traces, logs, alarms | [Monitoring](watching.html)
{plain} The six habits | [Security](safe.html)
{plain} Clock, loan, next run | [The job scheduler](solve-scheduler.html)
{plain} SCATS, order, diary | [Google Docs](design-docs.html)
::

**The finger game, one possible answer:** Load balancer: everything stops, so it needs a twin. One app server: nobody notices, if the other three have room. Redis: slower, and the whole load falls on the leader, so it needs a copy. Queue: new work must wait, so the queue has copies on several machines. A worker: another one takes the work after the loan ends. Leader: a break of perhaps 30 seconds, then the follower takes over. Follower: nothing happens, but make a new one soon.

**The sums:** Two thirds. 99.8%. 20,000. About 600 per second.

!! What exists only once gets a twin, in another building.
!! Two of three must carry everything. So nobody is fuller than two thirds.
!! First stop the pain, then search for the reason.

?? 99% twice side by side. How good is that together?
99.99%, if they do not fail for the same reason.
?? What is a canary good for?
A mistake in the new version hits only 1% of the people.
?? Why does each person get a home region?
So that their data is written in one place only. Then there are no conflicts.
?? What do metrics, traces and logs answer?
Is something wrong? Where? What exactly?
?? Logged in, and still not allowed. What is checked?
The owner: does this thing belong to this person?
?? Why does the clock of the scheduler not work itself?
One long task would hold up all others.
?? Two people put a letter into the same text. What does OT do?
It moves the place of the second change by what the first one has added.
?? From day 12: when is a Bloom filter wrong?
Only when it says "yes, seen before". Its "no" is always right.
?? From day 8: why does each message get a number inside its chat?
So that the order is the same for everybody, and a phone can say "everything after 55, please".
