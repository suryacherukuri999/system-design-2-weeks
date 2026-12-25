title: Day 6 out loud
sum: Twenty minutes without reading: caches, their accidents, files, and the news feed in two minutes.
words: review day 6 self test recall quiz speaking practice official words vocabulary
speak: 9
---
Caches come up in every single interview. So the sentences of today should sound easy, as if you had said them a hundred times. Say each one until it does.

## The day in one line
::flow From the copy to the feed: two sentences for each box
Hit and miss:cache@0,0 | Fresh or old:s@1,0 | Five accidents:hl@2,0
The news feed:ok@0,1 | Fan-out:s@1,1 | Files:st@2,1
Hit and miss > Fresh or old
Fresh or old > Five accidents
Five accidents > Files
Files > Fan-out
Fan-out > The news feed
::

## Say it out loud (8 minutes)
::stack Five small talks
cols: Explain this | Time | These words must be in it
{tcp} Cache aside, from the first question to the second | 1 min | miss, database, fill, lifetime, hit
{ip} A price changes | 2 min | database first, delete, not update, lifetime, browser
{hot} The most popular entry ends | 1 min | stampede, only one fetches, old value
{app} A photo travels from the phone to all users | 2 min | signed link, file storage, workers, CDN
{good} The start page of a big app | 2 min | ready list, numbers only, queue, stars, cursor
::

## Cache or no cache?
::stack One word, one reason
cols: The data | Your choice?
{plain} The text of a product | ?
{plain} The balance, right before a payment | ?
{plain} The list of all countries | ?
{plain} The result of a search that nobody asks a second time | ?
{plain} The score of the world cup final | ?
::

## Quick sums
::stack Without a calculator
cols: The question | Your answer?
{plain} 50,000 reads per second, hit rate 98%. How many reach the database? | ?
{plain} 10 million entries of 1 KB. How much memory? | ?
{plain} 200 posts per second, 500 followers each. How many list writes? | ?
::

## The words they use
Interviewers use the official names. Cover the simple words with your hand, and explain each name yourself.

::stack The words of day 6
cols: They say | In simple words
{plain} **Cache aside** | Look into the cache first. On a miss ask the database and fill it
{plain} **TTL** | The lifetime of a copy
{plain} **Eviction, LRU** | Something must leave: what was not used for the longest time
{plain} **Cache invalidation** | Getting rid of a copy that is old
{plain} **Cache stampede, thundering herd** | An entry ends, and a thousand ask the database at once
{plain} **Hot key** | One entry is too popular for one machine
{plain} **Presigned URL** | A signed link that allows one thing for some minutes
{plain} **Fan-out on write, on read** | Push into all lists, or pull when somebody looks
{plain} **Celebrity problem** | One post, 40 million followers
::

## If something was missing
::stack Read only this again
cols: You got stuck at | Read again
{plain} Hit rate, LRU, the key | [Caching](caching.html)
{plain} The right order when something changes | [Cache invalidation](fresh-or-old.html)
{plain} Stampede, jitter, hot key | [Cache stampede and more](cache-trouble.html)
{plain} Sorted set, atomic | [Redis](redis.html)
{plain} Signed link, parts | [Object storage](files.html)
{plain} Push, pull, stars | [Fan-out](fan-out.html)
::

**Cache or no cache:** The product text: yes, ten minutes. The balance: no, ask the database. The countries: yes, a day, even in the memory of the app server. The rare search: no, nobody would ever hit it. The score: yes, one or two seconds are enough, it is a hot key.

**The sums:** 1,000 per second. 10 GB. 100,000 per second.

!! On a change: first the database, then delete the copy, and a lifetime as a safety net.
!! Large files never travel through my app servers.
!! Work at writing time for normal people, at reading time for stars.

?? What is a hit rate?
The share of requests that the cache can answer.
?? What does LRU throw out?
What has not been used for the longest time.
?? Why does a version in the name help?
The new name is a new entry. Nobody asks for the old one any more, so nothing has to be deleted.
?? What is a presigned URL?
A link with a signature and an end time that allows one thing, such as uploading one file.
?? Why is a sorted set in Redis good for the lists of a feed?
It keeps the numbers sorted, and putting the same number in twice changes nothing.
?? Where is the border between push and pull?
Somewhere around 100,000 followers. It is a setting, not a law.
?? How can six pieces survive the loss of any two?
Four are the photo, two are calculated from it. Any four are enough to calculate everything again.
?? From day 5: what is a hot key, and what does the ring do about it?
One key with very many requests. The ring does nothing about it, because the key still lives on one machine.
?? From day 4: how do you store "who follows whom", and which two sortings do you need?
As pairs. Once sorted by who, once by whom.
