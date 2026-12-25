title: What they ask, and what they write down about you
sum: A system design interview is a talk, not an exam with one right answer. What happens in it, what they look for, and what is enough at your level.
words: system design interview what is format 45 minutes whiteboard signals levels junior mid senior staff l4 e4 sde2 expectations question types product infrastructure api rubric
---
Somebody says: "Design a website for sharing photos." Nothing more. You have 45 minutes, a board to draw on, and one person who listens and asks.

> ex: The architect and the family|A family says: "We want a house." A good architect does not start to draw. They ask: how many people, how much money, a garden? Then they draw something simple, the family says "and where does grandma sleep?", and the drawing gets better.

## It is a talk, and you lead it
You are not meant to think in silence and then show a perfect plan. You say something, they ask hard questions about it, you improve it. Many times.

::flow The round that repeats
Ask what is needed:hl@0,0 | Propose something:s@1,0 | They ask hard questions:c@2,0
Improve and explain:s@2,1 | A plan you can defend:ok@1,1
Ask what is needed > Propose something
Propose something > They ask hard questions
They ask hard questions > Improve and explain
Improve and explain > A plan you can defend: in the end
Improve and explain > Propose something: again
::

"What happens if this database dies?" is not an attack. Each such question shows you the next place to make better.

::stack Two very different interviews
cols: | Coding interview | Design interview
{plain} The question | Exact | Vague, on purpose
{plain} The answer | One, and it runs or not | Many good ones
{plain} Who leads? | The task | **You**
{plain} You show | That you can build a part | That you can decide which parts, and why
::

## What they write down
After the talk the interviewer fills in a sheet. These are the lines on it, in one form or another:

::stack The six lines on their sheet
cols: They look for | They see it when you...
{app} **Dealing with the vague** | ask good questions before you draw
{tcp} **Order in the head** | cut the big thing into clear parts, step after step
{ip} **Wide knowledge** | know which part fits: cache, queue, database
{eth} **Deep knowledge** | can explain what happens inside one of them, and how it breaks
{good} **Weighing up** | say what you win **and** what you give up
{plain} **Speaking clearly** | keep them with you the whole time
::

Wide **and** deep, both count. Ten parts named and none explained looks thin. Twenty minutes about one table, and nobody has seen the whole picture, looks narrow. So: first the whole picture, simple. Then down into two or three hard places.

::cells Like the letter T: a little of everything, two things deep
row Everything, a little: Phone, Servers, Files, Cache, Database, Queue
row Two parts, deep: :gap, :gap, :gap, filling it:ok, cutting it:ok, :gap
row Even deeper: :gap, :gap, :gap, too full?:ok, hot piece?:ok, :gap
::

## What is enough at your level?
The same question is asked to beginners and to very experienced people. The answer that is enough is not the same.

::cells Each level adds something
row What you show: The parts, Whole design, Hard places, Running it
row Junior: yes:ok, simple:warm, :dim, :dim
row Middle: yes:ok, yes:ok, with hints:warm, :dim
row Senior: yes:ok, yes:ok, alone:ok, a little:warm
row Staff: yes:ok, yes:ok, alone:ok, yes:ok
::

With about two to five years of work you are normally asked at the **middle** level (at Google it is called L4, at Meta E4, at Amazon SDE 2). There, two things are expected: a whole design that works from start to end, and a good reason for **every box** you draw. Hints are normal. This course makes you safe there, and shows you the first steps of senior: asking "what breaks first?" before they do.

::stack "Design a ticket shop": four answers
cols: Level | A good answer contains
{plain} **Junior** | The way of one request, a table for seats, why copies in memory help the list
{tcp} **Middle** | All of that, plus: hold a seat for 5 minutes, pay, sell. Everything works
{good} **Senior** | Plus, without being asked: two people and one seat, paid but the server died, 100,000 people at ten o'clock
{hot} **Staff** | Plus: what to build first, how to run it on a big day, what it costs
::

## How a good start sounds
::seq "Design a website for sharing photos"
You | Interviewer
0>1: Only sharing, or also editing and printing?
1>0: Upload, albums, share with friends. No editing
0>1: How many people? Do they look more or upload more?
1>0: 10 million a day. They look about 50 times more
0>1: May a new photo appear a few seconds late?
1>0: Yes, that is fine
0+>1: Good. Then I leave out editing, and I make looking very quick
::

One minute of questions, and the design has already changed:

::stack What each answer decides
cols: They said | So you decide
{tcp} No editing | Fewer parts, enough time for the rest
{good} 50 times more looking than uploading | Looking must be quick, uploading may take a moment
{ip} A few seconds late is fine | Slow work can be done after the answer
::

Without these questions you might have built an editor for photos that nobody wanted.

## Four kinds of questions
::stack Which kind is it? That tells you where to spend the time
cols: Kind | Sounds like | Spend your time on
{app} **A product** | "Design Instagram", "design Uber" | Choosing 3 functions, then the whole way from the user to the disk
{hot} **A building block** | "Design a cache", "design a rate limiter" | How it works inside, many servers, what if one dies
{tcp} **An API** | "Design the comments for a news page" | Calls, answers, tables
{ip} **A stream of data** | "Count the clicks on ads" | Counting right: late, double and lost events
::

A product has far too many functions. So the first job is **leaving out**, aloud:

::cells A website for recipes: three functions in, the rest out
row In: write a recipe:ok, search:ok, save to my list:ok
row Out: comments:dim, videos:dim, shopping list:dim
::

> warn: You do not know the product?|No problem. Ask what it does for a person, and say it back as three functions until they nod. The parts behind it are the ones you know. Only the name is new.

You do not have to learn finished designs by heart. You need one way that always works, and the parts. Both are in this course.

## The official words
| They say | It means |
| **Clarifying question** | Asked at the start, to know what is really wanted |
| **Scope** | What you build today, and what you leave out |
| **Trade off** | What you win and what you pay for it |
| **Deep dive** | One part, looked at closely |
| **Rubric** | The list by which you are judged |

!! Before I draw, may I check what is in and what is out?
!! I start with something simple that works, and then I go to the places where it breaks first.
!! I chose A and not B, because here X matters more. The price is Y, and that is all right for this product.

?? Who leads this interview?
You. The interviewer asks and gives hints, but you decide what comes next and say so aloud.
?? Why is the question so vague?
Because real work is vague too. They want to see how you make it clear.
?? What counts more, wide or deep?
Both: first the whole picture, then two or three places in depth.
?? What makes a middle level answer complete?
All agreed functions work from start to end, and you can give a reason for each box.
?? They ask "what if this part dies?". Is that bad for you?
No. It is the normal way of the talk. They show you where to make it better.
