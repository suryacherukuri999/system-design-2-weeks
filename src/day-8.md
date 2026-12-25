title: Day 8: today's plan
sum: Week 2 begins. From today each day has one or two of the famous questions. The first one is a chat like WhatsApp, with open lines, ticks, groups, and the green dot.
words: plan day 8 timetable schedule warm up quick questions week 2
---
Welcome to the second week. You know all the boxes now. From today you learn to build with them, one famous question after another. Each day brings the special ideas for its questions, then you design alone, then you see a full solution.

::cells Where you are
row Week 1: 1:ok, 2:ok, 3:ok, 4:ok, 5:ok, 6:ok, 7:ok
row Week 2: 8:hot, 9, 10, 11, 12, 13, 14
::

A chat is different from everything before. Until now a user asked, and the server answered. In a chat the server must speak **first**.

::stack Six questions, six lessons
cols: The question | The lesson
{tcp} Which of 1,000 servers has the line of Ben? | An open line to every phone
{good} What does one tick promise, and what two? | One tick, two ticks
{ip} 600,000 messages per second. Where to? | Where the messages live
{app} One message, 500 people | Groups and channels
{eth} A green dot that costs 33 machines | Who is online, and who is typing
{hot} A match with 5 million viewers, and many write | Live comments
::

## The three hours of today
::plan Today's timetable
read | day-8 | This plan and questions about days 1 to 7 | 10 | first
read | chat-lines | An open line to every phone | 16 | first
read | chat-delivery | One tick, two ticks | 14 | first
break | | Stand up, drink some water | 5
read | chat-store | Where the messages live | 15 | first
read | chat-groups | Groups and channels | 14
read | presence | Who is online, and who is typing | 13
break | | A short walk through the flat | 5
do | try-chat | Your turn: design WhatsApp | 35 | first
read | solve-chat | Solution: WhatsApp | 16 | first
break | | Eat something small | 5
read | live-comments | Live comments, designed together | 14
say | review-8 | Day 8 out loud | 21 | first
::

## After today you can
- say why a chat needs open lines, and how many servers that takes,
- bring one message from phone to phone, without losing it and without doubles,
- store billions of messages and show "3 unread" without counting,
- send one message to 500 or to 100,000 people,
- design a chat like WhatsApp in 30 minutes, and live comments too.

## Where we are in the big picture
::flow New today: servers that hold open lines
User:c@0,1 | DNS:s@1,0 | Load balancer:lb@1,1 | CDN:cache@1,2
App servers:s@2,1 | Who is where?:hl@2,0 | Queue:q@2,2 | Chat servers:hl@0,2
Database:db@3,0 | File storage:st@3,1 | Workers:w@3,2
User > DNS
User > Load balancer
User > CDN
Load balancer > App servers
App servers > Who is where?
App servers > Database
App servers > File storage
App servers > Queue
Queue > Workers
User => Chat servers: open line
::

## Warm up: who speaks first?
Say for each one: polling, SSE, WebSocket or webhook? The answers are in the first question below.

::stack Five things that happen on a server
cols: What happens | How does the user hear of it?
{plain} The score of a match changes | ?
{plain} A friend writes in the chat | ?
{plain} The payment company has taken the money | ?
{plain} My export will be ready in some minutes | ?
{plain} Two people draw on the same board | ?
::

!! In a chat the server must be able to speak first. So each phone keeps one line open.
!! I count two things: messages per second, and open lines at the same moment.
!! First two people who are online. Then one is offline. Then the group.

?? The five things of the warm up: what do you take?
The score: SSE. The chat: WebSocket. The payment: a webhook. The export: polling is enough. The board: WebSocket.
?? What does "at least once" mean for a worker?
The same message can come twice. So the work must do no harm when it is done again.
?? A service does not answer. Which three things protect you?
A timeout, a few retries with growing pauses, and a circuit breaker.
?? What is the difference between a queue and a topic?
In a queue each message goes to one worker. In a topic every group gets it.
?? Why do we send a photo directly into the file storage?
So that the large bytes do not go through the app servers. A signed link gives the permission.
?? What does "2 of 3" mean for writing and reading?
Write to two of three copies and read from two. Then at least one of them knows the newest value.
?? Which database do you take for endless writes and one known question?
A wide column database, with a good group and a good order.
