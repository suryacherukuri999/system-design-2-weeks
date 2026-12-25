title: Day 2: today's plan
sum: How computers find each other, how they talk, how the talk is locked, and who stands between the user and your program.
words: plan day 2 timetable schedule warm up quick questions
---
Yesterday you saw the whole trip from the phone to the database, once and quickly. Today you walk the first half again, slowly: everything that happens **before** your own program begins to work. These boxes stand in every picture you will ever draw. After today you can also explain them.

::cells Where you are
row Week 1: 1:ok, 2:hot, 3, 4, 5, 6, 7
row Week 2: 8, 9, 10, 11, 12, 13, 14
::

## The stations of one request
::flow Press a box to open its lesson
User:c@0,0 | DNS, name to number:hl@1,0 | IP, find the machine:hl@2,0
HTTP, ask and answer:hl@0,1 | TLS, lock the line:hl@1,1 | TCP, open a line:hl@2,1
Load balancer, share the work:hl@0,2 | CDN, a copy near you:hl@1,2
User > DNS, name to number
DNS, name to number > IP, find the machine
IP, find the machine > TCP, open a line
TCP, open a line > TLS, lock the line
TLS, lock the line > HTTP, ask and answer
HTTP, ask and answer > Load balancer, share the work
HTTP, ask and answer > CDN, a copy near you: photos
href DNS, name to number=dns.html | IP, find the machine=addresses.html | TCP, open a line=tcp-udp.html | TLS, lock the line=https.html | HTTP, ask and answer=http.html | Load balancer, share the work=load-balancer.html | CDN, a copy near you=cdn.html
::

## The three hours of today
::plan Today's timetable
read | day-2 | This plan and questions about yesterday | 11 | first
read | addresses | Addresses and ports: the machine and the program | 14
read | tcp-udp | TCP and UDP: careful or quick | 13 | first
break | | Stand up, drink some water | 5
read | dns | DNS: from a name to a number | 13 | first
read | http | HTTP: asking and answering | 15 | first
read | https | HTTPS: nobody can listen | 14
break | | A short walk through the flat | 5
read | load-balancer | The load balancer: sharing the visitors | 14 | first
read | cdn | CDN: a copy in a city near you | 14 | first
break | | Stand up again | 5
do | try-enter | Your turn: "What happens when you press Enter?" | 20 | first
read | solve-enter | The answer: in one minute, and in ten | 14 | first
say | review-2 | Day 2 out loud | 21
::

## After today you can
- say how a name becomes a number, and why a change needs time to arrive,
- choose between TCP and UDP, with a reason,
- read a request and its answer line by line, and pick the right status code,
- explain what the little lock in the browser means,
- say how a load balancer chooses, and what happens when it dies itself,
- bring photos and pages near to the users,
- answer the famous question "What happens when you press Enter?" for one minute or for ten.

## Where we are in the big picture
::flow Today: the three parts at the front door
User:c@0,1 | DNS:hl@1,0 | Load balancer:hl@1,1 | CDN:hl@1,2
App servers:s@2,1 | Cache:cache@2,0 | Queue:q@2,2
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

## Learn each part with four questions
Facts about a part are easy to forget. Four questions keep them together. Ask them for each box today, and for all the boxes of the next days.

::steps The same four questions for every part
What is it for? | One sentence, without the name of a product
What happens without it? | Then you know when you do **not** need it
How does it break? | And what do the users see then?
What does it cost? | Time, money, old data, or more work for you
::

## Warm up: what is left from yesterday?
Say the minutes for each step before you open the questions below.

::steps The six steps of the talk. How many minutes?
Ask | Three functions, and how well | ? min
Rough numbers | Per second, and space | ? min
API and data | Few calls, few tables | ? min
The drawing | From the user to the disk | ? min
Go deep | The hard places | ? min
Finish | Weak points, what comes next | ? min
::

!! Between the user and my program stand DNS, the CDN and the load balancer. Each one has a different job.
!! For each part I can say what it is for, and what happens when it breaks.
!! Most of the waiting on a first visit happens on the way, so I look there first.

?? The six steps with their minutes?
Ask 5, rough numbers 3, API and data 4, the drawing 13, go deep 17, finish 3.
?? 20 million requests a day. How many per second, and at the peak?
About 200 per second. Times 3 for the peak: about 600.
?? The database is slow because of too many reads. Name two things that help.
A cache in front of it, and followers (copies for reading).
?? What does stateless mean, and why is it good?
The server keeps nothing about earlier requests. So any server can answer, and one more or less is no problem.
?? Where do photos lie, and what does the database know about them?
In file storage. The database only keeps their address.
?? 99.9% available: how long may it be down in a year?
About 8.8 hours.
?? How do you explain a choice in one sentence?
I need, so I take, because, and the price is.
