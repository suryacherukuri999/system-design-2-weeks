title: Your turn: design WhatsApp
sum: One of the five most asked questions. People write to one person or to a group, with ticks, and nothing may get lost. 30 minutes, a sheet of paper, and a clock.
words: practice design whatsapp messenger telegram chat app exercise hints your turn
clock: 30
---
You have the five parts in your head. Now put them together under a clock, as in the real talk. Close the lessons of today before you start. It is fine if something is missing, that is what the paper is for.

> note: The question|"Design a chat like WhatsApp. People write to one person or to a group, and they see if a message has arrived."

::seq From outside
Anna | The app | Ben
0>1: "Lunch?"
1+>0: one tick
1>2: "Lunch?"
1+>0: two ticks
2>1: opens the chat
1+>0: blue ticks
::

## Your clock
::lanes 30 minutes
x: 0, 5, 10, 15, 20, 25, 30
lane Ask :: 0-0.8 4 min:cool
lane Numbers :: 0.8-1.4 3 min:cool
lane API and tables :: 1.4-2.2 4 min:cool
lane Drawing :: 2.2-3.8 8 min:ok
lane Go deep :: 3.8-6 11 min:hot
::

When it rings, take two more minutes for the finish: the weakest place, what you would watch, and what you would do next.

## If you ask, you get these answers
::stack The interviewer answers
cols: You ask | They answer
{plain} How many people? | 500 million a day, 100 million of them at the same moment
{plain} How much do they write? | About 40 messages each a day, about 100 bytes each
{plain} How large can a group be? | Up to 1,000 people
{plain} How quick? | Under half a second, if both are online
{plain} How long do we keep the messages? | For ever. People use several devices
{plain} Photos? | Yes, but say only where they go
{plain} Calls, stories, payment? | No
::

## Draw this, and fill the gaps
::flow Who holds the lines, who thinks, who knows where Ben is?
Anna:c@0,0 | ? (1):x@1,0 | App servers:hl@2,0 | ? (3):x@3,0
Ben:c@0,1 | ? (2):x@1,1 | ? (4):x@2,1 | ? (5):x@3,1
Anna <> ? (1): open line
Ben <> ? (2): open line
? (1) > App servers
App servers > ? (3): save
App servers > ? (4): where is Ben?
App servers > ? (2): for Ben
App servers ~> ? (5): Ben is away
::

## The heart of the question
::cells Ben was in a tunnel for two minutes. How does he get exactly what is missing?
row On the server: 54, 55, 56, 57, 58
row On Ben's phone: 54:ok, 55:ok, ?:gap, ?:gap, ?:gap
::

Which one number must his phone send? Who gives these numbers? And what if 56 comes twice?

## When the clock has rung
::steps You are good if you have this
Messages per second, open lines | and the number of chat servers
The open line, and the list | who is on which server
Save first, then the tick | and the reason for it
Numbers in each chat | "everything after 55"
Groups | stored once, sent to those who are online
::

!! I need open lines, because the server must speak first. So I count the lines before I count the requests.
!! Nothing gets lost: I save first, and after each break the phone says its last number.
!! I begin with two people, both online. Then one is offline. Then the group.

?? Hint 1: How many servers only for the lines?
100 million lines, about 100,000 on each server.
?? Hint 2: Which database?
Count the writes: 500 million × 40 / 100,000, and three times as much at the peak. Which questions are asked? Always "the newest of this chat".
?? Hint 3: Anna is on server 1, Ben on server 7. Who knows that?
A list that is asked at every message. It must be very quick, and it may be lost without harm.
?? Hint 4: Ben's phone is off. Who can wake it up?
Not we. Only Apple or Google have a line to a phone whose app is closed.
?? Hint 5: 500 people in the group. Do you save it 500 times?
Save it once. Then ask the list for all 500 names and send only to those who are there.
