title: Your turn: design a service for short links
sum: One of the most asked questions of all. It looks tiny, and that is the point: you have time to show how you think. 30 minutes.
words: practice design url shortener tinyurl bitly short link exercise hints your turn
clock: 30
---
You know such links from messages: `sho.rt/aZ3k9Qx`. Behind it stands a very long address. It is a good question, because everything of this week comes together: the API, the numbers, the database, a unique rule, a cache.

> note: The question|"Design a service that makes short links out of long ones, like TinyURL."

::seq From outside
Anna | The service | Ben | The long page
0>1: https://shop.example.com/a/very/long/...
1+>0: sho.rt/aZ3k9Qx
2>1: opens sho.rt/aZ3k9Qx
1+>2: go to the long address
2>3: opens the page
::

## Your clock
::lanes 30 minutes
x: 0, 5, 10, 15, 20, 25, 30
lane Ask :: 0-0.8 4 min:cool
lane Numbers :: 0.8-1.6 4 min:cool
lane API and tables :: 1.6-2.4 4 min:cool
lane Drawing :: 2.4-4 8 min:ok
lane Go deep :: 4-6 10 min:hot
::

When it rings, take two more minutes for the finish: the weakest place, what you would watch, and what you would do next.

## If you ask, you get these answers
::stack The interviewer answers
cols: You ask | They answer
{plain} How many new links? | 10 million a day
{plain} How often is a link opened? | About 100 times
{plain} How long do links live? | Five years, if nobody says otherwise
{plain} May people choose their own word? | Yes, that would be nice
{plain} Do they want to see how often it was clicked? | Yes, roughly. It may be some minutes old
{plain} How quick must opening be? | Under 100 ms. And it must work, always
::

## Draw this, and fill the gaps
::flow Five places are open
User:c@0,1 | ? (1):x@1,1 | App servers:s@2,1
? (2):x@3,0 | ? (3):x@3,1 | ? (4):x@2,2 | ? (5):x@3,2
User > ? (1)
? (1) > App servers
App servers > ? (2): links that many open
App servers > ? (3): all links
App servers ~> ? (4): "clicked!"
? (4) ~> ? (5): adds them up
::

## The heart of the question
How do you make the seven letters after the slash? Think of three ways, and say what is good and bad about each.

::cells Seven places, each with one of 62 signs (a to z, A to Z, 0 to 9)
row aZ3k9Qx: a:cool, Z:cool, 3:cool, k:cool, 9:cool, Q:cool, x:cool
note: How many different codes are there? Is that enough for five years?
::

## When the clock has rung
::steps You are good if you have this
Two calls | make a link, open a link
Three numbers | new per second, opened per second, space after five years
A way to make the code | and what happens if a code is taken already
A cache in front of the database | with a reason
Clicks are counted somewhere else | so that opening stays quick
::

!! Reading is 100 times more than writing, so I look at the opening of links first.
!! Seven signs out of 62 give 3.5 trillion codes. That is enough for a very long time.
!! Counting the clicks must never slow down the opening of a link.

?? Hint 1: How many per second?
10 million a day are 100 per second. Opening is 100 times that: 10,000, at the peak 30,000.
?? Hint 2: How much space?
One row has about 500 bytes. 10 million × 365 × 5 are about 18 billion rows.
?? Hint 3: How do I make a code that nobody has yet?
Throw dice for 7 signs and write it at once. The database allows each code only once. If it is taken, throw again.
?? Hint 4: Which status code sends the browser to another address?
The family 3xx. There is one for "for good" and one for "for now". Which one lets you count the clicks?
?? Hint 5: What if one link is suddenly famous?
Then a million people ask for the same row. Which part from day 1 helps?
