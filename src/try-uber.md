title: Your turn: design Uber
sum: A rider presses a button, and the nearest free car comes. Two kinds of data that could not be more different. 30 minutes with your sheet of paper.
words: practice design uber lyft taxi ride sharing exercise hints your turn
clock: 30
---
You have everything for it: the boxes, the cars in memory, the reserving, the open line from day 8. Now find the right place for each of them.

> note: The question|"Design a service like Uber. A rider orders a car, the nearest free driver gets the ride, and the rider sees the car coming."

::seq From outside
Anna | The service | Driver
2>1: I am here (again and again)
0>1: a car, please
1>2: do you want this ride?
2+>1: yes
1+>0: Dev comes in 4 minutes
1>0: the little car moves on the map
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
{plain} How many drivers? | 1 million on the road at the same moment, in some hundred cities
{plain} How often do they send their position? | Every 4 seconds
{plain} How many rides? | 20 million a day
{plain} How quickly must a driver be found? | Within 30 seconds
{plain} What must never happen? | Two drivers for one ride, or two rides for one driver
{plain} How fresh must the car on the map be? | A few seconds old is fine
{plain} Payment, shared rides, food? | Not today
::

## Draw this, and fill the gaps
::flow Two kinds of data, and somebody between them
Drivers:c@0,0 | App servers:s@1,0 | ? (1):x@2,0
Anna:c@0,1 | App servers#2:s@1,1 | Matching:hl@2,1 | ? (3):x@3,1
? (4):x@1,2 | ? (2):x@2,2
Drivers > App servers: ? per second
App servers > ? (1)
Anna > App servers#2: a car
App servers#2 > Matching
Matching > ? (1): who is near?
Matching > ? (2): reserve
Matching > ? (3): by road?
? (4) <> Anna: open line
::

## The heart of the question
::flow Both press in the same second, and car 42 is the nearest for both
Anna:c@0,0 | Car 42, free:hl@1,0 | Ben:c@2,0
Anna => Car 42, free: mine!
Ben => Car 42, free: mine!
::

Who decides? In which store? And what happens if the driver of car 42 is buying a coffee and does not answer?

## When the clock has rung
::steps You are good if you have this
Two numbers | positions per second, rides per second
Two stores | and which of them may lose something
Nine boxes | then the real driving time for the best few
Reserve first, then offer | with an end after some seconds
The map of Anna | open line, only her own car
::

!! There are two kinds of data here. Positions are many and may be lost. Rides are few and must be right.
!! I look for candidates in memory, and I decide in the database.
!! Each city works for itself. This is the natural shard.

?? Hint 1: How many positions per second, how many rides?
1 million every 4 seconds. And 20 million a day, three times as much at the peak.
?? Hint 2: Where do the positions go?
Only the newest one counts. After four seconds it is worthless. Which store fits that?
?? Hint 3: How do you find the cars near Anna?
Her box and the eight around it. Then a second, more expensive question, only for the few that are left.
?? Hint 4: What stops two riders from getting the same car?
You know it from day 4: change it only if it is still free, and look how many rows have changed.
?? Hint 5: How does the position of the car reach the phone of Anna?
Day 8: her phone has an open line to one server. The position must find this server.
