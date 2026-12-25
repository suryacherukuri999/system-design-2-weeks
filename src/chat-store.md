title: Chat 3: where the messages live
sum: 2 TB every day, and always the same three questions. The chat is the group, the number is the order, the month is the box. And how "3 unread" works without counting.
words: chat storage wide column cassandra partition key bucketing month messages unread count read position members photos end-to-end encryption delete for everyone retention
---
Twenty billion messages come in every day, and each one must be saved before its tick goes out. Which database can do that? Begin with the numbers, as always.

::steps One day of a very large chat
Messages | 500 million people × 40 | 20 billion
Per second | 20 billion / 100,000 | 200,000
At the peak | three times as much | 600,000
Space | 20 billion × 100 bytes | 2 TB a day
After one year | 2 TB × 365 days × 3 copies | 2.2 PB
::

::bars Writes per second
One SQL database | about 5,000 | 5000 |
This chat, at the peak | 600,000 | 600000 | hot
::

## Three questions, always the same
Now ask what is **read**. It is surprisingly little:

- the newest 50 messages of this chat,
- everything after number 55 in this chat,
- which of my chats have something new?

Nobody asks "all messages of all people with the word pizza". Endless writes and a few known questions: from [day 4](sql-or-nosql.html) you know the right family, a **wide column** database such as Cassandra. The chat is the group, the number is the order. (In the words of these databases: the chat is the **partition key**, the number is the **sort key**.)

::tables A whole chat lies on one machine, newest first
[messages] chat, number, from, text
7, 58, Anna, Lunch? !ok
7, 57, Anna, Hello! !ok
7, 56, Anna, Are you there? !ok
9, 1204, Cara, See you !cool
op chat 7 lies on machine C. Chat 9 lies on machine F
::

"The newest 50 of chat 7" is one jump to one place, and then 50 rows in a line.

## The group must not grow for ever
::stack Three ways to form the groups
cols: The group is | What happens
{hot} The day | All messages of today go to one machine. It burns, the others sleep
{eth} The chat | Better. But a busy group with 10,000 messages a day grows by 365 MB a year, for ever
{good} The chat and the month | Every month a new small group. Many call this **bucketing**
::

::cells Chat 7, cut into months
row Chat 7: February, March, April, May:ok
ptr 3: the newest messages. Only this group is read
::

If there are only 12 messages in May, the app goes on with April.

::ring The group "chat 7, May" lies on three machines
nodes: A@0, B@60, C@120, D@180, E@240, F@300
keys: chat 7@88>C
copy: C, D, E
::

This is the ring of day 5. Two of the three machines must say "saved" before Anna gets her tick. So one of them may die, and nothing is lost.

## "3 unread" without counting
Your app shows a small number at each chat. Does somebody count the unread messages? No. Two small tables know everything:

::tables The newest number minus my bookmark
[members] person, chat, read up to
Ben, 7, 55 !ok
Ben, 9, 1204
Ben, 12, 302
[chats] chat, newest number, text
7, 58, Lunch? !ok
9, 1204, See you
12, 310, Good night
op chat 7: 58 minus 55 = 3 unread
::

::seq Ben opens the app
Ben | App server | Database
0>1: I am back
1>2: the chats of Ben, and their newest numbers
2+>1: 7: 58, 9: 1204, 12: 310
1+>0: 3 new in chat 7, 8 new in chat 12
0>1: opens chat 7: everything after 55
1+>0: 56, 57, 58
::

Only the open chat is loaded. The other 200 chats show a number, and that is enough.

## Photos and voice messages
::flow The photo goes another way
Anna:c@0,0 | Chat servers:s@1,0 | Ben:c@2,0
File storage:st@1,1
Anna => File storage: 1. photo
Anna > Chat servers: 2. link
Chat servers > Ben: 3. link
Ben => File storage: 4. fetch
::

Anna's phone puts the photo directly into the file storage, with a signed link (day 6). The message itself holds only the address of the photo. So a message stays small, and a slow video never blocks the line.

## Keep, or throw away?
Ask this in the interview. The two answers lead to two different systems.

::stack How long do the messages stay on our servers?
cols: | For ever | Until they are delivered
{plain} Works like this | Slack, Telegram | WhatsApp, at most about 30 days
{plain} A new phone | The whole history is there | Needs a backup
{plain} Space | 2 TB more every day | Small, and it stays small
{good} Good for | Work, search, several devices | Privacy, low cost
::

## Nobody else may read it
::seq End-to-end encryption
Anna | Our servers | Ben
2>1: my public key, for everybody
1>0: the public key of Ben
0: locks "Lunch?" with it
0>1: x8k2q0...
1: saves it, but cannot read it
1>2: x8k2q0...
2+: opens it with his private key
::

You know the two keys from HTTPS on [day 2](https.html). Here the lock closes on one **phone** and opens on the other one. Our servers only carry closed envelopes. The price: we cannot search in the messages, and the push message can only say "you have a new message".

## "Delete for everybody"
Nobody walks through all phones to cut out message 58. A new message says it:

::cells Deleting is also a message
row Chat 7: 57:ok, 58:dim, 59:ok, 60:ok, delete 58:hot
note: Each phone that gets number 61 hides number 58. Also a phone that was off
::

On our side the text of 58 is emptied, and its row stays as a small mark.

## The official words
| They say | It means |
| **Partition key, clustering key** | Which chat, and the order in it |
| **Wide column store (Cassandra)** | Good for very many writes, sorted by time |
| **Sequence number** | A counter in each chat |
| **Retention** | How long messages are kept |
| **Hot partition** | One chat with far too much in it |

!! The chat and the month say which machine, the number in the chat says the order. So one read touches one group.
!! Unread messages are never counted. It is the newest number minus the number that Ben has read.
!! Photos go directly into the file storage. The message holds only a link.

?? Why is a normal SQL database not enough here?
It writes about 5,000 rows per second. We need 600,000 at the peak.
?? Why is the day a bad group?
Everything written today would go to one machine.
?? What is bucketing?
Adding something like the month to the group, so that no group grows for ever.
?? How do you know that Ben has 3 unread messages?
The newest number of the chat is 58, his bookmark is 55. The difference is 3.
?? What do we lose with end-to-end encryption?
Our servers cannot read the messages. So no search on the server, and no text in the push message.
