title: Your turn: design a news feed
sum: The start page of an app like Instagram or X: the newest posts of everybody you follow, in a moment. 30 minutes.
words: practice design news feed instagram twitter x exercise hints your turn
clock: 30
---
This is one of the most asked design questions of all. You have learned everything you need for it: the tables on day 4, shards on day 5, and today the cache and the fan-out. Now put it together, alone, with a clock.

> note: The question|"Design the start page of an app like Instagram. People post photos and see the newest posts of everybody they follow."

::seq From outside
Ben | The app | Anna
0>1: new photo, "Lunch by the sea"
1+>0: posted
2>1: opens the app
1+>2: 20 newest posts, the lunch on top
2>1: scrolls down
1+>2: the next 20
::

## Your clock
::lanes 30 minutes
x: 0, 5, 10, 15, 20, 25, 30
lane Ask :: 0-0.6 3 min:cool
lane Numbers :: 0.6-1.4 4 min:cool
lane API and tables :: 1.4-2.2 4 min:cool
lane Drawing :: 2.2-3.8 8 min:ok
lane Go deep :: 3.8-6 11 min:hot
::

When it rings, take two more minutes for the finish: the weakest place, what you would watch, and what you would do next.

## If you ask, you get these answers
::stack The interviewer answers
cols: You ask | They answer
{plain} How many people a day? | 300 million, and each opens the app about 10 times
{plain} How many new posts? | 50 million a day
{plain} How many does one person follow? | About 400. Normal people have 300 followers, stars have millions
{plain} How quick must the page be? | Under 200 ms
{plain} May a new post appear a bit later? | Yes, some seconds are fine
{plain} Sorted by time? | Begin with time. Then say how you would show the most interesting first
::

## Draw this, and fill the gaps
::flow Two ways through the system
Ben posts:c@0,0 | App servers:s@1,0 | ? (1):x@2,0 | ? (2):x@3,0
Posts:db@1,1 | ? (3):x@3,1
Anna reads:c@0,2 | App servers#2:s@1,2 | ? (4):x@2,2
Ben posts > App servers
App servers > Posts: save
App servers > ? (1): "post 907!"
? (1) > ? (2)
? (2) > ? (3): 300 small writes
Anna reads > App servers#2
App servers#2 > ? (3): one read
App servers#2 > ? (4): posts of the stars
::

## The heart of the question
::bars The same post, two people. What do you do differently?
scale: log
Ben, 300 followers | 300 writes | 300 | good
A singer, 40 million followers | 40 million writes | 40000000 | hot
::

## When the clock has rung
::steps You are good if you have this
Reading and writing per second | and which one is larger
Two paths in the drawing | one for posting, one for reading
A ready list for each person | with numbers only
An answer for the stars | and a border
The next 20 posts | without showing one twice
::

!! I draw two paths: one for the person who writes, one for the person who reads.
!! The start page must be ready before it is asked for.
!! Then I look for the case that breaks my design: the star with 40 million followers.

?? Hint 1: How many times is the page opened per second?
300 million × 10 = 3 billion a day. Divide by 100,000 seconds, and take three times as much for the peak.
?? Hint 2: What is in a ready list, and how large are all of them together?
Only post numbers of 8 bytes, say 800 for each person. Multiply by 300 million.
?? Hint 3: Who fills the lists?
Not the app server, because Ben would have to wait. Which box do you put in between?
?? Hint 4: A singer posts. What now?
Do not fill 40 million lists. Save the post once, and let the readers fetch it.
?? Hint 5: How do you get the next 20 posts?
New posts come in on top all the time. So "skip the first 20" shows some posts twice. You know something better from day 3.
