title: Design "the top ten right now" (top K) together
sum: Which ten videos are watched most, in this very hour? 100,000 events per second, one famous video, and a window that moves on. Step by step, with stops.
words: top k heavy hitters trending leaderboard stream sliding window aggregation ranking
---
> note: The question|"On the start page we want a list: the ten most watched videos of the last hour. And the same for the last day and the last month."

Such a list is called **top K**: the K largest of all. Here K is ten.

## 1. Ask
> tip: Stop|Two questions change everything here. Which ones?

How fresh must the list be? And: must it be **exact**?

::stack Agree on this
cols: What it does | How well
{plain} The top ten of the last hour, day, month | At most one minute old
{plain} 10 billion views a day | 100 million different videos
{good} Is "nearly right" enough? | Yes. If number 9 and 10 are swapped, nobody cares
::

## 2. Rough numbers
::steps One number decides
Views | 10 billion a day / 100,000 | 100,000 per second
At the peak | three times as much | 300,000 per second
One SQL database can do | | 5,000 writes per second
One single row can do | one after the other | about 1,000 changes per second
::

> tip: Stop|`UPDATE videos SET views = views + 1`. Which two walls do you run into?

The first wall: 60 times too many writes for one database. The second wall is worse. If everybody watches the **same** video, all of them wait for one single row. More databases do not help against that.

## 3. Add up first, then write
Do not write each view. Collect for one minute, and write **one line per video**. Making one number out of many events like this is called **aggregation**.

::flow The way of a view
Players:c@0,0 | Kafka:q@1,0 | Counting, Flink:hl@2,0 | Sums per minute:db@3,0
File storage:st@1,1 | Top ten, Redis:cache@3,1
Players > Kafka
Kafka > Counting, Flink
Counting, Flink > Sums per minute
Counting, Flink > Top ten, Redis
Kafka > File storage: keep all
::

::tables 48,210 views become one row
[sums] video, minute, views
77, 12:01, 48210 !hot
78, 12:01, 5120
79, 12:01, 17
::

You know this way from day 7: the views go into Kafka, a stream worker counts them in boxes of one minute. The list on the start page is a small ready list in Redis. Reading it is one look. (Videos with only a handful of views are written once an hour, in large packs. For the top ten they do not matter.)

## 4. Many counting workers
100,000 per second are too much for one worker. So several work side by side. But **how** do you share the views between them?

> tip: Stop|Give each view to any free worker? Or all views of one video to the same worker? Think of what each worker can say at the end.

Look what happens with "any free worker". Each one reports its best video:

::cells The best video of all is mentioned by nobody
row Worker A: video 1 has 50:ok, video 8 has 40:hot
row Worker B: video 2 has 50:ok, video 8 has 40:hot
row Worker C: video 3 has 50:ok, video 8 has 40:hot
note: video 8 has 120 altogether, more than all others. But it is second everywhere
::

So all views of one video must go to the **same** worker. In Kafka this is easy: the number of the video is the key. Now each worker knows the true number of its videos and reports its ten best. Then somebody takes the ten best of all these lists:

::flow First each one its ten best, then the ten best of all
Kafka:q@0,1 | Worker A:w@1,0 | Its 10 best:cache@2,0 | The 10 best of all:ok@3,1
Worker B:w@1,1 | Its 10 best#2:cache@2,1
Worker C:w@1,2 | Its 10 best#3:cache@2,2
Kafka > Worker A
Kafka > Worker B
Kafka > Worker C
Worker A > Its 10 best
Worker B > Its 10 best#2
Worker C > Its 10 best#3
Its 10 best > The 10 best of all
Its 10 best#2 > The 10 best of all
Its 10 best#3 > The 10 best of all
::

Each worker finds its ten best with the small heap from the last lesson.

## 5. Go deep
### The famous video
A singer brings out a new song. Half of all views are for this one video. Its worker gets 50,000 per second, the others are bored. It is the hot key from day 6, and the cure is the same: cut it into pieces.

::flow Spread the hot one, then add up
Video 77, very hot:bad@0,1 | 77, part 1:w@1,0 | Sum of 77:hl@2,1
77, part 2:w@1,1
77, part 3:w@1,2
Video 77, very hot > 77, part 1
Video 77, very hot > 77, part 2
Video 77, very hot > 77, part 3
77, part 1 > Sum of 77: 16,000
77, part 2 > Sum of 77: 17,500
77, part 3 > Sum of 77: 16,500
::

The second step gets only a few sums. That is easy.

### "The last hour" moves on
Every minute it is a different hour. This is called a **sliding window**. Do not add up 60 boxes again each time. Take the new box in, and the oldest one out:

::cells One new box in front, the oldest one out
row Minutes: 11:01:dim, 11:02:ok, 11:03:ok, ...:ok, 12:00:ok, 12:01:new
brace 0: out: - 900
brace 1-4: stays
brace 5: in: + 1,200
::

And for the last month? Nobody adds up 43,200 minutes. Make larger boxes as well:

::bars What must be added up for the last 30 days?
Boxes of a minute | 43,200 | 43200 | hot
Boxes of an hour | 720 | 720 | good
Boxes of a day | 30 | 30 | good
scale: log
::

### A billion different things
For 100 million videos the workers can count exactly. For all search words of the world it would be too much memory. Then take the count-min sketch and a heap: some megabytes, and sometimes a bit too high. For a list of trends nobody will notice.

### The small version
If it is a game with 5 million players, you need none of this. One sorted set in Redis (day 6) does it all:

::note A leaderboard in three commands
ZINCRBY board 10 anna || ten more points for Anna
ZREVRANGE board 0 9 || the ten best
ZREVRANK board anna || on which place is Anna?
::

Say this too. An interviewer likes to hear that you know the simple way.

### When something breaks
::stack Three bad days
cols: What happens | What we do
{plain} A worker dies | Another one takes over from the last saved position in Kafka
{plain} Kafka gets longer and longer | More workers, and an alarm on the lag
{plain} The ready list in Redis is gone | Calculate it again from the sums per minute
::

## 6. Finish
Three sentences: "The weakest point is a sudden hot video, so I would watch the busiest worker and cut a video into pieces automatically. I watch how old the list is. With more time I would keep robots out of the numbers."

## The official words
| They say | It means |
| **Heavy hitters** | Those that come most often |
| **Min heap** | A small heap that always gives away its smallest |
| **Sliding, tumbling window** | Always the last hour, or one hour after the other |
| **Pre aggregation** | Each machine adds up its own part first |

!! I never write each view into the database. A stream adds them up per minute.
!! All views of one video go to the same worker. Each worker reports its ten best, and then I merge.
!! For trends "nearly" is enough. For money it is not, and that is a different design.

?? Why must all views of one video go to the same worker?
Otherwise nobody knows its true number, and the best video of all could be missing in every list.
?? One video has half of all views. What do you do?
Cut its counter into several pieces, and add up their sums in a second step.
?? How do you keep "the last hour" cheap?
One box per minute. Take the new one in and the oldest one out.
?? What do you take for the leaderboard of a game with 5 million players?
One sorted set in Redis.
?? How do you answer "the last month" quickly?
With boxes of a day: 30 numbers instead of 43,200.
