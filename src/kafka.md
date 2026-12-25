title: Kafka: a log that everybody can read
sum: Messages are not taken away. They stay in a long list, and every reader has a bookmark. Partitions, groups and bookmarks, drawn one by one.
words: kafka topic partition offset consumer group rebalance commit lag acks isr replication event log stream
---
In a normal queue a message disappears once it has been handled. **Kafka** thinks differently: it is a **log**, the same idea as the diary of a database. New messages are written at the end, and nothing is taken away. Each reader has a bookmark that says how far it has read.

::cells One log, three readers, three bookmarks
row Log: m0, m1, m2, m3, m4, m5, m6, m7:new
ptr 2: statistics
ptr 5: email
ptr 7: warehouse
::

So readers do not disturb each other. And a new one can begin at the very start and read everything that ever happened.

> ex: A newspaper archive|A queue is a letterbox: you take the letter out, and it is gone. Kafka is the archive of a newspaper: everybody can come and read from any day on, and the papers stay.

## Topic and partitions
A **topic** is a log with a name, for example `orders`. One log on one machine would be too slow, so it is cut into **partitions**. Each one is its own small log. The number of a message in its partition is the **offset**.

::cells The topic orders with three partitions
row Partition 0: 0, 1, 2, 3, 4, 5:new
row Partition 1: 0, 1, 2, 3:new
row Partition 2: 0, 1, 2, 3, 4:new
::

Which partition does a message go to? The sender gives a **key**, and the hash of the key decides. You know this from the shards.

::flow The key decides
order 7 created:s@0,0
order 7 paid:s@0,1 | hash of the key:hl@1,1 | Partition 0:q@2,0
order 8 created:s@0,2 | Partition 2:q@2,2
order 7 created > hash of the key
order 7 paid > hash of the key
order 8 created > hash of the key
hash of the key > Partition 0: order 7
hash of the key > Partition 2: order 8
::

> warn: Order only inside one partition|Between two partitions nobody promises an order. So everything that must stay in order needs the same key: the number of the order, the user, the chat.

## Groups share the work
Several copies of the same program form a **group**. Kafka divides the partitions among them. Inside a group each partition has exactly one reader.

::flow Two groups. Each group gets everything
Partition 0:q@1,0 | Email 1:w@2,0
Partition 1:q@1,1 | Email 2:w@2,1
Partition 2:q@1,2
Statistics 1:w@0,1
Partition 0 > Email 1
Partition 1 > Email 2
Partition 2 > Email 2
Partition 0 ~> Statistics 1
Partition 1 ~> Statistics 1
Partition 2 ~> Statistics 1
::

So with three partitions a fourth member of a group has **nothing to do**. The number of partitions is the largest number of workers. Choose it with some air.

::flow Email 3 dies, and Email 2 takes over its partition
Partition 0:q@0,0 | Email 1:w@1,0
Partition 1:q@0,1 | Email 2:hl@1,1
Partition 2:q@0,2 | Email 3:x@1,2
Partition 0 > Email 1
Partition 1 > Email 2
Partition 2 => Email 2
::

## The bookmark
From time to time a reader writes down its place: "partition 0, up to 5". After a crash the next one goes on from there.

::cells Crash after 8, but only 5 was written down
row Partition 0: 3:ok, 4:ok, 5:ok, 6:warm, 7:warm, 8:warm, 9, 10
ptr 2: last written bookmark
brace 3-5: done, but done again after the crash
::

So messages 6 to 8 are handled twice. Remember this for the next lesson. The distance between the end of the log and the bookmark is the **lag**. If it grows, the readers are too slow.

## Can a message get lost?
Each partition has a leader and followers on other machines, as you know it from the database. The sender chooses how sure it wants to be:

::stack How long does the producer wait? (acks)
cols: Setting | Waits for | If the leader dies
{hot} **acks=0** | Nobody | Lost without a word
{eth} **acks=1** | The leader | The last messages may be lost
{good} **acks=all** | All followers that keep up (at least 2 copies) | Nothing is lost
::

Kafka keeps messages for some days, 7 is the usual setting, read or not.

## Kafka or a queue?
::stack Two different tools
cols: | Queue (RabbitMQ, SQS) | Kafka
{plain} After handling | The message is gone | The message stays
{plain} Several different readers | Each needs its own queue | Any number of groups
{plain} Read again from yesterday | No | Yes, put the bookmark back
{plain} Order | Mostly not guaranteed | Inside a partition
{plain} One slow message | Others overtake it | It holds up its partition
{good} Best for | Jobs: "do this once" | Events: "this has happened"
::

**How many partitions?** You expect 100 MB per second, and one reader manages 10 MB per second. So you need at least 10. Take 20.

## The official words
| They say | It means |
| **Consumer group, rebalance** | Readers who share the work, and sharing it anew |
| **ISR (in sync replicas), acks=all** | The copies that are up to date, and waiting for all of them |
| **Retention** | How long messages are kept, read or not |
| **Commit** | Noting how far you have read |

!! Kafka is a log. Messages stay, and each group has its own bookmark, so many readers can use the same stream.
!! The key decides the partition, and there is order only inside a partition. So the number of the order is a good key.
!! The number of partitions is the largest number of workers in a group. I watch the lag.

?? Three partitions and five members in one group. What happens?
Three work, two have nothing to do.
?? How do you make sure that "paid" never comes before "created" for one order?
The number of the order is the key. So both go into one partition, one behind the other.
?? A reader had a bug since yesterday. What can Kafka do that a normal queue cannot?
Repair the reader, put its bookmark back to yesterday, and read everything again.
?? What is lag?
How many messages a group is behind the end of the log.
?? When do you take a simple queue instead?
For jobs that are done once by anybody, such as "make this photo smaller".
