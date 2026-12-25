title: Live comments: few write, millions read
sum: A football final with 5 million viewers, and everybody writes. It looks like a chat, and it needs a completely different idea. Designed together, step by step.
words: live comments design facebook live youtube live twitch chat hearts viewers sampling thinning subscribe then fetch
---
This is the small sister of the chat question. We design it together. At each "Stop" put your finger on the text, think for a moment, and say your answer before you read on.

> note: The question|"Design the comments beside a live video. People write while they watch, and all others see it at once."

::stack What we agree on
cols: What it must do | How well
{plain} Write a comment | Everybody sees it after about one second
{plain} See the comments of the others | 5 million viewers on one video
{plain} Tap on the heart | Everybody sees how the number grows
{plain} Somebody comes later | Sees the last 50 comments
::

## The number that changes everything
::steps The final
Viewers | on one single video | 5 million
Comments per second | | 2,000
Everything to everybody | 2,000 × 5 million | 10 billion messages per second
::

> tip: Stop|Ten billion per second. Which way out do you see? Think of the person who reads.

**Nobody can read 2,000 comments per second.** A person can read about three. So we save all of them, but we **show** only a few. Taking a few out of many is called **sampling**. That is the key to this question.

::stack How many come, and what does each viewer see?
cols: Comments per second | What we do
{good} Up to 5 | Show all of them
{tcp} Up to 100 | Each viewer gets a different selection
{hot} 2,000 | Choose three: friends, the same language, good ones. Leave out the rest
::

One exception: your **own** comment always appears at once on your screen. Otherwise you think it was lost, and write it again.

## From one comment to 5 million screens
The viewers mostly listen. So SSE is enough, the pipe from the server (day 3). Writing a comment is a normal POST. One line server holds 100,000 pipes, so we need 50 of them.

> tip: Stop|One comment is saved. How does it get to 50 servers, and who tells the 5 million phones?

::flow Two stages
Ben writes:c@0,1 | App servers:s@1,1 | Channel video 7:q@2,1
Comments:db@1,2
Line server 1:s@3,0 | Line server 2:s@3,1 | Line server 50:s@3,2
Ben writes > App servers
App servers > Comments: save
App servers > Channel video 7
Channel video 7 > Line server 1
Channel video 7 > Line server 2
Channel video 7 > Line server 50
::

The channel gives **one** message to each of the 50 servers. Each server passes it on to its own 100,000 viewers. You know this idea from the large groups.

::seq The server collects for a second, then it chooses
Channel | Line server | Anna
0>1: 2,000 comments in one second
1: chooses for Anna: 1 friend, 2 good ones
1+>2: 3 comments in one package
wait 1: one second
0>1: 1,950 comments
1+>2: 3 comments in one package
::

2,000 small texts a second for a server, that is little. And each viewer gets one small package a second.

## Hearts
After a goal a million people tap on the heart within a minute.

> tip: Stop|A million rows in the database? What do the viewers really need to know?

Nobody needs to know **who** it was. Only the sum counts. So every line server adds up its own taps and reports one number per second:

::flow Add up at each stage
1 million taps:c@0,0 | 50 line servers:s@1,0 | 50 sums a second:p@2,0 | Counter of video 7:hl@3,0
All phones:c@0,1 | 50 line servers#2:s@1,1
1 million taps > 50 line servers
50 line servers > 50 sums a second
50 sums a second > Counter of video 7
Counter of video 7 > 50 line servers#2: the new sum
50 line servers#2 > All phones
::

::bars Messages for the counter, per second
Each tap alone | 17,000 | 17000 | hot
One sum from each server | 50 | 50 | good
::

The hearts that fly over the screen are drawn by the phone itself, as many as fit. The number of viewers works in the same way: every server says every 5 seconds how many pipes it holds.

## Somebody comes later
Cara opens the video in minute 34. She wants the last 50 comments **and** the new ones.

::seq First sign up, then fetch the old ones
Cara | Line server | Comments
0>1: video 7, please
1: notes: Cara wants the new ones from now on
0>2: the last 50
2+>0: 8763 to 8812
1>0: 8812 || comes twice
0: I have 8812 already, away with it
1+>0: 8813
::

> warn: The order matters|If she first fetched and then signed up, everything written between the two steps would be missing. This way round something may come twice, and doubles are easy to see by the number.

## Kick-off
::plot The match begins at 20:00
x: time
y: new pipes per second
xt: 0=19:55, 5=20:00, 10=20:05
yt: 0, 20000, 40000
line [hot]: 0 500, 3 3000, 4.4 24000, 5 40000, 5.6 20000, 7 3500, 10 800
::

A new pipe costs much more than an open one. So the servers must stand there **before** the match, not when it gets hot. The last 50 comments of a large video lie in the memory of each line server, so that 5 million people do not ask the database.

::stack Chat and live comments, side by side
cols: | Chat | Live comments
{plain} Who writes to whom | 2 to 1,000 people | Some thousands to millions
{plain} The way to the reader | The list: where is Ben? | A channel for each video
{plain} Is a message allowed to be lost? | Never | Yes, nobody can read them all
{plain} The line | WebSocket, both directions | SSE is enough
{good} The hard part | Nothing lost, right order | The mass of readers
::

## The official words
| They say | It means |
| **SSE (server sent events)** | A line on which only the server speaks |
| **Fan out** | One comment goes to all who watch |
| **Batching** | Many reactions in one message |

!! Nobody can read 2,000 comments per second. So I save all and show each viewer about three.
!! One comment goes to 50 servers, and each server passes it on to its own viewers. Two stages.
!! First sign up for the new ones, then load the old ones. So there is no gap.

?? What is the great difference from a chat?
Few write and millions read, and a single comment may be left out. In a chat each message must arrive.
?? Why is SSE enough here?
The viewer mostly only listens. A comment of their own is a normal POST.
?? How do you count a million hearts per minute?
Each line server adds up its own taps and reports one sum per second.
?? Why first sign up and then load the old comments?
Otherwise the comments between the two steps would be missing. Doubles are easy to notice by their number.
?? What must be ready before the match begins?
Enough line servers, and the last comments in their memory. New pipes are expensive, and they all come in the same minutes.
