title: Your turn: a page for sharing notes
sum: Your first design, alone, with a clock. 25 minutes, one sheet of paper. The solution comes on the next page, so do not look yet.
words: practice exercise pastebin design first question your turn hints notes text sharing link
clock: 25
---
Now you do it yourself. Nobody is watching. It will feel clumsy, and that is exactly what the first time is for.

> note: The question|"Design a website where somebody can paste a text and gets a short link. Everybody who has the link can read the text."

::flow What the people do
Anna:c@0,0 | The website:hl@1,0 | Ben:c@2,0
Anna > The website: 1. here is my text
The website > Anna: 2. your link: nt.io/x7Kp2mQa
Ben > The website: 3. opens the link
The website > Ben: 4. shows the text
::

## Your clock
::lanes 25 minutes: shorter than a real talk, the same steps
x: 0, 5, 10, 15, 20, 25
lane Ask :: 0-1 5 min:cool
lane Numbers :: 1-1.6 3 min:cool
lane Calls and tables :: 1.6-2.4 4 min:cool
lane Drawing :: 2.4-4 8 min:ok
lane One hard place :: 4-5 5 min:hot
::

Take a real clock. When the time for a step is over, go on, even if it is not finished. Speak aloud while you write. When it rings, take two more minutes for the finish: the weakest place, what you would watch, and what you would do next.

## Your sheet
::map Divide your paper like this
size: 100, 58
px: 620
area 2 2 30 17 [cool]: 1. Three functions, and what you leave out
area 2 21 30 15 [cool]: 2. How well, and the numbers
area 2 38 30 18 [cool]: 3. Calls and tables
area 34 2 64 40 [ok]: 4. The drawing. Leave much room, it will grow
area 34 44 64 12 [hot]: 5. One hard place: the problem, your answer, the price
::

## If you ask, you get these answers
In the real talk you must ask for them. Cover the right side first and think: which questions would **you** ask?

::stack What the interviewer says when you ask
cols: You ask | They answer
{plain} How many new notes? | 1 million a day
{plain} How often is a note read? | About 10 times
{plain} How long is a text? | Usually 10 KB, never more than 1 MB
{plain} Can it be changed later? | No
{plain} How long does it stay? | The writer chooses: a day, a month or a year
{plain} Do people log in? | No. But nobody should be able to guess a link
::

## A start for the drawing
You know all the parts that you need from today. What stands at the question marks? Do you need more, or fewer?

::flow Four places are open
User:c@0,0 | ? (1):lb@1,0 | App servers:s@2,0
? (2):x@3,0 | ? (3):x@3,1 | ? (4):x@2,1
User > ? (1)
? (1) > App servers
App servers > ? (2): facts about the note
App servers > ? (3): the text itself
App servers > ? (4): notes that many people read
::

Go! Start the clock now, and come back when it rings.

## When the clock has rung
Before you turn the page, check your sheet:

::steps You are good if you have this
Three functions and one thing you left out | write, read, disappears after some time
Two numbers with a conclusion | "So one database is enough"
Two calls | one to write, one to read
A picture with 4 to 7 boxes | and you can walk one request through it
One hard place | with the price of your answer
::

Stuck before that? The hints below open one by one. Take one, then go on alone.

!! May I leave out login and editing, and start with writing and reading?
!! About 10 new notes per second and 100 reads per second. That is small, so I keep the design small.
!! The hard place here is the link: it must be unique, and nobody may guess it.

?? Hint 1: How do I find three functions?
Read the question again. Somebody writes, somebody reads, and old notes disappear.
?? Hint 2: How many per second?
1 million a day are about 10 per second. Reading is 10 times that.
?? Hint 3: Where do I put the texts?
Texts can be large and are never changed. Which part from today is cheap and without end? The database only keeps the facts and the address.
?? Hint 4: How do I make the short link?
Think of a random word with 8 characters. How many are there? What do you do if one is taken already?
?? Hint 5: What about notes that are too old?
Write into the row until when it is valid. Then decide who looks at that, and when.
