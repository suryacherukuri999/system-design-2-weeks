title: Replication: the same data on several machines
sum: One leader takes the writes, followers copy its log. What happens when a copy is late, and what happens in the minute after the leader dies.
words: replication leader follower primary replica read replica synchronous asynchronous replication lag failover split brain rpo rto backup multi leader conflict last write wins
---
One database on one machine: if its disk dies at night, your company is gone in the morning. So we keep **copies** on other machines. The word for this is **replication**.

::stack Three reasons for copies
cols: Reason | What you gain
{good} A machine dies | Another one takes over within seconds
{tcp} Many readers | Ten copies can answer ten times as many questions
{ip} Users far away | A copy in India answers in 10 ms instead of 230 ms
::

## One leader, many followers
You know this picture from day 1. All writes go to one machine, the **leader**. It sends every change to the **followers**. Everybody may answer reads. Many people say **primary** and **replica** for the same two.

::flow One writes, all can be read
App servers:s@0,1 | Leader:hl@1,1
Follower 1:db@2,0 | Follower 2:db@2,2
App servers => Leader: writes
Leader > Follower 1: its log
Leader > Follower 2: its log
App servers ~> Follower 1: reads
App servers ~> Follower 2: reads
::

> ex: Teacher and students|The teacher writes on the board, the students copy it into their notebooks. If you want to know something, you can ask any student. But only the teacher may write on the board.

What does the leader send? The **log** that you know from yesterday, the diary of all changes. The followers repeat it line by line, in the same order. So they become equal.

## Wait for the followers, or not?
This is the most important choice of this page.

::seq Synchronous: wait until the copy has it
App | Leader | Follower
0>1: save order 7
1>2: order 7
wait 1: waits
2>1: I have it
1+>0: done || now it is on two machines
::
::seq Asynchronous: answer at once, copy a moment later
App | Leader | Follower
0>1: save order 7
1+>0: done || quick, but only on one machine
1~>2: order 7
2: has it a moment later
::
::stack Which one?
cols: | Synchronous | Asynchronous
{plain} Speed of a write | Slower: one more trip | Quick
{plain} Leader dies | Nothing is lost | The last moments may be lost
{plain} Follower dies | Writes stand still | Nobody notices
{plain} Typical | Inside one city | Between continents
::

A good middle way: wait for **one** follower, not for all. Then every write is always on two machines, and only one trip is waited for.

## A copy can be late
An asynchronous follower is usually some milliseconds behind. Under heavy load it can be seconds. This is called **replication lag**, and users see strange things:

::seq Anna changes her name and still sees the old one
Anna | Leader | Follower
0>1: my name is now Anna Lee
1>0: done
0>2: show my profile
2=>0: Anna Smith || the change has not arrived yet
1~>2: Anna Lee
::

The way out is simple: after somebody has changed something, read **their own** data from the leader for a minute. All others may see it a moment later. The name for this is **read your own writes**.

A second one: a comment appears, and after a reload it is gone, because this time another follower answered. Way out: always send the same user to the same follower.

## The leader dies
Now a follower must become the leader. This is called **failover**.

::steps How a follower becomes the leader
Notice it | No sign of life ("heartbeat") for some seconds | 10 to 30 s
Choose the new one | The follower with the newest data. A majority of the machines must agree | 1 to 5 s
Tell everybody | The apps now send their writes there | a few seconds
The old one comes back | It must become a follower and throw away what the others do not have | later
::
::lanes What it means for the users
x: 0, 10 s, 20 s, 30 s, 40 s
lane Reading :: 0-4 works, from the followers:ok
lane Writing :: 0-1 works:ok; 1-3 no leader, writes fail:hot; 3-4 works again:ok
mark 1: leader dies
mark 3: new leader
::

With asynchronous copies the last moments before the crash may be lost: the leader had said "done", but no copy had it yet.

### The dangerous case: two leaders
What if the old leader is not dead at all, and only the line to it is broken? It still believes it is the leader.

::flow Split brain: two leaders sell the same seat
Old leader:bad@0,0 | Broken line:x@1,0 | New leader:hl@2,0
App 1:c@0,1 | App 2:c@2,1
App 1 => Old leader: seat 12 for Anna
App 2 => New leader: seat 12 for Ben
Old leader -- Broken line
Broken line -- New leader
::

This is called **split brain**. The protection is voting, and it comes [later today](quorum.html).

## Two numbers for every plan
::lanes How much is lost, how long are we closed?
x: 11:54, 11:56, 11:58, 12:00, 12:02, 12:04, 12:06, 12:08, 12:10
lane Your service :: 0-2 saved on the copy:ok; 2-3 lost data:hot; 3-8 not reachable:warm
mark 3: crash
mark 8: works again
::

- **RPO**: how much data may be lost. Here two minutes.
- **RTO**: how long until it works again. Here ten minutes.

Say these two when somebody asks "what if the data centre burns down?". Then ask which numbers are good enough. A bank wants an RPO of zero and pays for it with slower writes.

## Several leaders
With users in the USA and in India, every write from India would have to cross the ocean. So each region can have its own leader, and they exchange their changes.

::flow Two regions, each with a leader
User in India:c@0,0 | Leader in India:hl@1,0
User in the USA:c@0,1 | Leader in the USA:hl@1,1
User in India > Leader in India: 10 ms
User in the USA > Leader in the USA: 10 ms
Leader in India <> Leader in the USA: changes, 230 ms
::

The new problem: both may change **the same thing** at the same moment. Then somebody must decide.

::stack A title is "Holiday" in India and "Vacation" in the USA. Which one is right?
cols: Way | Good | Bad
{warm} The later one wins | Simple | The other change is silently lost
{tcp} Merge by a rule (a cart takes all things from both) | Nothing is lost | A rule for each case
{good} Each user belongs to one region | No conflict at all | People who travel are slower
::

> warn: A copy is not a backup|If somebody deletes a table by mistake, the followers delete it too, within milliseconds. You also need **backups**: a full copy every night plus the log, kept somewhere else. And test it: a backup that was never restored is only a hope.

!! One leader takes the writes. Followers repeat its log and answer reads. If the leader dies, a follower takes over.
!! Asynchronous copying is quick, but the last writes may be lost, and a reader may see something old for a moment.
!! After a change I read the user's own data from the leader, so that nobody misses their own change.

?? A user saves a change and does not see it. Why, and what do you do?
The read went to a follower that is behind. For a short time, read this user's own data from the leader.
?? Do more followers help when there are too many writes?
No. Every follower must repeat every write. For writes you need pieces, the next lesson.
?? What is split brain?
Two machines both believe they are the leader, and both take writes. Then there are two truths.
?? What do RPO and RTO mean?
RPO: how much data may be lost. RTO: how long until it works again.
?? Why do you need backups if you have three copies?
A mistake, such as a deleted table, is copied to all of them at once.
