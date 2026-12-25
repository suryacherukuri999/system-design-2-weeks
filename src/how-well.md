title: Latency and availability: how well must it work?
sum: "It must be fast" is not enough in an interview. The five words for how well a system works, and the numbers you can say.
words: non functional requirements latency throughput bandwidth percentile p50 p95 p99 tail availability nines sla slo durability freshness
---
"Make a short link" says **what** a system does. "Opening it takes less than 100 ms, day and night" says **how well**. Both lists come up in the first five minutes of every interview.

::stack Two kinds of wishes
cols: What it must do | How well it must do it
{tcp} Write a recipe with a photo | A page opens in less than 200 ms
{tcp} Follow other cooks | It works even when one server is dead
{tcp} See the newest recipes | A saved recipe is never lost
{tcp} Like a recipe | It carries 10 million visitors a day
::

The left list has the name **functional requirements**, the right one **non-functional requirements**. The left one tells you which parts you need. The right one tells you how strong they must be. This page is about the right one.

## 1. Latency: how long does one thing take?
**Latency** is the time from asking to getting the answer. **Throughput** is how many things get done per second. They are not the same:

::stack The motorway example
cols: Word | Meaning | On a motorway | Unit
{app} **Latency** | How long one thing takes | How long one car needs from A to B | ms
{tcp} **Bandwidth** | The most that could fit through | Number of lanes | Mbit/s
{ip} **Throughput** | How much really gets through | Cars that arrive per hour | requests per second
::

More lanes do not make one car faster. In the same way, more servers help when there are too many requests, but they do not make the way to India shorter.

### Do not say "on average"
Ten people open a page. Nine wait 50 ms, one waits 2,000 ms. The average is 245 ms, and **nobody** had 245 ms.

::cells Ten requests, sorted from fast to slow
row ms: 50:ok, 50:ok, 50:ok, 50:ok, 50:ok, 50:ok, 50:ok, 50:ok, 50:ok, 2000:hot
ptr 4: p50 = 50 ms
ptr 9: the slow one
note: average = (9 × 50 + 2000) / 10 = 245 ms, which describes nobody
::

So we sort all requests from fast to slow and look at a position. This is called a **percentile**:
- **p50**: half of the requests are faster. The normal feeling.
- **p99**: 99 of 100 are faster, 1 of 100 is slower. The unhappy ones.

The slow end of the row is called the **tail**. So p99 is a number for the **tail latency**.

Good sentence for the interview: "Opening a page should take less than 200 ms at p99."

## 2. Load: how much at the same time?
A server that is half busy answers quickly. A server that is 95% busy lets nearly everybody wait in line.

::plot Waiting time against how busy the server is
x: how busy the server is, in percent
y: answer time, in times the work itself
xt: 0, 20, 40, 60, 80, 90, 100
yt: 1, 5, 10, 20
line : 0 1, 20 1.25, 40 1.7, 50 2, 60 2.5, 70 3.3, 80 5, 85 6.7, 90 10, 93 14, 95 20
mark 50 2 a: 2 times
mark 80 5 br: 5 times
mark 95 20 l: 20 times
::

That is why we plan for 60 to 70% and add servers before it gets tight.

## 3. Availability: is it there when I need it?
**Availability** is the share of time in which the system works. People count it in nines.

::bars How long may it be down per year?
scale: log
99% (two nines) | 3.65 days | 5256 | hot
99.9% (three nines) | 8.8 hours | 526
99.99% (four nines) | 53 minutes | 52.6 | good
99.999% (five nines) | 5 minutes | 5.26 | good
::

Each nine costs much more than the one before. A good answer in the interview: "99.9% is enough for the statistics page. Opening a link should reach 99.99%."

### Rows are weak, twins are strong
If a request needs three parts **one after another**, all three must work. Then the numbers are multiplied:

::flow In a row: 0.999 × 0.999 × 0.999 = 99.7%, about 26 hours down per year
Load balancer 99.9%:lb@0,0 | App server 99.9%:s@1,0 | Database 99.9%:db@2,0
Load balancer 99.9% > App server 99.9%
App server 99.9% > Database 99.9%
::

If two of the same stand **side by side**, both must fail at the same moment:

::flow Side by side: 1 - (0.01 × 0.01) = 99.99%
Load balancer:lb@0,0 | App server 1, 99%:s@1,0
App server 2, 99%:s@1,1
Load balancer > App server 1, 99%
Load balancer > App server 2, 99%
::

Two machines that are not very good give you something very good together. This one idea is behind most of what follows: **have two of everything that must not fail, and not in the same room.** Its official name is **redundancy**.

## 4. Durability: is my data still there tomorrow?
A system may be down for ten minutes and lose nothing. And it may be up all the time and lose your photos. That is why **durability** has its own word: what was saved stays saved, also when a disk dies.

::stack Four words that people mix up
cols: Word | The question | Broken when
{tcp} **Availability** | Can I use it now? | The page does not open
{app} **Durability** | Is saved data still there tomorrow? | A photo is gone after a crash
{ip} **Reliability** | Does it do the right thing, every time? | One order is paid twice
{eth} **Consistency** | Do all people see the same? | Anna sees 5 likes, Ben sees 7
::

## 5. Freshness: how old may an answer be?
With copies (caches, followers) an answer can be a little old. Often that is no problem at all. Ask, and say it aloud:

::stack How old may it be?
cols: What | How old | So you may use
{good} Number of likes | a minute | Cache and followers, very cheap
{good} Newest recipes | some seconds | Cache and followers
{warm} My own new recipe | at once, for me | Read it from the leader
{hot} The last free seat, money | never old | Only the leader, and careful work
::

"Always exact" is the expensive wish. Give it only to the things that need it.

## What to say in the interview
::steps Three or four sentences are enough
How many | "10 million people a day, and they read 100 times more than they write"
How fast | "Reading under 200 ms at p99, writing may take a second"
How safe | "99.9% up, and nothing that was saved may be lost"
How fresh | "A new post may appear some seconds late for others"
::

Do not list ten words such as "scalable, reliable, secure". Choose the three that matter for **this** product, and give each a number.

## The official words
| They say | It means |
| **p50, p95, p99** | Half, 95 of 100 or 99 of 100 are quicker than this |
| **SLI, SLO, SLA** | What is measured, the goal, and the promise with a price |

!! I set goals with percentiles, for example p99 under 200 ms, because an average hides the slow requests.
!! Parts in a row multiply their failures. Parts side by side protect each other.
!! I ask how old an answer may be, because that decides whether I can use copies.

?? What is the difference between latency and throughput?
Latency is how long one request takes. Throughput is how many requests are done per second.
?? What does p99 = 900 ms mean?
99 of 100 requests are faster than 900 ms, and 1 of 100 is slower.
?? 99.9% per year: how long may it be down?
About 8.8 hours in a year, which is about 43 minutes in a month.
?? Two parts in a row, each 99%. How good is the whole?
0.99 × 0.99 = 98%. Worse than each part alone.
?? A system is up all the time, but a crash made some photos disappear. Which word was hurt?
Durability. Availability was fine.
