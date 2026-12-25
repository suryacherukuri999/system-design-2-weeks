title: Your turn: design Ticketmaster
sum: Concerts, numbered seats, and one morning on which a million people come at the same second. 30 minutes with your sheet of paper.
words: practice design ticketmaster eventim ticket booking exercise hints your turn
clock: 30
---
This question has two halves. One is small and must be exact: a seat is sold once. The other one is huge and must only survive: the rush. Many people talk for 30 minutes about one half and forget the other.

> note: The question|"Design a site like Ticketmaster. People look at concerts, choose seats and pay. Sometimes a very famous band plays, and then a million people wait for ten o'clock."

::seq From outside
Anna | The service | Payment company
0>1: which seats are free?
1>0: a plan with colours
0>1: A5 and A6, please
1+>0: yours for 10 minutes
0>1: pay
1>2: 160 dollars
2+>1: fine
1+>0: your two tickets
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
{plain} How many tickets on a normal day? | 1 million, over thousands of concerts
{plain} How large is the famous concert? | 50,000 seats, and 1 million people at 10:00
{plain} How many tickets may one person buy? | At most 4
{plain} May one seat ever be sold twice? | Never
{plain} How long may somebody think and pay? | 10 minutes
{plain} May the plan of the seats be a little old? | Yes, some seconds
{plain} Selling tickets again, prices that change? | Not today
::

## Draw this, and fill the gaps
::flow Looking on top, buying below
Fans:c@0,1 | ? (1):x@1,0
? (2):x@1,1 | Booking:s@2,1 | ? (3):x@3,1
Payments:x@2,2 | Workers:w@3,2
Fans > ? (1): look
Fans > ? (2): buy
? (2) > Booking: 2,000 / min
Booking > ? (3): hold, sell
Booking > Payments: money
? (3) ~> Workers: send the tickets
::

## The heart of the question
::cells Seat A5 of the famous concert. In which order do these four things happen?
row Four steps: take the money, hold the seat, mark it as sold, reserve the money
note: One order is good. In all others somebody pays for nothing, or sits for nothing
::

## When the clock has rung
::steps You are good if you have this
Two sums | people per second at 10:00, and buyers per minute behind the waiting room
A seat has three states | and the check is part of the UPDATE
A hold has an end | and nobody has to clean up
The waiting room | who gives the numbers, who answers "is it my turn?"
Pay and sell in the right order | and what happens if one step fails
::

!! Two halves: selling a seat must be exact, and the rush must be kept outside.
!! After the waiting room the database has hardly anything to do.
!! The plan of the seats is only a hint. The truth is checked when somebody presses.

?? Hint 1: How large is the rush?
1 million people, and each one presses "reload" every two seconds. Compare this with what your database can do.
?? Hint 2: How many buyers are there really?
50,000 seats. Say 2 or 3 tickets for each buyer.
?? Hint 3: Who may come in, and how fast?
Decide how many can be inside at the same time, and how long each one stays. Divide.
?? Hint 4: In which order do holding, paying and selling happen?
First the thing that is easy to take back. Last the thing that cannot be taken back.
?? Hint 5: 10,000 people look at the same plan, and all want row 1. What do you offer them?
A button that lets the server choose: "the best free seats".
