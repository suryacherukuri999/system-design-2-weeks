title: Day 5 out loud
sum: Twenty minutes without reading: copies, pieces, the ring, and what machines do when they cannot hear each other.
words: review day 5 self test recall quiz speaking practice official words vocabulary
speak: 9
---
This was the heaviest day of the week. If you can say these things in simple words, you are already further than most candidates.

## The day in one line
::flow From one machine to many: two sentences for each box
Copies:db@0,0 | Pieces:db@1,0 | The ring:hl@2,0
Who is the leader?:s@0,1 | Correct or open?:s@1,1 | Ids:s@2,1
Copies > Pieces
Pieces > The ring
The ring > Ids
Ids > Correct or open?
Correct or open? > Who is the leader?
::

## Say it out loud (8 minutes)
::stack Five small talks
cols: Explain this | Time | These words must be in it
{tcp} The leader of a database dies at night | 2 min | heartbeat, follower, newest data, lost moments, split brain
{ip} Cutting the messages of a chat app | 1 min | shard key, chat id, not the date, router, copies
{app} The ring, for somebody who has never heard of it | 2 min | circle, clockwise, new machine, many places
{eth} CAP, with the two bank branches | 1 min | line is broken, correct, open, for each feature
{good} N = 3, W = 2, R = 2 | 1 min | share one machine, newest value, one may be dead
::

## Correct or open?
The line between two copies is broken. What do you choose, and why?

::stack Say one word and one reason
cols: The feature | Your choice?
{plain} Number of views of a video | ?
{plain} The last room of a hotel | ?
{plain} A shopping cart | ?
{plain} "Is the name anna99 still free?" | ?
{plain} The status "online" in a chat | ?
::

## Three quick sums
::stack Without a calculator
cols: The question | Your answer?
{plain} 1 million keys on 10 machines, an 11th joins. How many move on the ring? | ?
{plain} 7 machines vote. How many may be dead? | ?
{plain} N = 5, W = 3. How many must you ask when reading? | ?
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 5
cols: They say | In simple words
{plain} **Primary, replica** | Other names for leader and follower
{plain} **Replication lag** | How far a copy is behind
{plain} **Failover, split brain** | Another one takes over, and the accident with two leaders
{plain} **Shard key, partition key** | The column that decides on which machine a row lives
{plain} **Hot shard, hot key** | One piece, or one key, gets nearly all the work
{plain} **Resharding** | Moving pieces when machines come or go
{plain} **Consistent hashing, virtual nodes** | The ring, and many places on it for each machine
{plain} **Quorum, consensus** | More than half decide, and the machines agree on one answer
{plain} **Strong, eventual consistency** | Always the newest value, or equal after a while
::

## If something was missing
::stack Read only this again
cols: You got stuck at | Read again
{plain} Lag, failover, backup | [Replication](replication.html)
{plain} Shard key, hot key | [Sharding](sharding.html)
{plain} Clockwise, many places | [Consistent hashing](hash-ring.html)
{plain} UUID, Snowflake | [Unique ids](unique-ids.html)
{plain} CAP, strong, eventual | [CAP](cap.html)
{plain} Majority, term, lease | [Quorum and leaders](quorum.html)
::

**Correct or open:** Views: open. The last room: correct, it cannot be sold twice. The cart: open, check at the payment. The name: correct. "Online": open, nobody is hurt by a mistake of some seconds.

**The sums:** 1,000,000 / 11, so about 90,000 keys. Three may be dead, because four of seven are still more than half. Three, because 3 + 3 = 6 is larger than 5.

!! Copies for safety and reading, pieces for size and writing. Big systems have both.
!! I choose correct or open for each feature, not for the whole app.
!! More than half can exist only once. That is why machines vote.

?? Why does asynchronous copying lose data when the leader dies?
The leader said "done" before a follower had the change.
?? What are the three questions for a good shard key?
Many different values? Evenly used? In nearly every question?
?? What is lag, and who notices it first?
A follower is behind the leader. The person who has just changed something notices it.
?? What does a fencing token do?
Each new leader gets a higher number. The storage refuses writes with a smaller one.
?? Why is UUID version 7 better than version 4 as a primary key?
The time stands in front, so new rows land at the end of the index.
?? When do you ask all shards, and why is that bad?
When the shard key is not in the question. The slowest shard decides how long it takes.
?? What is a virtual node?
One of the many places of a machine on the ring.
?? From day 4: what does an index on (chat, time) do?
The rows of one chat lie together, sorted by time. The newest 20 are read at once.
?? From day 3: what is the difference between SSE and WebSocket?
SSE: only the server sends. WebSocket: both sides send at any time.
