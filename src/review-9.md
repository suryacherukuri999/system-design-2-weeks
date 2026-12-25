title: Day 9 out loud
sum: Twenty minutes without reading: a file that never begins at zero again, a film that never stops, and a folder that is the same everywhere.
words: review day 9 self test recall quiz speaking practice official words vocabulary
speak: 10
---
Today everything was about large files. One idea came back all the time: **cut it into small pieces**. For the upload, for the workers, for the player, for the laptop. If you remember only one thing of this day, take this one.

## The day in one line
::flow Two sentences for each box
Upload in parts:s@0,0 | Convert side by side:w@1,0 | The player chooses:hl@2,0
Diary and bookmark:q@0,1 | Blocks with names:st@1,1 | CDN:cache@2,1
Upload in parts > Convert side by side
Convert side by side > The player chooses
The player chooses > CDN
CDN > Blocks with names
Blocks with names > Diary and bookmark
::

## Say it out loud (9 minutes)
::stack Five small talks
cols: Explain this | Time | These words must be in it
{tcp} A video of 5 GB goes up over a bad line | 1 min | parts, signed link, list, check sum
{app} One hour of video is ready after a minute | 2 min | cut, queue, workers, tick off, small size first
{good} Ben watches in the tunnel | 1 min | list, player, reserve, smaller piece
{ip} One word changes in a file of 1 GB | 2 min | block, name from the content, missing, list last
{eth} YouTube, like in the interview | 3 min | 3.6 PB, 210 Tbit, two halves, CDN
::

## What really travels?
::stack Say how much, and why
cols: What happens | What is sent?
{plain} The upload broke after 400 of 625 parts | ?
{plain} One sentence is new in a file of 1 GB | ?
{plain} You put a film in your folder that somebody else has already | ?
{plain} Ben jumps to minute 35 | ?
{plain} The phone was off for a week | ?
::

## Quick sums
::stack Without a calculator
cols: The question | Your answer?
{plain} 8 GB in parts of 8 MB. How many parts, about? | ?
{plain} Minute 10, pieces of 6 seconds. Which piece? | ?
{plain} 10 million people watch with 5 Mbit/s each. Together? | ?
{plain} Two hours of video, in all five sizes. How much space? | ?
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 9
cols: They say | In simple words
{plain} **Chunk, multipart upload** | A part of a large file, and sending it part by part
{plain} **Resumable upload** | It goes on where it stopped
{plain} **Check sum** | A short number that shows if a part was damaged
{plain} **Transcoding** | Making several sizes of one video
{plain} **Resolution, bitrate** | Rows of points, and bits for each second
{plain} **Codec, keyframe** | The method of squeezing, and a picture that is stored whole
{plain} **Segment, manifest** | A piece of 6 seconds, and the list of all pieces
{plain} **Adaptive bitrate streaming** | The player chooses the size again for each piece
{plain} **Delta sync, deduplication** | Send only what is new, and store the same block once
::

## If something was missing
::stack Read only this again
cols: You got stuck at | Read again
{plain} Parts, going on, 202 | [Big files](big-uploads.html)
{plain} Sizes, keyframe, workers | [One video, 3,000 files](video-work.html)
{plain} List, player, live, CDN | [Streaming](streaming.html)
{plain} The whole YouTube answer | [Solution: YouTube](solve-youtube.html)
{plain} Blocks, names, conflict | [The same files](file-sync.html)
{plain} Folder, shards, diary | [Dropbox](design-dropbox.html)
::

**What travels:** The 225 missing parts. One block of 4 MB and the new list. Only the names of the blocks, no block at all. Piece 350 and the ones after it. Everything after its last number.

**The sums:** About 1,000. Piece 100. 50 Tbit/s. About 10 GB.

!! Cut it into pieces. Then everything can be repeated, done side by side, and kept in a cache.
!! Large bytes never go through my app servers.
!! First the blocks, then the list. First the pieces, then "ready".

?? Which two sums decide the design of YouTube?
3.6 PB new every day, and 210 Tbit per second going out.
?? Who chooses the size of the next piece?
The player, by the speed of the last one and its reserve.
?? Why does each piece begin with a whole picture?
So that the player can begin there, and change to another size.
?? What is deduplication?
The same content is stored only once, because its blocks have the same names.
?? Why is a counter bad for "all 3,000 pieces are ready"?
A piece that is done twice would be counted twice. Tick off each piece.
?? Two people change the same version of a file. What do you do?
The second one gets a "no". Both files stay, and a person decides.
?? Why does a worker say "still at it"?
So that a long job stays hidden in the queue and no second worker begins it.
?? From day 8: what is the bookmark in a chat good for?
After a break the phone says its last number and gets everything after it. The diary of the files works in the same way.
?? From day 2: what is an edge, and what is the origin?
The edge is a place of the CDN near the user. The origin is our own storage, where the CDN fetches what it does not have.
