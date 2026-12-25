title: Day 14: today's plan
sum: Nothing new today. Two complete interviews, the 25 questions that come most often, three sheets for your desk, and a calm evening.
words: plan day 14 timetable schedule warm up quick questions last day
---
You know every box now, and you have gone through more than twenty designs. So today brings nothing new. Today you practise **speaking**, and you put the most important things onto three sheets of paper. Then you stop, early.

::cells Where you are
row Week 1: 1:ok, 2:ok, 3:ok, 4:ok, 5:ok, 6:ok, 7:ok
row Week 2: 8:ok, 9:ok, 10:ok, 11:ok, 12:ok, 13:ok, 14:hot
::

::stack What the pages of today are good for
cols: You want to | The page
{good} See a whole interview that goes well | A full mock interview: Instagram
{hot} See what a good person does when they get stuck | A full mock interview: food delivery
{tcp} Answer short questions quickly | The 25 questions, part 1
{ip} Have each famous design in five sentences | The 25 questions, part 2
{app} Find a number, a tool or a sentence at a glance | Three sheets for your desk
{eth} Know what to do tonight and tomorrow | The evening before
::

## The three hours of today
::plan Today's timetable
read | day-14 | This plan, and a look back at all days | 10 | first
read | mock-instagram | A full mock interview: Instagram | 25 | first
break | | Stand up, drink some water | 5
say | questions-1 | The 25 questions, part 1: the parts | 33 | first
break | | A short walk through the flat | 5
read | mock-food | A full mock interview: food delivery | 23
say | questions-2 | The 25 questions, part 2: the designs | 31 | first
break | | Eat something small | 5
read | sheet-numbers | Sheet 1: the numbers | 11
read | sheet-tools | Sheet 2: which tool when | 11
read | sheet-talk | Sheet 3: what to say, also when you are stuck | 13 | first
read | evening-before | The evening before | 12 | first
::

## After today you can
- lead a talk of 45 minutes from the first question to the last sentence,
- answer 25 famous questions, each in five sentences,
- stay calm when you do not know something, because you know what to do then.

## Where we are in the big picture
Everywhere. This is the whole course on one drawing. If you do not remember one of the boxes, the number behind it tells you the day.

::flow Every box, and the day on which you learned it
User:c@0,1 | DNS (2):s@1,0 | Load balancer (2):lb@1,1 | CDN (2):cache@1,2
App servers (3):s@2,1 | Cache (6):cache@2,0 | Queue (7):q@2,2
Database (4, 5):db@3,0 | File storage (6):st@3,1 | Workers (7):w@3,2
User > DNS (2)
User > Load balancer (2)
User > CDN (2)
Load balancer (2) > App servers (3)
App servers (3) > Cache (6)
App servers (3) > Database (4, 5)
App servers (3) > File storage (6)
App servers (3) > Queue (7)
Queue (7) > Workers (7)
::

## Warm up: where is the difficult place?
Every design of week 2 has one place that is really hard. Find it, and you know what to talk about for 17 minutes. Say one sentence for each. The answers are in the first question below.

::stack Six designs
cols: The question | The difficult place
{plain} Day 8: a chat like WhatsApp | ?
{plain} Day 9: a video site like YouTube | ?
{plain} Day 10: a ride service like Uber | ?
{plain} Day 11: a ticket shop | ?
{plain} Day 12: suggestions while you type | ?
{plain} Day 13: a document for many writers | ?
::

!! Every system has one or two difficult places. I look for them early and spend my time there.
!! I know the parts. So I can also design something that I have never seen before.
!! Speaking is a skill of its own. I practise it aloud, not in my head.

?? The six designs: where is the difficult place?
Chat: finding the server that holds the open line, and one order in each chat. YouTube: sending 210 Tbit per second, so the CDN. Uber: 250,000 positions per second, and one driver for one ride. Tickets: one seat, two people, and the rush. Suggestions: 900,000 questions per second at the peak, so the answers are prepared. Document: one order for all changes, and correcting the places.
?? 1 million a day: how many per second?
About 10. And at the peak three times as many.
?? What is the first thing you say after "Design X"?
"May I ask some questions first?" Then three functions, the size, and what matters most.
?? Which two things does a hold with an end time give you?
Nobody else gets the seat while Anna pays, and after a crash it becomes free by itself.
?? One region of three may die. How full may each one be?
At most two thirds.
?? What do you say about every box that you draw?
Which problem it solves, and what happens when it dies.
?? What is the difference between a metric, a trace and a log?
A metric says that something is wrong, a trace says where, a log says what exactly.
