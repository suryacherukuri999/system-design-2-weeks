title: Day 9: today's plan
sum: Large files. A video of 5 GB goes up over a bad line, becomes 3,000 small files, and plays on a million screens. Then a folder that is the same on all devices.
words: plan day 9 timetable schedule warm up quick questions
---
Yesterday the messages were tiny, 100 bytes each. Today they are giants. A video is fifty million times larger than a chat message, and suddenly everything is about moving bytes: up, through the workers, and out to the people.

::cells Where you are
row Week 1: 1:ok, 2:ok, 3:ok, 4:ok, 5:ok, 6:ok, 7:ok
row Week 2: 8:ok, 9:hot, 10, 11, 12, 13, 14
::

::stack Five questions, five lessons
cols: The question | The lesson
{ip} The upload breaks at 95%. Begin again? | Big files: up
{app} How is an hour of video ready after a minute? | One video, 3,000 small files
{good} Why does the film go on in the tunnel? | Streaming: the player chooses the quality
{tcp} One word is new in a file of 1 GB. What is sent? | The same files on all devices
{eth} And how does the whole Dropbox look? | Design Dropbox together
::

## The three hours of today
::plan Today's timetable
read | day-9 | This plan and questions about days 1 to 8 | 9 | first
read | big-uploads | Big files: up, without starting again | 13 | first
read | video-work | One video, 3,000 small files | 14 | first
read | streaming | Streaming: the player chooses the quality | 12 | first
break | | Stand up, drink some water | 5
do | try-youtube | Your turn: design YouTube | 35 | first
read | solve-youtube | Solution: YouTube | 16 | first
break | | A short walk through the flat | 5
read | file-sync | The same files on all my devices | 12
read | design-dropbox | Design Dropbox together | 17
break | | Eat something small | 5
say | review-9 | Day 9 out loud | 21 | first
::

## After today you can
- bring a file of many gigabytes safely into the storage,
- turn long work into many small jobs, and know when all are done,
- explain why a film changes its quality and never stops,
- design YouTube or Netflix in 30 minutes,
- keep files the same on many devices, and design Dropbox.

## Where we are in the big picture
::flow Today: everything that carries large bytes
User:c@0,1 | DNS:s@1,0 | Load balancer:lb@1,1 | CDN:hl@1,2
App servers:s@2,1 | Cache:cache@2,0 | Queue:q@2,2
Database:db@3,0 | File storage:hl@3,1 | Workers:hl@3,2
User > DNS
User > Load balancer
User => CDN
Load balancer > App servers
App servers > Cache
App servers > Database
App servers > File storage
App servers > Queue
Queue > Workers
::

## Warm up: what goes where?
Database, file storage, cache, CDN or queue? One word and one reason. The answers are in the first question below.

::stack Five things of a video app
cols: The thing | Where to?
{plain} The title of a video | ?
{plain} The video itself, 5 GB | ?
{plain} A film that a million people watch tonight | ?
{plain} "Please convert video 77" | ?
{plain} The number of views on the start page | ?
::

!! Large files are cut into small pieces. This helps the upload, the workers, the player and the cache.
!! The bytes go directly between phone, storage and CDN. My servers only handle small facts.
!! For video I count two things first: new space per day, and Tbit per second going out.

?? The five things of the warm up: where do they go?
The title: database. The video: file storage. The popular film: CDN. The order to convert: queue. The number of views: cache.
?? What does one tick in a chat promise?
The server has saved the message. From now on it cannot get lost.
?? How does an app server find the chat server of Ben?
In the list "who is where", which lies in Redis.
?? Why does the phone send a number of its own with each message?
If it must send the message again, the server sees that it is the same one.
?? What does a signed link allow?
Exactly one thing, for a short time, such as uploading this one file within ten minutes.
?? A worker takes a message and dies. What happens to the message?
After some time it becomes visible again, and another worker takes it.
?? Which comes first when a price changes: cache or database?
First the database, then delete the copy in the cache.
