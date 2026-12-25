title: One ride, one driver
sum: From eleven free cars to the right one. How two riders never get the same car, what happens when a driver does not answer, and why it can be good to wait for two seconds.
words: matching dispatch reserve conditional update offer timeout state machine ride driver travel time eta surge pricing batch matching lock
---
Anna presses "Order a ride". Eleven free cars are near. Which one gets the order? And what if Ben, two streets further, presses in the same second and wants the same car? Finding the driver for a ride is called **matching** or **dispatch**.

## From eleven to one
::cells Anna's box and the eight around it
row: 0 cars:dim, 2 cars:ok, 1 car:ok
row: 1 car:ok, Anna:hot, 3 cars:ok
row: 0 cars:dim, 4 cars:ok, 0 cars:dim
note: 11 free cars
::

::steps Cheap first, expensive last
Free cars in nine boxes | from memory, 1 ms | 11 cars
Real driving time | the map service knows streets and traffic | 2 to 9 minutes
Choose | quickest, good rating | the best one
Reserve it | in the database | for 15 seconds
Offer it | to the phone of the driver | yes or no
::

The driving time has a short name that you hear everywhere: **ETA**, the estimated time of arrival.

## Never two rides for one driver
Here being quick is not enough. It must be **right**. So we leave the memory and go to the SQL database. You know the trick from day 4: change it only if it is still free, and let the database decide.

::seq Anna and Ben want the same car
For Anna | Database | For Ben
0>1: driver 42: free becomes offered
1+>0: 1 row changed
2>1: driver 42: free becomes offered
1=>2: 0 rows changed. Too late
2: takes the next best car
::

::note The one line that prevents the quarrel
UPDATE drivers SET state = 'offered', ride = 911 || reserve the car for this ride
WHERE id = 42 AND state = 'free' || but only if nobody was quicker
::

> ex: The last cake in the shop|Two people point at it. The person behind the counter takes it into the hand: now it is gone for the other one. Only then do they ask "Would you like it packed?" First reserve, then talk.

## The driver does not answer
The phone lies on the seat, the driver is buying a coffee. So the offer has an end.

::lanes 15 seconds, then the next one
x: 0, 15 s, 30 s, 45 s
lane Car 42 :: 0-1 offered, no answer:hot; 1-3 free again:dim
lane Car 17 :: 1-1.6 offered:warm; 1.6-3 drives to Anna:ok
::

In the database stands the time until which the offer is valid. A small job looks every second for offers that are over, and sets the driver to "free" again. So nothing is stuck, also if our own server died in between.

## The life of a ride
::flow Each change is written into the database
asked:s@0,0 | offered:cache@1,0 | accepted:s@2,0 | driving:hl@3,0
cancelled:x@1,1 | paid:ok@3,1
asked > offered
offered > accepted
offered ~> asked: no answer
accepted > driving
driving > paid
offered => cancelled
accepted => cancelled
::

This is called a **state machine**: a list of states, and which step is allowed from where. "Paid" can only come after "driving". Whatever starts again, a phone or a server, reads the state from the database and goes on from there.

## Better together
The simple way: each request takes the nearest car at once. That sounds fair, but look:

::stack Two riders, two cars
cols: | At once, one after another | Wait two seconds, then choose together
{plain} Anna | Car 1, 2 minutes away | Car 2, 3 minutes away
{plain} Ben | Car 2, 11 minutes away | Car 1, 3 minutes away
{good} Waiting together | 13 minutes | 6 minutes
::

So large services collect all requests of one area for about two seconds and then look for the best solution for **all** of them. Anna waits one minute more, and Ben eight minutes less.

## Too many people, too few cars
After a concert 400 people want a ride, and 50 cars are there. A small stream job (day 7) counts for each box and each minute: how many people, how many cars?

::bars The price follows the need
As many cars as people | normal price | 1 | good
2 people for each car | × 1.4 | 1.4 |
4 people for each car | × 2 | 2 | hot
::

This is known as **surge pricing**. A higher price brings more drivers, and some people take the train. The price is fixed when Anna says yes. It does not jump during the ride.

## The official words
| They say | It means |
| **Lease** | A driver is asked by one trip only, for some seconds |
| **Batching** | Collect for two seconds, then find the best pairs |

!! I find candidates in memory, and ask for the real driving time only for these few.
!! A driver is reserved with one conditional update in the database. Only one request can win.
!! Every offer has an end. After 15 seconds the next driver is asked.

?? Two riders want the same car. What prevents a double order?
An UPDATE that works only if the state is still "free". The second one changes 0 rows.
?? Why not decide this in Redis, together with the positions?
Positions may be lost, a ride may not. The ride belongs in a database that does not forget.
?? What happens if a driver does not answer?
After 15 seconds the offer ends, the driver is free again, and the next one is asked.
?? What is a state machine good for here?
It says which steps are allowed. After a restart everybody reads the state and goes on.
?? Why can it be better to wait two seconds before choosing?
Then all requests of an area are solved together, and the waiting of all people is shorter.
