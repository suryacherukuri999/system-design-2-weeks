title: The rush: when everybody comes at ten o'clock
sum: Why a system falls over within seconds, why new servers come too late, and what helps: prepare, keep people away from the database, a waiting room, and an honest no.
words: traffic spike flash sale waiting room virtual queue autoscaling auto scaling load shedding hot row inventory counter capacity black friday
---
On a normal day 4,000 requests come per second. The system can do 8,000, so there is air. Then the railway sells its cheap spring tickets at **10:00**, and 70,000 come per second. Within three seconds. Such a sale is called a **flash sale**.

::plot One morning at the railway
x: time
y: thousand requests per second
xt: 0=9:58, 4=10:00, 12=10:04
yt: 0=0, 8=8, 70=70
line Visitors [hot]: 0 4, 3.9 4, 4.2 70, 6 66, 9 30, 12 14
line Can do [dim]: 0 8, 12 8
::

## Why it does not just become a bit slower
Say 8,000 can be done, and only 12,000 come. Each second 4,000 stay behind. After **one minute 240,000** are waiting. A new visitor waits 240,000 / 8,000 = **30 seconds**.

Nobody waits 30 seconds. They press again. So there is even more to do:

::flow The circle that kills a system
Too many requests:hl@0,0 | Long waiting:s@1,0 | Time is over:x@1,1 | Everybody tries again:bad@0,1
Too many requests > Long waiting
Long waiting > Time is over
Time is over => Everybody tries again
Everybody tries again => Too many requests
::

> ex: The baker on Christmas Eve|One baker serves 60 people an hour. If 90 come, the line grows every hour. Working "a bit faster" does not help. There must be more bakers, fewer people in the shop, or a smaller choice.

These are the three cures of this lesson: more bakers, fewer people inside, a smaller choice. But first ask which kind of rush it is:

::stack Ask first which kind it is
cols: Kind | Example | What helps
{good} You know the time | Ticket sale, football final | Prepare: machines, copies, tests
{ip} You do not know it | A star shares your link | Air, growing by itself, saying no early
{hot} You made it yourself | A thousand copies run out in the same second, all phones connect again after a break | Spread it with a bit of chance (*jitter*)
::

## More bakers: prepare, do not hope
"Our servers grow by themselves" (**autoscaling**) is a good sentence for a slow morning. For a rush it is too slow:

::lanes The rush needs 3 seconds, the new server needs 3 minutes
x: 0, 1 min, 2 min, 3 min, 4 min
lane Rush :: 0-4 70,000 per second:hot
lane New servers :: 0-0.7 noticed:warm; 0.7-2 machine starts:warm; 2-3 program starts:warm; 3-4 help:ok
lane You live from :: 0-3 the air you kept:cool
::

If you know the time, start the machines **before**:

::steps The plan of the day
Two weeks before | Test with more visitors than you expect. **What breaks first?** Mostly the database
One day before | Decide what is switched off if it gets tight
9:00 | Start the additional servers
9:30 | Fill the caches and the CDN with the ticket pages
10:00 | Start. Everybody watches the curves
After | Take the machines away slowly. A second wave often comes
::

How many servers? You expect 70,000 per second. Take half as much on top for safety: 105,000. If one server does 1,000, you need 105 servers. That is possible. But the **database** cannot grow within an hour. So everything that follows has one goal: keep people away from the database.

## Fewer people in the shop
**Those who only look.** In a rush everybody looks at the same page. A copy that is **one second** old is enough, and it lies on the CDN:

::bars Requests for the ticket page that reach you, per second
Without | 40,000 | 40000 | hot
Kept 1 second in 30 CDN places | 30 | 30 | good
scale: log
::

**Those who want to buy.** There is a room in front of the shop:

::flow The waiting room: only as many as the shop can serve
500,000 people:c@0,0 | Waiting room:hl@1,0 | Shop:s@2,0 | Database:db@3,0
Page on the CDN:cache@1,1
500,000 people > Waiting room
Waiting room +> Shop: 2,000 / min
Shop > Database
Waiting room -- Page on the CDN
::

"You are number 41,200. We are at number 18,000." This is better than an error page, and it is fair, because pressing "reload" changes nothing. But half a million people will ask "is it my turn?" all the time. Who answers them? Here is a pretty trick: nobody asks for the own number. There is **one small file on the CDN, the same for all**, and in it stands the number that may come in now. Each phone compares by itself.

::seq One small file for half a million phones
Phone of Anna | CDN | Waiting room
2>0: you are number 41,200
2>1: now up to 18,000 || every few seconds
0>1: which number is allowed?
1>0: 18,000
0: 41,200 is larger, so I wait
2>1: now up to 42,000
0>1: which number is allowed?
1+>0: 42,000
0+>2: my turn! || gets a signed pass for ten minutes
::

Without a pass nobody gets into the shop.

> note: How many may come in?|If 10,000 people can be inside at the same time, and each one stays about 5 minutes, then 10,000 / 5 = 2,000 leave per minute. So let 2,000 in per minute. Say this sum in the interview.

## Everybody wants the same row
Ten thousand telephones, all alike, half price at 10:00. There are no seats with numbers, only one number that goes down:

::note Count down, but never below zero
UPDATE stock SET left = left - 1 || take one
WHERE item = 9 AND left > 0 || only if there is one
::

This is right, but slow. All want the **same row**, and the database lets them through one after the other: roughly 1,000 per second. The trick you know from the views of a video: cut the number into pieces.

::cells Ten heaps instead of one
row One row: 10000:hot
row Ten rows: 1000:ok, 1000:ok, 1000:ok, 1000:ok, 1000:ok, 1000:ok, 1000:ok, 1000:ok, 1000:ok, 1000:ok
note: each buyer goes to a random heap. If it is empty, to the next one
::

Ten heaps can do about ten times as much. Or let Redis count down first (100,000 per second), and put the winners into a queue. Workers then write them into the database, as quickly as it can stand.

## A smaller choice, and an honest no
If it is still too much, there are two ways to survive:

::stack Two ways to survive
cols: Way | The idea | Example
{good} Do **less** (*graceful degradation*) | Every visitor gets a page, but a simpler one | No reviews, no "others also bought"
{hot} Say **no** early (*load shedding*) | A quick "try again in 30 seconds" is cheaper than a slow answer that nobody waits for | First refuse statistics and suggestions, paying last
::

::cells The ticket page in the rush
row Normal: seats:ok, buy:ok, map, reviews, suggestions
row In the rush: seats:ok, buy:ok, map, off:dim, off:dim
note: Prepared switches (feature flags) turn parts off without bringing out a new version
::

## The official words
| They say | It means |
| **Virtual waiting room** | A queue in front of the shop |
| **Atomic decrement** | "Take one if there is one" as a single step |
| **Overselling** | More sold than there is |
| **Pre warming** | Everything is ready before the start |

!! A rush takes seconds, a new server takes minutes. So for a known event I prepare, and I keep some air for the unknown ones.
!! A waiting room lets in only as many as the shop can serve. The number that may come in is one small file on the CDN.
!! If it is still too much I do less, and I say no early. Paying is the last thing that I switch off.

?? The system can do 8,000 per second, and 10,000 come. How long does a new visitor wait after two minutes?
2,000 stay behind each second, so 240,000 are waiting. 240,000 / 8,000 = 30 seconds.
?? Why is growing by itself not enough?
A new server needs some minutes until it helps. The rush is there in seconds.
?? 6,000 people may be inside, and each one stays 3 minutes. How many do you let in per minute?
6,000 / 3 = 2,000.
?? Ten thousand equal telephones. Why is one row with a number too slow, and what do you do?
All buyers change the same row, one after the other. Cut the number into ten rows, or count in Redis first.
?? Why is a quick no better than a slow yes?
The slow answer keeps a server busy, and the visitor is gone before it is ready.
