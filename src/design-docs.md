title: Design Google Docs together
sum: Ten people type in the same text at the same moment, and in the end all have exactly the same text. The question that sounds impossible, step by step, with stops.
words: google docs collaborative editing operational transformation ot crdt snapshot operation log offline real time design
---
> note: The question|"Design an editor in which several people write in the same document at the same time. Everybody sees at once what the others type."

## 1. Ask
> tip: Stop|How many people write in **one** document? How quickly must they see each other? What may never happen?

::stack Agree on this
cols: What it does | How well
{plain} Several people write in the same document | The others see it within 200 ms
{hot} In the end everybody has **the same text** | Always. Nothing that was typed gets lost
{plain} See the cursors of the others | May be missed now and then
{plain} Old versions, typing without a network | Yes, both
{plain} Writers in one document | At most 100. In most documents only one or two
::

## 2. Rough numbers
::steps Many documents, few people in each
Open documents at the same time | 10 million | with 2 people each
Changes | each person sends about one per second | 20 million per second in the world
Per document | 2 people | 2 per second
One document server | 10,000 open documents | 1,000 servers
::

The numbers say something good: **each document is a small world of its own.** So the shard is the document. All the difficulty lies inside one document.

## 3. The heart: two people, one text
> tip: Stop|The text is CAT. Anna puts an S in front, and Ben puts an S at the end, at the same moment. Each one sends "S at place ...". What goes wrong?

::cells Both send only their change, with a position
row Start: C, A, T
row Anna: S:new, C, A, T
row Ben: C, A, T, S:cool
note: Anna: put "S" at place 0. Ben: put "S" at place 3
::

On the screen of Anna the text is already SCAT. Now the message of Ben arrives: "put S at place 3". But place 3 is no longer the end!

::cells The naive way: two different texts
row Anna has: S, C, A, S:hot, T
row Ben has: S, C, A, T, S:ok
note: Anna reads SCAST, Ben reads SCATS
::

Two people, two different texts. This may never happen. You cannot lock the document either, because then only one person could type. There are two good ways out.

### Way 1: move the place (OT)
Before I use your change, I look at what has happened **since then**. Anna has put one letter in front, so the 3 of Ben becomes a 4.

::flow The position is corrected
Ben, place 3:s@0,0 | Anna added 1 before it:hl@1,0 | Ben, place 4:ok@2,0
Ben, place 3 > Anna added 1 before it
Anna added 1 before it > Ben, place 4
::

One server brings all changes into **one order** and gives them numbers. This is called **operational transformation**, and Google Docs works like this.

::seq The server decides about the order
Anna | Document server | Ben
0>1: based on 5: S at place 0
2>1: based on 5: S at place 3
1: Anna came first, so hers is number 6
1: Ben's place 3 becomes 4. Number 7
1>0: OK, 6
1>2: number 6: S at place 0
1>0: number 7: S at place 4
1>2: OK, 7
---+ both have SCATS
::

And typing still feels normal, because everybody sees the **own** letters at once, without waiting.

### Way 2: every letter has a name (CRDT)
Do not talk about places at all. Each letter gets a name that never changes. "Put S after the letter a3" is always right, whatever the others did.

::cells Both changes, in any order, give the same
row Letter: S:new, C, A, T, S:cool
row Name: an1:new, a1, a2, a3, be1:cool
note: names made by Anna begin with an, those by Ben with be
::

::stack The two ways
cols: | OT | CRDT
{plain} The idea | Correct the place | Every letter has a name
{plain} Needs a server that decides the order | Yes | No
{plain} A long time without network | Difficult | Its strength
{good} Known from | Google Docs | Many newer editors (Yjs, Automerge)
::

In the interview take one: "One server per document puts the changes into order, and OT corrects the places. If work without a network were very important, I would take a CRDT."

## 4. The drawing
> tip: Stop|All writers of one document must meet at the same server. Why? And what is stored: the text, or the changes?

::flow All writers of one document meet at the same server
Anna:c@0,0 | Document server 7:hl@1,1 | Diary of changes:db@2,0
Ben:c@0,1 | Snapshots:st@2,1
Cara:c@0,2 | Who is where?:cache@2,2
Anna <> Document server 7
Ben <> Document server 7
Cara <> Document server 7
Document server 7 > Diary of changes: each change
Document server 7 > Snapshots: now and then
Document server 7 > Who is where?
::

The lines are open lines (WebSocket) as in the chat. A door in front knows which server has which document: the ring from day 5, or a small table.

## 5. Go deep
### Saving
Do not write the whole text after each letter. Write only the change into a **diary** (you know this word from day 9). After a year it has a million lines, and opening would take minutes. So from time to time write down the whole text, a **snapshot**.

::cells Opening: the last snapshot, then the few changes after it
row Diary: 1:dim, 2:dim, ...:dim, 5000:ok, 5001:cool, 5002:cool
brace 3: snapshot: whole text
brace 4-5: only replay these
::

And the old versions come for nothing: take the snapshot from before Tuesday, and replay the diary up to Tuesday, 3 PM.

### The server of the document dies
A change is written into the diary **before** the server says OK. So another server can take over: read the snapshot, replay the few changes, go on. Only one server may own a document at a time, otherwise there would be two orders. That is a **lease** in etcd (day 5).

### Anna was in a tunnel
::seq Anna was in a tunnel
Anna | Document server
0x>1: S at place 9
0: goes on typing, keeps a list
wait 0: back again
0>1: my last number is 8, and here are my 5 changes
1>0: you missed 9 to 12
0: corrects places
1: corrects places
---+ both the same again
::

Each change has its own number, so a repeat does no harm.

### The coloured cursors
Where is the cursor of Ben? This changes all the time and is worthless after five seconds. So it is never saved. It only passes through the memory of the server, like "is typing" in the chat.

### When something breaks
::stack Three bad days
cols: What happens | What we do
{plain} 500 people open one document | Most only read. They get the changes from line servers, as with the live comments
{plain} Two servers think that they own document 42 | The lease ends, and the diary refuses the lower number
{plain} Somebody deletes everything | Take the old version from the diary
::

## 6. Finish
Three sentences: "The weakest point is a document with very many writers, so I limit them to 100. I watch how long a change needs from one screen to the other. With more time I would talk about comments, rights and pictures inside the text."

## The official words
| They say | It means |
| **Operation log, snapshot** | All the changes, and the text at one moment |
| **Presence (cursor)** | Where the others are in the text |
| **Offline editing** | Changes wait on the device and are sent later |

!! Everybody types on their own screen at once and sends only the change. One server per document puts all changes into one order.
!! OT corrects the place when something has happened in between. A CRDT gives each letter a name instead.
!! I store changes in a diary and now and then a snapshot. So old versions come for nothing.

?? Why is "put S at place 3" dangerous?
Somebody else may have put something in front of it in the meantime. Then place 3 is somewhere else.
?? What does OT do about it?
It moves the place by what has happened since then.
?? Why must all writers of one document meet at the same server?
One place has to decide about the order.
?? What do you store, and how do you open an old document quickly?
A diary of changes, and snapshots. Take the last snapshot and replay the few changes after it.
?? Why is the cursor of Ben not saved?
It changes all the time and is worthless a moment later.
