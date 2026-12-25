title: Chat 1: an open line to every phone
sum: Each phone keeps one line open. A list knows which server holds the line of Ben. And then the accidents: a server dies, and 100,000 phones come back in the same second.
words: chat server websocket connection persistent connection who is where routing reconnect storm new version long lived
---
Anna writes "Lunch?" to Ben. Her phone gives the message to a server, that is easy. But now the server must speak to Ben's phone, and Ben's phone has not asked for anything. On [day 3](live-updates.html) you saw the way out: the phone keeps a line open, a **WebSocket**. Today we do this for a hundred million phones.

::flow One problem, two halves
Anna:c@0,0 | App servers:s@1,0 | Which server has Ben?:hl@2,0
Ben:c@0,1 | Chat server 7:s@2,1
Anna > App servers
App servers > Which server has Ben?
Which server has Ben? > Chat server 7: half 2
Chat server 7 => Ben: half 1
::

1. **Half 1:** how does a phone stay in contact with a server?
2. **Half 2:** which of a thousand servers holds the line of Ben?

Many people speak only about the first half. The second one is the more interesting one.

> ex: The front desk of a very large hotel|Somebody calls for Ben. The person at the desk does not ring in all 1,000 rooms. There is a list on the table: "Ben, room 712". Whenever a guest comes or leaves, the list is changed.

## Half 1: one open line for each phone
Why does the phone not simply ask every few seconds? Count it:

::bars 100 million phones: requests per second
Each phone asks every 5 seconds | 20 million | 20000000 | hot
Real messages of all people | 200,000 | 200000 | good
::

99 of 100 answers would be "nothing new". So each phone opens one line and keeps it (a **persistent connection**). A server that holds such lines is called a **chat server** here.

::steps How many chat servers?
Phones with an open line, at the same moment | given | 100 million
Lines on one server | a quiet line needs a little memory and hardly any work | 100,000
Chat servers | 100 million / 100,000 | 1,000
With air for bad days | about a third more | 1,300
::

> tip: Why not a million lines on one machine?|With much care this is possible. But if that machine dies, a million phones come back at once. Smaller servers make smaller storms.

## Chat servers hold, app servers think
A normal app server may be stopped at any time, because it remembers nothing. A chat server is different: stop it, and 100,000 lines break. So we give it as little work as possible.

::flow The chat servers only hold lines
Anna:c@0,0 | Chat server 1:s@1,0 | App servers:hl@2,0 | Database:db@3,0
Ben:c@0,1 | Chat server 7:s@1,1
Anna <> Chat server 1
Ben <> Chat server 7
Chat server 1 > App servers: from Anna
App servers > Database: save first
App servers > Chat server 7: for Ben
::

The chat server is a small program that changes perhaps twice a year. The app servers with all the rules change every week, and no line breaks.

## Half 2: where is Ben?
### Way A: a list
::seq Look into the list
Chat server 7 | Who is where? (Redis) | App server
0>1: Ben is with me
wait 1: later a message for Ben comes
2>1: where is Ben?
1+>2: on chat server 7
2>0: "Lunch?" for Ben
::

What if a chat server dies? It can no longer take its people off the list. So each chat server gives a **sign of life** every 5 seconds (you know this from day 5). If the signs stop, everything the list says about this server is worth nothing.

::tables The list, and the servers behind it
[who is where] person, chat server
Anna, 1 !ok
Ben, 7 !ok
Cara, 9 !hot
[chat servers] server, last sign of life
1, 2 seconds ago !ok
7, 4 seconds ago !ok
9, 31 seconds ago !hot
op no sign for 15 seconds: Cara is not on 9 any more
::

### Way B: a channel
When Ben connects, his chat server starts to **listen** to the channel "ben". Whoever sends does not need to know where he is.

::flow Everybody who listens gets it
App server 1:s@0,0 | Channel ben:q@1,0 | Chat server 7:s@2,0
App server 2:s@0,1 | Channel match 88:q@1,1 | Chat server 1:s@2,1
Chat server 3:s@2,2
App server 1 > Channel ben
Channel ben > Chat server 7
App server 2 > Channel match 88
Channel match 88 > Chat server 1
Channel match 88 > Chat server 3
::

::stack Which one?
cols: | The list | The channel
{plain} Must the sender know the server? | Yes, it looks it up | No
{plain} 100,000 people want the same message | 100,000 looks into the list | One message into one channel
{plain} Nobody is there | The list says so | The message is gone, nobody notices
{good} Take it for | Chats between people | Football scores, live comments, very large groups
::

## The line breaks. It always breaks some day
::steps What a good app does
Notice it | no pong for 30 seconds: the line is dead, even if it looks open
Wait a moment | 1, 2, 4, 8 seconds, and a bit of chance
Open a new line | perhaps to another server. Show the login again
Say where you were | "In chat 7 I have everything up to 55"
Get what is missing | from the database, then go on live
::

The "bit of chance" is not a small thing. A chat server with 100,000 lines dies. If all phones come back in the same second, the next servers fall over too. This is a **reconnect storm**.

::plot 100,000 phones come back
x: seconds after the crash
y: thousand new lines per second
xt: 0, 5, 10, 15, 20
yt: 0, 50, 100
line [hot]: 0 0, 0.3 100, 1 100, 1.3 0
line [good]: 0 5, 20 5, 20 0
mark 1 100 r: all in the same second
mark 10 5 a: each phone waits a random time, up to 20 seconds
::

A new line costs much more than an open one: the lock of TLS, the login, and the question "what have I missed?"

## A new version of the chat server
Here **we** break the lines ourselves. So we do it slowly, server by server:

::lanes One server gets the new version
x: 0, 5, 10, 15, 20 min
lane Chat server 7 :: 0-2 sends its phones away, slowly:warm; 2-2.7 new version:cool; 2.7-4 takes new lines:ok
lane The others :: 0-4 take the phones of server 7:ok
::

One more thing is different here. With normal requests the load balancer chooses a server at **every request**. Here it chooses only **once**, and then the line stays for hours. So a new server is nearly empty for a long time, and the best rule is "the server with the fewest open lines".

## The official words
| They say | It means |
| **WebSocket gateway** | The servers that only hold the open lines |
| **Session registry** | The list of who hangs on which server |
| **Pub/sub** | Servers tell each other what came in |
| **Sticky session** | The line stays with one server |

!! There are two halves: the open line between phone and server, and finding the server that holds the line.
!! Chat servers only hold lines. A list in Redis says who is on which server, and each server gives a sign of life.
!! After a crash the phones wait a random time before they come back, so that one dead server does not pull down the next one.

?? Why does the phone not ask every five seconds?
100 million phones would make 20 million requests per second, and 99 of 100 answers would be "nothing new".
?? How many chat servers for 100 million open lines?
About 1,000 with 100,000 lines each. With some air 1,300.
?? Why are the chat servers separated from the app servers?
Each restart breaks 100,000 lines. So the program that holds the lines should hardly ever change.
?? When do you take a channel instead of the list?
When very many people want the same message, for example a live match.
?? Chat server 9 dies. What is wrong in the list, and how is it noticed?
All its people still stand there. Its signs of life stop, so nobody believes these lines any more.
