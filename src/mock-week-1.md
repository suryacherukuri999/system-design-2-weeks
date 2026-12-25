title: A full mock interview: a site for coding exercises
sum: Read one whole interview from the first question to the last sentence. Cover the blue answers and say your own first. It uses everything of the first week.
words: mock interview dialogue online judge leetcode code execution sandbox contest example
---
You know all building blocks now. Here you see how they sound when a real person asks. The interviewer is on the left, you are on the right.

> ex: How to use this page|Put a sheet of paper over the screen. Read the interviewer's sentence. Answer it aloud, in your own words. Then look at the answer. You will find that you know more than you think.

## Minutes 0 to 5: asking
> note: Interviewer|"Design a website where people solve programming exercises and see at once whether their code is right."

> tip: You|"Nice. May I ask some questions first? I think of three functions: read an exercise, send code and see the result, and a contest with a ranking. Is that the right part?"

> note: Interviewer|"Yes, exactly these three. No comments and no payment."

> tip: You|"How many people? And how long may the result take?"

> note: Interviewer|"One million people a day. In a contest 50,000 at the same time. A result should come within five seconds or so."

> tip: You|"And the last one: what is worse, a result that comes late, or a result that is lost?"

> note: Interviewer|"Lost, of course. In a contest people would be very angry."

> tip: You|"Good. So: late is allowed, lost is not. That smells like a queue. I write it down."

::stack What stands on the board after five minutes
cols: What it must do | How well
{plain} Read exercises | 1 million people a day, quick
{plain} Send code, see the result | About 5 seconds, never lost
{plain} Contest with ranking | 50,000 at the same time
::

## Minutes 5 to 8: rough numbers
> tip: You|"I guess five runs for each person. That is 5 million a day, so 50 per second, and 150 at the peak. One run takes perhaps 3 seconds. So 450 runs are going on at the same time."

> note: Interviewer|"And how many machines are that?"

> tip: You|"If one machine has 16 cores and each run gets one core: 450 / 16, about 30 machines. Reading exercises is nothing, they never change and lie in a cache. So the **running of code** is the heart here."

::steps The sum that decides
Runs per second | 1 million × 5 / 100,000 | 50, at the peak 150
At the same time | 150 × 3 seconds | 450
Machines | 450 / 16 cores | about 30
::

> warn: Did you notice?|One guess ("five runs") is said aloud as a guess. And the sum ends with a sentence that means something: "running code is the heart".

## Minutes 8 to 12: calls and tables
> tip: You|"Running code takes seconds. So I do not let the call wait. It answers 202 at once, and the browser asks for the result."

::note Three calls
POST /exercises/7/runs { "language": "python", "code": "..." } || 202, and the number of the run, 912
GET /runs/912 || waiting, running, right, or wrong at test 4
GET /contests/3/top || the best 100, and my own place
::

::tables Three tables
[exercises] id, title, level
7, Two numbers, easy
[runs] id, user, exercise, contest, state
912, 7, 7, 3, waiting !hot
913, 8, 7, 3, right !ok
[contests] id, title, from, to
3, Friday cup, 18:00, 19:30
::

> note: Interviewer|"Where is the code of the user?"

> tip: You|"Some kilobytes, so it could stand in the row. I put it into file storage and keep only the key, because nobody looks at old code often. The same for the test data, which can be large."

## Minutes 12 to 25: the drawing
> tip: You|"I draw the way of one run. The app server saves the run with the state 'waiting', and puts its number into a queue. A runner takes it, runs the code, and writes the result."

::flow The way of one run
Browser:c@0,1 | App servers:s@1,1 | Queue:q@2,1 | Runners:hl@3,1
Exercises in the cache:cache@1,0 | Runs:db@2,2 | Tests and code:st@3,0
Browser > App servers
App servers > Exercises in the cache
App servers > Queue: run 912
App servers > Runs: waiting
Queue => Runners
Runners > Tests and code
Runners > Runs: right
::

> note: Interviewer|"What happens if a runner dies in the middle?"

> tip: You|"Nobody says 'done' to the queue. After a time limit the message is visible again, and another runner takes it. It may run twice. That does no harm: it writes the same result into the same row."

> note: Interviewer|"How does the browser hear about the result?"

> tip: You|"The simplest way: it asks once a second. With 450 runs at a time that is 450 small questions per second, which is nothing. If we want it nicer, SSE pushes the result. I would begin with asking."

> warn: Did you notice?|The simple way first, with a number that proves it is enough. Then the better way, and when it would be worth it.

## Minutes 25 to 42: going deep
> note: Interviewer|"People send you foreign code. Are you not afraid?"

> tip: You|"Yes! This is the most dangerous part. Somebody will try to read our files, or to dig for coins on our machines. So each run gets a small closed box, and the box is thrown away afterwards."

::stack The closed box for foreign code
cols: The danger | The wall
{hot} Reads our files, calls our database | No network, only its own small folder
{hot} Runs for ever | Stopped after 2 seconds of computing
{hot} Eats all the memory | At most 256 MB
{hot} Leaves something behind for the next one | A new box for each run, then away with it
{hot} Breaks out of the box | The runners stand in a network of their own, without passwords
::

> note: Interviewer|"Now the contest. 50,000 people, and in the last ten minutes all of them send."

> tip: You|"Let me calculate. Two runs each are 100,000 in 600 seconds, about 170 per second. Times 3 seconds: 500 at the same time, on top of the normal day. So we need twice as many machines. We know when a contest begins, so we start them half an hour before."

> tip: You|"And the contest gets its own queue. Otherwise people who only practise stand in the same line."

> note: Interviewer|"And the ranking?"

> tip: You|"A sorted set in Redis. Each right solution adds points. The top 100 and my own place come in under a millisecond. If Redis is lost, I can build the ranking again from the table `runs`, because the truth is there."

::flow The ranking
Runners:hl@0,0 | Runs:db@1,0 | Ranking in Redis:cache@1,1 | App servers:s@2,1 | 50,000 people:c@3,1
Runners > Runs: 1. result
Runners > Ranking in Redis: 2. points
App servers > Ranking in Redis: top 100
50,000 people > App servers
::

> note: Interviewer|"Two people have the same points."

> tip: You|"Then the earlier one wins. I must honestly say that I have never built this. I would put the time into the points: a small part that is larger for earlier solutions. Then the order comes by itself."

> warn: Did you notice?|"I have never built this, but I would ..." is a good sentence. It is honest, and it still gives an idea.

## Minutes 42 to 45: the end
> note: Interviewer|"We are nearly at the end. What would you do next?"

> tip: You|"Three things. The runners are the weak place, so I watch how old the oldest message in the queue is. Then security: I would let somebody try to break out of the box. And with ten times more people I would cut the table `runs` by the user."

> note: Interviewer|"Thank you. Do you have a question for me?"

> tip: You|"Yes. What was the last thing in your system that surprised you at night?"

## What the interviewer writes down
::stack A good result, and why
cols: Point | What was seen
{good} Asks first | Three functions, users, late or lost
{good} Numbers with a meaning | 450 runs at a time, 30 machines
{good} Knows the parts | Queue, cache, sorted set, each with a reason
{good} Thinks of failure | Dead runner, lost ranking, foreign code
{eth} Could be better | Waited to be asked about the security of foreign code
::

!! I say my guesses aloud as guesses, and every sum ends with a sentence that means something.
!! The simple way first, with a number that shows it is enough. Then the better way.
!! If I do not know something, I say so, and then I say how I would think about it.

?? Why does the call answer 202 and not the result?
Running the code takes seconds. The app server should not wait that long, and in a rush the queue holds the work.
?? Why may the same run be done twice without harm?
It writes the same result into the same row.
?? Why does a contest get its own queue?
So that people who only practise and people in the contest do not stand in the same line.
?? Which walls protect us from foreign code?
A closed box without network, limits for time and memory, a new box for each run, and machines without passwords.
?? What was the heart of this question, and which number showed it?
Running the code: 450 runs at the same time. Everything else was small.
