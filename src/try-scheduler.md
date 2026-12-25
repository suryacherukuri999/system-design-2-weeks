title: Your turn: design a job scheduler
sum: "Every night at two", "in 30 days", "at nine o'clock": a hundred million alarm clocks a day, and none may be forgotten. 30 minutes with your sheet of paper.
words: practice design job scheduler delayed tasks exercise hints your turn
clock: 30
---
Reminders, invoices on the first of the month, the nightly backup, "send this email at 8:30". Behind all of them stands a service that does things **later**. (A task that comes again and again at a fixed time is also called a **cron job**.) This question is asked often, because it needs so many things that you have learned: queues, leases, keys, and one atomic step.

> note: The question|"Design a service that runs tasks at a certain time. Once, or again and again. Other teams use it: they say what to do and when, and rely on it."

::seq From outside
Shop | The service | Email service
0>1: tomorrow at 9:00, write to Anna
1+>0: task 42 is saved
wait 1: tomorrow, 9:00
1>2: write to Anna
2+>1: done
0>1: how is task 42?
1>0: done at 9:00:01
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
{plain} How many tasks? | 100 million a day
{plain} How exact must the time be? | At most two seconds late
{plain} How long does a task take? | Mostly a second, some an hour
{plain} May a task be forgotten? | Never. Also not after a crash
{plain} May a task run twice? | Try to avoid it. If it happens, it must do no harm
{plain} Repeated tasks? | Yes, "every night at two"
{plain} Tasks that wait for other tasks? | Only if there is time at the end
::

## Draw this, and fill the gaps
::flow Two different jobs, and something between them
Other teams:c@0,0 | API:s@1,0 | Tasks:db@2,0
Workers:w@0,1 | ? (2):x@1,1 | ? (1):x@2,1
Other teams > API: new task
API > Tasks
Tasks > ? (1): what is due now?
? (1) > ? (2)
? (2) > Workers
Workers ~> Tasks: done
::

## The heart of the question
::plot People like round times
x: time
y: tasks per second
xt: 0=8:58, 2=9:00, 4=9:02, 6=9:04
yt: 0, 50000, 100000
line [hot]: 0 800, 1.8 900, 2 100000, 2.2 12000, 2.6 2000, 4 1000, 6 900
::

At 9:00:00 a hundred thousand tasks are due in one second. And one worker dies in the middle of its task. What now?

## When the clock has rung
::steps You are good if you have this
Two jobs | seeing that it is time, and doing the work
How it finds what is due | without reading the whole table
Several clocks | and still no task is taken twice
A worker dies | who notices it, and what happens then
Every night at two | how many rows do you write for that?
::

!! Seeing that it is time and doing the work are two different jobs.
!! A worker gets a task only on loan, with a sign of life.
!! So a task can run twice, and that must do no harm.

?? Hint 1: 100 million a day. Is this the difficult number?
It is only about 1,000 per second. The full hour is the difficult number.
?? Hint 2: How do you find the tasks that are due, quickly?
An index that is sorted by time. The ones that are due lie at the beginning.
?? Hint 3: Two clocks see the same task. What now?
You have used the answer on days 4, 10 and 11: change the state only if it is still "waiting".
?? Hint 4: The worker is silent. Is it dead, or only slow?
You cannot know. Day 5 gave you a word for a right that ends by itself.
?? Hint 5: "Every minute, for ever." Do you write endless rows?
No. Write only the next one. When it starts, write the one after it.
