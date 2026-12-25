title: Your turn: design YouTube
sum: People upload videos, others watch them, on every screen and every line. It should begin at once and never stop. 30 minutes with your sheet of paper.
words: practice design youtube netflix video exercise hints your turn
clock: 30
---
A question with enormous numbers. Do not be afraid of them: they do the design for you. Whoever has the sums right sees very quickly what must stand in the drawing.

> note: The question|"Design a service like YouTube. People upload videos, and everybody can watch them."

::seq From outside
Anna | The service | Ben
0>1: a new video, 5 GB
1+>0: thank you, it is being prepared
2>1: play
1+>2: the picture is there after a second
2: goes into a tunnel
1+>2: the film goes on
::

## Your clock
::lanes 30 minutes
x: 0, 5, 10, 15, 20, 25, 30
lane Ask :: 0-0.6 3 min:cool
lane Numbers :: 0.6-1.6 5 min:cool
lane API and tables :: 1.6-2.2 3 min:cool
lane Drawing :: 2.2-3.8 8 min:ok
lane Go deep :: 3.8-6 11 min:hot
::

When it rings, take two more minutes for the finish: the weakest place, what you would watch, and what you would do next.

## If you ask, you get these answers
::stack The interviewer answers
cols: You ask | They answer
{plain} How much is uploaded? | 500 hours of video in every minute
{plain} How much is watched? | 1 billion hours a day
{plain} How long may it take until a video can be seen? | Some minutes are fine
{plain} How quickly must it start? | Under 2 seconds, and then no stops
{plain} Which devices? | All of them, also old phones on a weak line
{plain} Number of views? | Yes. It may be some minutes old
{plain} Live, comments, suggestions, advertising? | No
::

## Draw this, and fill the gaps
::flow Two halves: coming in and going out
Anna:c@0,0 | ? (1):x@1,0 | Queue:q@2,0 | ? (2):x@3,0
Ben:c@0,2 | ? (3):x@1,2 | Finished pieces:st@3,2
App servers:hl@1,1 | Facts about videos:db@2,1
Anna => ? (1): 5 GB
Anna > App servers: may I?
App servers > Facts about videos
? (1) > Queue
Queue > ? (2)
? (2) > Finished pieces: ? files
Finished pieces > ? (3)
? (3) => Ben
::

## The heart of the question
::cells The line of Ben in the train. Which size does he get, second by second?
row Line: good, good, weak:warm, tunnel:hot, good
row Size: ?, ?, ?, ?, ?
::

Who decides it? And what must be prepared so that this is possible at all?

## When the clock has rung
::steps You are good if you have this
Two sums | space per day, and Tbit per second
Upload in parts | past your own servers
Pieces in several sizes | made side by side, through a queue
The player decides | for each piece again
The CDN | with the reason: your number of Tbit per second
::

!! I split the design into two halves: coming in, and going out. They have nothing in common except the storage.
!! The numbers tell me at once that no single place can send this traffic. The CDN is the heart, not an extra.
!! Converting is a lot of work that can be cut into small pieces. So: queue and many workers.

?? Hint 1: How much space is needed each day?
500 hours × 60 × 24, and about 5 GB for each hour in all sizes.
?? Hint 2: How many people watch at the same moment?
1 billion hours in 24 hours. Divide.
?? Hint 3: 5 GB over a home line. What if it breaks after 90%?
You learned this in the first lesson of today: parts, and a list of what has arrived.
?? Hint 4: One hour of video takes 1 h 40 min to convert. Too slow?
Cut it first. Then a hundred machines can work on it at the same time.
?? Hint 5: 100,000 people press play in the same second. How do you count the views?
Not one UPDATE for each. Collect the events, add them up, and write only the sum.
