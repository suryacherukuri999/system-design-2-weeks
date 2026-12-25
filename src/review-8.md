title: Day 8 out loud
sum: Twenty minutes without reading: open lines, three numbers, groups, and the green dot. Then the whole chat in three minutes.
words: review day 8 self test recall quiz speaking practice official words vocabulary
speak: 10
---
The first design day is done. The chat is a good friend for interviews: its parts come back in games, in live scores, in Google Docs and in taxi apps. So say it until it flows.

## The day in one line
::flow Two sentences for each box
Open line:s@0,0 | Who is where?:cache@1,0 | Save, then tick:hl@2,0
Live comments:p@0,1 | Green dot:ok@1,1 | Groups:q@2,1
Open line > Who is where?
Who is where? > Save, then tick
Save, then tick > Groups
Groups > Green dot
Green dot > Live comments
::

## Say it out loud (9 minutes)
::stack Five small talks
cols: Explain this | Time | These words must be in it
{tcp} How the server finds the phone of Ben | 1 min | open line, chat server, list, sign of life
{good} The way of one message | 2 min | a1, save, number 58, one tick, two ticks
{ip} Ben was in a tunnel | 1 min | last number, everything after, twice is no harm
{app} A group of 500, a channel of 100,000 | 2 min | stored once, queue, one for each server
{eth} The whole chat, like in the interview | 3 min | numbers, drawing, deep, what if it breaks
::

## What may get lost?
::stack Never, or yes?
cols: The thing | Your answer?
{plain} A message between two people | ?
{plain} "Ben is typing" | ?
{plain} The list "who is where" | ?
{plain} One of 2,000 comments in this second | ?
{plain} The bookmark "read up to 55" | ?
::

## Quick sums
::stack Without a calculator
cols: The question | Your answer?
{plain} 20 million open lines. How many chat servers? | ?
{plain} 100 million people write 30 messages a day. How many per second? | ?
{plain} The newest number is 310, Ben has read 302. How many are unread? | ?
{plain} 6 million phones give a sign every 30 seconds. How many signs per second? | ?
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 8
cols: They say | In simple words
{plain} **Persistent connection** | A line that stays open
{plain} **Reconnect storm** | All phones come back in the same second
{plain} **Sequence number** | The number of a message inside its chat
{plain} **Delivery receipt, read receipt** | Two ticks, and the blue ticks
{plain} **Partition key, sort key** | The chat is the group, the number is the order
{plain} **Bucketing** | A new small group for every month
{plain} **Presence, heartbeat** | Who is online, and the sign of life
{plain} **Sampling** | Showing only a few of very many comments
::

## If something was missing
::stack Read only this again
cols: You got stuck at | Read again
{plain} List, channel, coming back | [An open line](chat-lines.html)
{plain} Ticks, own number, bookmark | [One tick, two ticks](chat-delivery.html)
{plain} Month groups, unread, encryption | [Where messages live](chat-store.html)
{plain} Stored once, 100,000 people | [Groups](chat-groups.html)
{plain} Signs of life, who is told | [Who is online](presence.html)
{plain} Choose three, two stages | [Live comments](live-comments.html)
::

**What may get lost:** A message: never. "Is typing": yes. The list: yes, the chat servers write it again. A comment: yes, nobody can read them all. The bookmark: better not, but the worst that happens is a wrong small number.

**The sums:** 200 servers, with some air 260. 30,000 per second. 8 unread. 200,000 per second.

!! Save first, tick second, deliver third.
!! One counter for each chat, one bookmark for each device.
!! Small groups by the list, large channels by one message for each server.

?? Why does a chat need an open line?
The server must speak first, when something happens. With normal HTTP it can only answer.
?? What are the three numbers of a message?
The own number from the phone, the number in the chat from the server, and the bookmark of the reader.
?? Why do we cut the messages by chat and month?
So that a group lies on one machine but does not grow for ever.
?? How is "3 unread" calculated?
The newest number of the chat minus the number that the person has read.
?? Who is told that Ben is online?
Those who have the chat with him open.
?? Why do phones wait a random time after a crash?
So that 100,000 phones do not come back in the same second and kill the next server.
?? 2,000 comments per second. What does one viewer see?
About three: friends, the same language, good ones. And always the own one.
?? From day 7: a message from a queue can come twice. What does a good worker do?
It notes the number in the same transaction as the work. When the number comes again, it does nothing.
?? From day 6: how does a photo get into the file storage?
Directly from the phone, with a signed link. The app server only gives permission.
