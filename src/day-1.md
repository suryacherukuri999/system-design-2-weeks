title: Day 1: today's plan
sum: How these two weeks work, what you will be able to do tonight, and the timetable for the next three hours.
words: plan day 1 timetable schedule warm up quick questions start how to use this course study plan
---
Your interview is soon, and system design is new for you. That is fine. In 14 days you learn the parts that interviews really ask for, and you practise saying them out loud. Count on about **three hours a day**.

## Two weeks in one picture
::lanes First the parts, then the big questions, at the end the whole talk
x: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, end
lane Building blocks :: 0-7 what each part does and how it breaks:cool
lane Design questions :: 0-7 one small design a day:warm; 7-13 WhatsApp, YouTube, Uber, tickets and more:hot
lane Speaking :: 0-14 ten minutes out loud, every day:ok
mark 13: the last day: two full talks
::

Every day has the same shape:

::steps One day, always in this order
The plan | What comes today, and some quick questions about the days before
Four to six short lessons | Each one explains one thing completely, with many pictures
Your turn | A question, an empty sheet and a clock. You try first
The solution | Step by step, as you would say it at the whiteboard
Out loud | You say the day in your own words, and test yourself
::

## The three hours of today
::plan Today's timetable
read | day-1 | This plan and the warm-up questions | 11 | first
read | the-interview | What they ask, and what they write down about you | 15 | first
read | open-a-website | What happens when you open a website | 13
break | | Stand up, drink some water | 5
read | one-to-many | Scaling: from one computer to millions of users | 14 | first
read | how-well | Latency and availability: how well must it work? | 16
read | numbers | Numbers to know by heart | 13
break | | Stand up again | 5
read | quick-sums | Quick sums: three worked examples | 15 | first
read | six-steps | Six steps and a clock: how to answer | 16 | first
break | | A short walk through the flat | 5
do | try-notes | Your turn: a page for sharing notes | 30 | first
read | solve-notes | Solution: a page for sharing notes | 16 | first
say | review-1 | Day 1 out loud | 21
::

The minutes are counted for slow, careful reading, with the questions at the end of each lesson. Videos are extra: watch one when a page is still not clear, or in the evening.

## After today you can
- say what happens in a system design interview, and what they want to hear from you,
- walk through the way from a tap on the phone to the database and back,
- name the ten parts that almost every big system is made of,
- turn "ten million users" into requests per second and terabytes,
- answer a small question from start to end in six steps.

## The big picture
You will see this picture every day. The red parts are the ones of the day. Today you meet all of them for the first time, and one stands in the middle.

::flow Almost every big system looks like this
User:c@0,1 | DNS:s@1,0 | Load balancer:lb@1,1 | CDN:cache@1,2
App servers:hl@2,1 | Cache:cache@2,0 | Queue:q@2,2
Database:db@3,0 | File storage:st@3,1 | Workers:w@3,2
User > DNS
User > Load balancer
User > CDN
Load balancer > App servers
App servers > Cache
App servers > Database
App servers > File storage
App servers > Queue
Queue > Workers
::

## How to learn it so that it stays
Reading feels good, but in the interview nobody asks you to read. So after each lesson do this:

::flow Two minutes after each lesson
Read the lesson:s@0,0 | Close the page:s@1,0 | Say it in 3 sentences:hl@2,0
Look again:ok@2,1 | Next lesson:s@1,1
Read the lesson > Close the page
Close the page > Say it in 3 sentences
Say it in 3 sentences > Look again: what did you miss?
Look again > Next lesson
::

It feels strange to talk to the wall. Do it anyway. The words must have been in your mouth before they are needed.

::stack You have more time, or less?
cols: Today you have | Do this
{warm} Two hours | Only the lines with the red mark. The others can wait for a quiet day
{good} Three hours | The whole timetable
{tcp} Four hours | Also watch one video for each lesson that felt hard
::

> tip: The warm-up questions|At the bottom of this page are six questions. Today they only show what you already know. A wrong answer is no problem: tonight you will know all of them. From tomorrow on, the quick questions are about the days before.

!! I start simple, say what each part is for, and make it stronger only where it breaks.
!! I would like to ask a few questions before I draw.
!! Every part solves one problem and brings a new one, so I say both.

?? What is a server?
A computer (or a program on it) that waits for questions from others and answers them.
?? What does a database do?
It keeps facts so that they survive a restart and can be found again quickly.
?? What is an API?
The agreed list of things that one program may ask another program.
?? Your app has many more readers than writers. Which helper comes to your mind?
A cache: a small, very fast memory with the answers that are asked for most.
?? How many seconds does a day have, roughly?
86,400. For quick sums we take 100,000.
?? Why is one single computer a risk?
When it breaks, everything is gone for everybody at the same moment.
