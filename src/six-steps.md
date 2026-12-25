title: Six steps and a clock: how to answer
sum: What to do in which minute, what to say, and one small question answered from the first word to the last.
words: interview framework steps requirements numbers api data model high level design deep dive wrap up 45 minutes timing how to structure answer poll voting mistakes trade-off trade-offs
---
In this interview nobody checks whether your picture is "the right one". They watch **how you get there**. These six steps work for every question in this course. Learn them by heart, with the minutes.

::lanes A good plan for 45 minutes (in the boxes: minutes)
x: 0, 5, 10, 15, 20, 25, 30, 35, 40, 45
lane 1. Ask :: 0-1 5:cool
lane 2. Rough numbers :: 1-1.6 3:cool
lane 3. API and data :: 1.6-2.4 4:cool
lane 4. The drawing :: 2.4-5 13:ok
lane 5. Go deep :: 5-8.4 17:hot
lane 6. Finish :: 8.4-9 3:cool
::

::steps The six steps
Ask | What should it do, how large, what is most important? | 5 minutes
Rough numbers | Requests per second, space | 3 minutes
API and data | The few calls, the few tables | 4 minutes
The drawing | Simple, but complete from the user to the disk | 13 minutes
Go deep | The two or three hard places | 17 minutes
Finish | Weak points, what comes next | 3 minutes
::

We go through them with a small question: **"Design a site where people make a poll and others vote."**

## 1. Ask (5 minutes)
First the functions. Take only **three**, and say aloud what you leave out: "Comments, adverts and deleting I leave out, is that all right?" Then ask how well it must work.

::stack The poll: what they agreed on
cols: What it must do | How well
{plain} Make a poll with up to 10 answers | 10 million votes a day
{plain} Vote, once per person | Results are looked at 20 times more often
{plain} See the result | The result may be some seconds old
::

Questions that fit nearly always: How many users a day? More reading or more writing? What is worse: down for a moment, or a little old? One country or the whole world?

## 2. Rough numbers (3 minutes)
::steps Small sums, spoken aloud
Votes | 10 million a day / 100,000 | 100 per second, 300 at the peak
Results | 20 times more | 2,000 per second, 6,000 at the peak
Space | 10 million × 100 bytes | 1 GB a day, 365 GB a year
::

And then the important sentence: "So one database is enough for the votes. The results are read a lot, so there I will want a cache."

## 3. API and data (4 minutes)
Which few calls does the app make? `POST` means "here is something new", `GET` means "give me".

::note Three calls are enough
POST /polls { "question": "Tea or coffee?", "answers": ["tea", "coffee"] } || answer: the poll has the number 7
POST /polls/7/votes { "answer": 2 } || answer: thank you, or: you have voted already
GET /polls/7/result || answer: tea 40, coffee 60
::

And which few tables hold the facts?

::tables Two tables
[polls] id, question
7, Tea or coffee? !hot
[votes] poll_id, user_id, answer
7, anna, 1
7, ben, 2
::

## 4. The drawing (13 minutes)
Interviewers call this picture the **high-level design**. Begin with the simplest one that **works**. Then walk one request through it with your finger, box by box.

::flow First version: works, and is easy to explain
User:c@0,0 | Load balancer:lb@1,0 | App servers:s@2,0 | Database:db@3,0
User > Load balancer
Load balancer > App servers
App servers <> Database
::

Then look at your numbers and make it stronger only where it is needed:

::flow Second version: 6,000 questions a second for results
User:c@0,0 | Load balancer:lb@1,0 | App servers:s@2,0 | Results:cache@3,0
Votes and polls:db@3,1
User > Load balancer
Load balancer > App servers
App servers +> Results: result of poll 7?
App servers > Votes and polls: every vote
::

Draw from left to right, as the request travels. Write a name into each box that says what is inside ("Results", not "Cache 2"). Full line: somebody waits for the answer. Dashed line: it happens afterwards.

## 5. Go deep (17 minutes)
This part is called the **deep dive**, and it counts most. Choose the two or three places that are **really** hard here, and say why. For the poll:

::stack Three hard places
cols: The problem | The answer | The price
{hot} **One person votes twice** | The database allows only one row for "poll 7, Anna" and refuses the second | People must log in
{warm} **Counting 10 million votes at each look** | Keep a ready number for each answer and add 1 with each vote | Two things to write per vote
{tcp} **A star shares the poll** | The result stays in the cache for 5 seconds. A million people cause one question to the database every 5 seconds | The result is up to 5 seconds old
::

::seq Anna presses the button twice
Anna | App server | Database
0>1: vote for tea
1>2: new row: poll 7, Anna, tea
2+>1: saved
0>1: vote for tea || once more
1>2: new row: poll 7, Anna, tea
2=>1: no, there is one already
1>0: you have voted already
::

## 6. Finish (3 minutes)
Three sentences are enough:
1. "The weakest place is still the one database. A follower stands ready to take over."
2. "I would watch these numbers: errors, p99 of the result page, and how often the cache has the answer."
3. "With 100 times more votes I would first cut the votes into shards, by the number of the poll."

## How to say a choice
Every choice wins something and costs something. This is called a **trade-off**, and they want to hear yours. Use always the same pattern:

::flow Four parts of one sentence
I need ...:hl@0,0 | so I take ...:ok@1,0 | because ...:s@2,0 | the price is ...:bad@3,0
I need ... > so I take ...
so I take ... > because ...
because ... > the price is ...
::

> ex: For example|"I **need** very quick reading of results. **So I take** a cache, **because** thousands of people ask for the same poll. **The price is** that a result can be 5 seconds old. That is fine here."

## What goes wrong most often
| Mistake | Better |
|---|---|
| Begins to draw at once | 5 minutes of questions |
| Too long at the start | After 15 minutes the first boxes must be on the board |
| Names products: "Kafka, Redis, Cassandra" | First the need, then the kind of part, then the product |
| Talks for 10 minutes without a break | After each step: "Does this make sense so far?" |
| Hides what they do not know | "I do not know this exactly. I would think about it this way ..." |
| Never says a disadvantage | Each choice has a price. Say it before they ask |

## The official words
| They say | It means |
| **Functional requirements** | What it can do |
| **Non functional requirements** | How well: how many users, how quick, how safe |
| **Bottleneck** | The part that is full first |

!! Before I draw, may I ask a few questions about size and what matters most?
!! I start with the simplest design that works, and then look what breaks first.
!! I choose this because of ..., and the price for it is ...

?? What are the six steps?
Ask, rough numbers, API and data, the drawing, go deep, finish.
?? How many minutes for each, in a talk of 45?
5, 3, 4, 13, 17 and 3.
?? How do you explain a choice?
What I need, what I take, why, and what it costs me.
?? They mention a product you do not know. What now?
Say so openly, and explain what kind of part you need and what it must be able to do.
?? Where is most of the time spent, and why?
In going deep, about 17 minutes, because there they see whether you understand how things work and break.
