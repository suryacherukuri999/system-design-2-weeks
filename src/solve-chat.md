title: Solution: WhatsApp
sum: The full answer in six steps: 1,000 servers for the lines, a list that knows where Ben is, one counter for each chat, groups, the green dot, and what happens on New Year's Eve.
words: whatsapp solution messenger telegram chat app design answer
---
## 1. Ask (4 minutes)
"Two people write to each other, or a group. They see if a message was saved, has arrived, and was read. I keep all messages, so that several devices show the same. Photos only in one sentence. Calls and stories I leave out. The most important thing: nothing gets lost, and the order is right. Is that fine?"

::stack What we agreed on
cols: What it must do | How well
{plain} Messages between two people | Under half a second, never lost, never twice
{plain} Groups | Up to 1,000 people
{plain} One tick, two ticks, blue ticks | Also when the other phone is off
{plain} See who is online | May be a minute old
::

## 2. Rough numbers (3 minutes)
::steps Writing, and open lines
Messages | 500 million × 40 = 20 billion a day | 200,000 per second
At the peak | three times as much | 600,000 per second
Space | 20 billion × 100 bytes | 2 TB a day
Open lines | 100 million at the same moment |
Chat servers | 100 million / 100,000 | 1,000, with air 1,300
::

"Two things follow. The database must take 600,000 writes per second, so one SQL database is not enough. And I need a thousand servers only to hold lines."

## 3. API and data (4 minutes)
"This is not a normal API with requests. It is one open line, a WebSocket, and small messages on it in both directions."

::note What travels on the line
send { chat: 7, own: "a1", text: "Lunch?" } || from Anna. a1 is the number of her phone
saved { own: "a1", number: 58 } || the answer, one tick
new { chat: 7, number: 58, from: "Anna", text } || to Ben
got { chat: 7, number: 58 } || from Ben, two ticks
after { chat: 7, number: 55 } || after a break: what have I missed?
::

::tables Three tables
[messages] chat and month, number, from, text
7 / May, 58, Anna, Lunch? !ok
7 / May, 57, Anna, Hello!
[members] person, chat, read up to
Ben, 7, 55
Anna, 7, 58
[chats] chat, newest number
7, 58
::

"The messages go into a wide column database. The group is the chat with the month, the order is the number. Nearly every question is: the newest of this chat."

## 4. The drawing (8 minutes)
::flow Chat servers hold the lines, app servers think
Anna:c@0,0 | Chat server 1:s@1,0 | App servers:hl@2,0 | Messages:db@3,0
Ben:c@0,1 | Chat server 7:s@1,1 | Who is where?:cache@2,1 | Queue:q@3,1
Workers:w@3,2 | Apple, Google:s@2,2
Anna <> Chat server 1
Ben <> Chat server 7
Chat server 1 > App servers
App servers > Messages: 1. save
App servers > Who is where?: 2. where?
App servers > Chat server 7: 3. for Ben
App servers > Queue: groups, push
Queue > Workers
Workers > Apple, Google
::

"I go through it with one message."

::seq Anna writes to Ben, both are online
Anna | Chat server 1 | App server | Chat server 7 | Ben
0>1: a1 "Lunch?"
1>2: a1 "Lunch?"
2: number 58, saves it
2+>0: one tick
2: Ben is on 7
2>3: 58 for Ben
3>4: 58 "Lunch?"
4+>2: got 58
2+>0: two ticks
::

"The chat servers know nothing but their lines. So I change them rarely, because every restart breaks 100,000 lines."

## 5. Go deep (11 minutes)
### Nothing lost, nothing twice, the right order
"Three numbers do it. **a1** comes from Anna's phone: if the tick gets lost, she sends a1 again, and I see that I have it. **58** comes from a counter for each chat, so everybody sees the same order. And Ben's phone remembers its last number."

::cells After every break Ben says "55"
row Chat 7: 54:ok, 55:ok, 56:new, 57:new, 58:new
ptr 1: his last number
brace 2-4: he gets these
::

### Ben is away
"The list says he is nowhere. The message is saved, that is enough. A small push message goes out over Apple or Google. When Ben opens the app, he says his last number for each chat that has something new."

### Groups
::flow Stored once, sent to those who are there
App servers:s@0,0 | Queue:q@1,0 | Workers:w@2,0 | 390 online:ok@3,0
Messages, once:db@0,1 | Who is where?:cache@2,1 | 110 offline, push:x@3,1
App servers > Messages, once
App servers > Queue
Queue > Workers
Workers > Who is where?
Workers +> 390 online
Workers ~> 110 offline, push
::

"One write, not 500. The worker asks the list for all names in one question. If groups could have 100,000 people, I would send one message to each chat server, and the server passes it on to its own people."

### The green dot
"Each phone gives its chat server a sign of life every 30 seconds. The list in Redis changes only when somebody comes or leaves. And I tell only those who have the chat with Ben open."

### When something breaks
::stack Four bad days
cols: What happens | What we do
{plain} A chat server dies | 100,000 phones wait a random time, connect to other servers, and say their last numbers
{plain} The list in Redis is gone | The chat servers know their people. They write the list again within a minute
{plain} A machine of the database dies | Two of three copies are enough, nobody notices
{plain} New Year's Eve, ten times as many | The saving has priority. Ticks, the green dot and "is typing" may be late or switched off
::

## 6. Finish (2 minutes)
1. "The weakest point is the coming back after a crash. I would test it: switch off one chat server on a quiet morning, and look."
2. "I watch the time from the message to the second tick, at p99, and the number of open lines on each server."
3. "With more time I would talk about encryption from phone to phone, and about several regions: Ben is connected near his home, and only the messages cross the ocean."

## Compare with your sheet
::stack One point for each line
cols: Did you have it? | Why it matters
{good} The number of open lines, 1,000 servers | The special thing about a chat
{good} A list that says who is where | The question every interviewer asks
{good} Save first, then the tick | The promise of the whole system
{good} A counter for each chat, "after 55" | Solves loss, order and doubles in one go
{good} Groups stored once | 1 write instead of 500
::

## The official words
| They say | It means |
| **End to end encryption** | Only the two phones can read it |
| **Session registry** | The list of who hangs on which server |
| **Sequence number** | A counter in each chat |
| **Offline sync** | What waits for a phone that was off |
| **Presence** | Who is online now |

!! A chat is two systems: servers that hold lines, and servers that think.
!! The message is safe before Anna sees a tick. Everything after that can be repeated.
!! Each chat has its own numbers. So a phone needs only one sentence after a break: "everything after 55".

?? Why not SQL for the messages?
600,000 writes per second at the peak, no joins, and always the same question: the newest of this chat.
?? What is in the list "who is where", and what if it is lost?
For each person the number of the chat server. If it is lost, the chat servers write it again. No message is lost.
?? How does a phone get what it missed?
It says its last number, and gets everything after it.
?? A group has 500 people. How many times is the message saved, and how often sent?
Saved once. Sent to those who are online, for example 390 times.
?? What do you switch off first on New Year's Eve?
"Is typing" and the green dot. Saving messages comes last of all.
