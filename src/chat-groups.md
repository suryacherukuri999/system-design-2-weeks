title: Chat 4: groups and channels
sum: One message for 20 people, for 500, for 100,000. What is stored once, what is sent many times, and how a group knows who has read it.
words: group chat fan-out members copy store once large groups channel broadcast read receipts per server delivery queue workers muted mentions
---
Anna writes "Party on Friday!" into a group with 500 people. One message comes in, 499 must go out. You know this from the news feed on [day 6](fan-out.html): it is a **fan-out**. And the same question comes back: do we do the work when somebody writes, or when somebody reads?

::stack One message in a group of 500
cols: | A copy into everybody's box | Stored once
{plain} Writing | 500 writes | 1 write
{plain} Reading | Very simple: all my news is in my box | A look into each of my chats
{plain} Anna deletes it | Change 500 copies | Change 1
{good} Good for | Small groups, and chats that keep nothing | Large groups, and chats that keep everything
::

> ex: The house with 500 flats|You can put a paper into each of the 500 letter boxes. Or you hang one paper at the front door. For four flats the letter boxes are nicer. For 500 you take the front door.

Both ways are right, and you should name both. We take **stored once** for all chats. Then we have a single way for two people and for a thousand.

## Stored once, but sent to everybody
::flow One message, 500 people
Anna:c@0,0 | App servers:s@1,0 | Messages, once:db@2,0
Queue:q@1,1 | Workers:w@2,1 | 390 online:ok@3,1
Who is where?:cache@2,2 | 110 offline, push:x@3,2
Anna > App servers
App servers > Messages, once
App servers > Queue
Queue > Workers
Workers > Who is where?
Workers +> 390 online
Workers ~> 110 offline, push
::

Anna waits only for the saving. The rest happens behind her back: a worker takes the message, asks the list for all 500 names **in one question**, and sends 390 small messages. For the others there is a push message, or nothing at all if they have muted the group.

How much work is that for the whole system?

::steps Groups make the sending large, not the saving
Saved per second | all messages | 200,000
One of four goes into a group, say with 20 people | 50,000 × 19 | about 1 million
The others go to one person | 150,000 × 1 | 150,000
Sent per second | together | about 1.1 million
For each chat server | 1.1 million / 1,000 servers | 1,100
::

1,100 small messages per second for one server: that is easy.

## A channel with 100,000 people
Now the list becomes bad. A hundred thousand looks for one message, and perhaps 60,000 of these people are online. But we have only 1,000 chat servers. So we do not ask "where is each person?". Each chat server says: "I have people of this channel."

::flow One message for each server, not for each person
Message:p@0,1 | Channel 88:q@1,1
Chat server 1:s@2,0
Chat server 2:s@2,1 | its own 60 people:c@3,1
Chat server 1,000:s@2,2
Message > Channel 88
Channel 88 > Chat server 1
Channel 88 > Chat server 2
Channel 88 > Chat server 1,000
Chat server 2 +> its own 60 people
::

::bars One message: how many go through our own network?
One for each person online | 60,000 | 60000 | hot
One for each chat server | 1,000 | 1000 | good
::

Who is offline gets nothing now. The app fetches the news of the channel when it is opened, with the bookmark, as always. So the work happens when somebody reads. Do you see it? This is again push for the small ones and pull for the stars.

## Who has read it?
A bad idea: for each message and each person one small note "read". Count it for a group with 500 people and 1,000 messages:

::bars How many notes?
One for each message and person | 500,000 | 500000 | hot
One number for each person | 500 | 500 | good
::

We have this number already. It is the bookmark "read up to" from the last lesson.

::tables Who has read message 58? Everybody with 58 or more
[members of chat 7] person, read up to
Anna, 60 !ok
Ben, 58 !ok
Cara, 55 !hot
op two of three have read it
::

The ticks of a group become blue when the **smallest** of these numbers has reached 58. For a channel with 100,000 people nobody wants to see a list of names. There one counter is enough: "seen by 43,000".

## People come and go
Cara came into the group at message 40 and left after 57. She may see what lies between, and nothing else.

::cells What may Cara see?
row Chat 7: 38:dim, 39:dim, 40:ok, ...:ok, 57:ok, 58:dim, 59:dim
ptr 2: came
ptr 4: left
::

So the table of the members holds two more numbers for each person, "from" and "until". And before each message we look into the same table: is Anna a member, may she write here? This is asked so often that it lies in the cache.

::stack Three sizes, three ways
cols: | Send | Offline people | Ticks
{good} **2 people** | Look into the list, one message | Push | Exact
{tcp} **Up to about 1,000** | Queue, one look for all, one message each | Push, if not muted | From the bookmarks
{ip} **100,000 and more** | A channel, one message for each chat server | They fetch it when they open the app | Only a counter
::

## The official words
| They say | It means |
| **Write amplification** | One message becomes very many writes |
| **Read receipt** | Who has read it |
| **Mention** | Somebody is called by name |

!! I store a group message once and send it to those who are online. The others fetch it with their bookmark.
!! For very large channels I send one message to each chat server, not to each person.
!! "Read by whom" needs no extra notes. Each member has one number: read up to.

?? What speaks for a copy in everybody's box?
Reading is very simple, and a chat that keeps nothing can throw the copy away after delivery. Good for small groups.
?? Why does Anna not wait until all 500 have the message?
The saving is enough for her tick. The sending goes through a queue.
?? 60,000 people of a channel are online, on 1,000 chat servers. How many messages go through our network?
1,000. Each chat server passes it on to its own people.
?? How do you find out who has read message 58?
Everybody whose number "read up to" is 58 or more.
?? Somebody joins a group today. What do they see?
Only messages from the number at which they came. This number stands in the table of the members.
