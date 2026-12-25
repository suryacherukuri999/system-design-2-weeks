title: Day 1 out loud
sum: Twenty minutes without reading: say the day in your own words, fill in the empty picture, and test yourself.
words: review day 1 self test recall quiz speaking practice official words vocabulary
speak: 9
---
Do not read the lessons again now. It feels like learning, but it is not. What helps is to **fetch the things out of your own head**, also when it is hard. So: page closed, mouth open.

## The day in one line
::flow Can you say two sentences about each box?
Ask:s@0,0 | Numbers:s@1,0 | Calls and tables:s@2,0
Finish:s@0,1 | Go deep:hl@1,1 | Drawing:s@2,1
Ask > Numbers
Numbers > Calls and tables
Calls and tables > Drawing
Drawing > Go deep
Go deep > Finish
::

## Say it out loud (8 minutes)
Stand up. Set a clock. Explain each one as if a friend were listening. The words on the right must be in it.

::stack Five small talks
cols: Explain this | Time | These words must be in it
{tcp} What happens when I open a website? | 2 min | DNS, connection, request, server, response, round trip
{ip} An app grows from 100 to 10 million users | 2 min | app servers, load balancer, stateless, cache, CDN, followers, queue, shards
{app} What does "it works well" mean? | 1 min | p99, nines, "never lost", "how old may it be?"
{eth} 100 million people look at 50 photos a day | 1 min | 5 billion, 50,000 per second, times 3, CDN
{good} The page for sharing notes | 2 min | file storage, random code, two calls, valid until
::

## Fill in the empty picture
Which part belongs into each red box? Say its name, and one sentence about its work. (The answer is the big picture in [the plan of today](day-1.html).)

::flow Six names are missing
User:c@0,1 | 1?:bad@1,0 | 2?:bad@1,1 | 3?:bad@1,2
App servers:s@2,1 | 4?:bad@2,0 | 5?:bad@2,2
Database:db@3,0 | File storage:st@3,1 | 6?:bad@3,2
User > 1?: name to number
User > 2?
User > 3?: photos
2? > App servers
App servers > 4?: quick answers
App servers > Database
App servers > File storage
App servers > 5?: work for later
5? > 6?
::

## Numbers, quick
::cells Say the value before you look at the end of this page
row Time: seconds a day?:warm, 1 million a day?:warm, to the peak?:warm
row Size: 1 billion × 1 KB?:cool, a small photo?:cool, a minute of HD?:cool
row Speed: memory or disk?:new, to India and back?:new, 99.9% a year?:new
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 1
cols: They say | In simple words
{plain} **Capacity estimation** | The rough sum before you draw. Also: back of the envelope
{plain} **DAU, QPS** | People per day, and requests per second
{plain} **Read-heavy, write-heavy** | Much more reading than writing, or the other way round
{plain} **p99, tail latency** | 99 of 100 are quicker than this. The rest is the tail
{plain} **Redundancy** | Two of everything that must not fail
{plain} **Vertical, horizontal scaling** | A bigger machine, or more machines
{plain} **High-level design, deep dive** | The drawing, and then its two or three hard places
{plain} **Trade-off** | What you win, and what you pay for it
::

## If something was missing
::stack Read only this again, not everything
cols: You got stuck at | Read again
{plain} The trip of a request | [Opening a website](open-a-website.html)
{plain} Which part helps against what | [Scaling](one-to-many.html)
{plain} p99, nines | [Latency and availability](how-well.html)
{plain} The sums | [Numbers](numbers.html), then [quick sums](quick-sums.html)
{plain} The order of the steps | [Six steps and a clock](six-steps.html)
::

> tip: Before you sleep|Say the six steps with their minutes once more, without looking: ask 5, numbers 3, calls and tables 4, drawing 13, go deep 17, finish 3. Tomorrow you will be asked again.

**The numbers from above:** 100,000 (exactly 86,400). About 10 per second. Times 3. 1 TB. 200 KB. 50 MB. Memory, about 1,000 times quicker. 230 ms. 8.8 hours.

**The empty picture:** 1 DNS, 2 load balancer, 3 CDN, 4 cache, 5 queue, 6 workers.

!! I first agree on three functions, then I make a rough sum, and only then I draw.
!! Every box in my picture solves one problem, and I can say which.
!! Reads and writes are different problems: copies help with reading, cutting helps with writing.

?? What are the first two things you do when you hear the question?
Ask what it must do (three functions) and how well (users, speed, how old an answer may be).
?? What is the job of a load balancer?
It stands in front of the app servers, sends each request to one of them, and leaves out the ones that are dead.
?? Why should an app server be stateless?
Then any server can answer any request, and we can add or lose servers at any time.
?? A cache or followers: what do both help with, and what not?
Both help with many reads. Neither helps with too many writes.
?? What does "single point of failure" mean?
A part that exists only once and stops everything when it dies.
?? 50 million people do 4 things a day. How many per second?
200 million a day, about 2,000 per second, 6,000 at the peak.
?? What does p99 under 200 ms mean?
99 of 100 requests are answered in less than 200 ms.
?? Two parts in a row, each 99.9%. And two side by side, each 99%?
In a row about 99.8%. Side by side 99.99%.
?? Why were the texts of the notes not in the database?
They are 50 times larger than the facts. File storage is cheaper and has no end, and the database stays small and quick.
?? What are the four parts of a good sentence about a choice?
I need, so I take, because, and the price is.
