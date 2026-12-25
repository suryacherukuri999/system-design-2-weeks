title: Quorum and leaders: how machines agree
sum: Write to two of three, read from two of three. More than half decides. How a leader is chosen, and why there are never two of them.
words: quorum n w r majority consensus raft paxos leader election term split brain lease fencing token etcd zookeeper distributed lock
---
Three machines should act like one. But one of them may be dead, one may be slow, and the line may be broken. The trick is always the same: **more than half**.

## Voting for each write and each read
Some databases have no leader at all (Cassandra, and the idea behind DynamoDB). The program writes to several copies at once, and it also asks several copies when it reads.

- **N** = how many copies there are, for example 3
- **W** = how many must say "I have it" when writing, for example 2
- **R** = how many are asked when reading, for example 2

::cells Written to A and B. Read from B and C
row Write: A new:ok, B new:ok, C old:dim
row Read: A, B new:hot, C old:hot
brace 1-2: "new" and "old". The newer one wins
::

The rule: if **W + R is larger than N**, the two groups always share at least one machine. So a reader always meets the newest value. This is called a **quorum**.

::stack Three copies: what do you want?
cols: Setting | W + R | Meaning
{good} W = 2, R = 2 | 4, larger than 3 | The newest value, also when one copy is dead
{tcp} W = 3, R = 1 | 4, larger than 3 | Reading very quick, but no write if one copy is dead
{eth} W = 1, R = 1 | 2 | Very quick, but the value may be old
::

## More than half can exist only once
Now the big question: who is the leader? Imagine five machines, and the line between them breaks.

::cells Five machines, the line breaks between 2 and 3
row Machines: 1:hot, 2:hot, 3:ok, 4:ok, 5:ok
brace 0-1: only 2, must stop
brace 2-4: 3 of 5: may go on
::

The small side stops. The large side goes on. There can never be two groups of three out of five people without one person in common. And nobody votes twice. So there are **never two leaders**.

::tables How many machines may die?
[machines] all, majority, may die
3, 2, 1
4, 3, 1 !dim
5, 3, 2 !ok
7, 4, 3
::

That is why you always see 3 or 5 of them. A fourth machine costs money and does not allow a second failure.

## How a leader is chosen
Choosing a leader is called **leader election**. When machines agree on one answer, this is called **consensus**. The best known recipe for both is **Raft**. (An older one is **Paxos**. For the interview its name is enough.) The leader sends a sign of life all the time (a heartbeat). When a follower hears nothing for a moment, it asks for votes.

::seq The election
Machine 2 | Machine 1 | Machine 3
0: silence! Term 5, I vote for me
0>2: vote for me in term 5?
2+>0: yes, you get my vote
0x>1: vote for me? || machine 1 is dead
0+: 2 of 3 votes: I am the leader
0>2: sign of life, term 5
::

The **term** is a number that grows with each election. Each machine votes only once in a term, and only for somebody who knows at least as much as it does. If the old leader comes back, it sees the larger number and becomes a follower.

### How a change is agreed
::seq x = 5 counts as soon as two of three have it
Client | Leader | Machine 2 | Machine 3
0>1: x = 5
1: writes it into its log
1>2: write x = 5
1>3: write x = 5
2+>1: have it
1+: 2 of 3 have it, so it counts
1+>0: done
3~>1: have it (a bit later)
::

The slowest machine does not hold anybody up. And if the leader dies now, one of the others knows x = 5, and only such a machine can win the election.

## In daily life you ask a specialist
You do not build this yourself. You take a small, very reliable store that has the voting inside: **etcd** or **ZooKeeper**. Whoever writes the key first is the leader.

::seq The key /leader exists only once
Worker 1 | etcd | Worker 2
0>1: /leader = 1, if empty, for 10 s
2>1: /leader = 2, if empty, for 10 s
1+>0: yes, you are the leader
1=>2: no, 1 has it
2: watch the key
0>1: still here, 10 s more || again and again
0!: dies
1: 10 seconds are over, the key disappears
1>2: /leader is empty!
2>1: /leader = 2, if empty
1+>2: yes
::

The 10 seconds are a **lease**: the leadership ends by itself if the leader does not extend it. With the same trick you build a **distributed lock**: of many machines, only the one with the key may do a certain work.

::lanes Never two at the same time
x: 0, 5 s, 10 s, 15 s, 20 s, 25 s
lane Old leader :: 0-1 leads:ok; 1-2 cannot extend:warm; 2-5 has stopped:cool
lane New leader :: 0-2.5 must wait:cool; 2.5-5 leads:ok
mark 2: lease is over
::

### And a leader that was asleep?
It may wake up after its time and send one last write. So each new leader gets a higher number, and the storage refuses the smaller one. This number is called a **fencing token**.

::seq The late write is refused
Old leader (7) | Storage | New leader (8)
0: frozen for 40 seconds
2>1: write, my number is 8
1+>2: ok, I remember 8
0: wakes up
0>1: write, my number is 7
1=>0: 7 is smaller than 8. No
::

## What it costs
::bars One agreed write takes about
In one building | 1 ms | 1 | good
Three buildings in one city | 2 to 3 ms | 2.5 | good
Three continents | 100 to 200 ms | 150 | hot
::

So you use it for **small, important** things, not for all your data.

::stack Take it only where a mistake would be terrible
cols: Question | Agreement needed?
{hot} Who is the leader? | Yes. Two leaders would destroy data
{hot} Who holds the lock? | Yes
{hot} Which machine has which part of the data? | Yes
{good} How many likes has this photo? | No. A bit late or a bit wrong is fine
{good} Who is alive? | Mostly no. There are cheaper ways
::

> tip: What to say|"The leader is chosen with etcd or ZooKeeper. They need a majority, so with three machines one may die, and there are never two leaders." That is enough for most interviews.

## The official words
| They say | It means |
| **R + W > N** | Those who read and those who wrote share at least one copy |
| **Split brain** | Two who both think they lead |

!! With W + R larger than N, each read meets the newest write. My usual choice is N = 3, W = 2, R = 2.
!! A majority exists only once, so there are never two leaders. Three machines survive one failure, five survive two.
!! I do not build voting myself. I use etcd or ZooKeeper, with a lease that ends by itself.

?? N = 3, W = 2, R = 1. Do you always see the newest value?
No. 2 + 1 = 3 is not larger than 3. You may ask exactly the copy that missed the write.
?? Why three or five machines, and not four?
Four need three votes, so only one may die, the same as with three. The fourth brings nothing.
?? When does a change count in Raft?
When more than half of the machines have written it down.
?? What is a lease?
A leadership or a lock that ends by itself after some seconds, unless it is extended.
?? The old leader was frozen and wakes up. What stops its last write?
The storage has already seen a higher number (fencing token) and refuses the smaller one.
