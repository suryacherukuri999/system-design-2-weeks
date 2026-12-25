title: Your turn: "What happens when you press Enter?"
sum: The most asked warm-up question of all. Nothing to draw first: you tell a story, and you decide how deep it goes. 15 minutes.
words: practice what happens when you type google.com and press enter interview question your turn hints
clock: 15
---
This question is asked in phone calls, at the start of long interviews, and by people who want to see whether you really understand the network. The good thing: you know the question beforehand.

> note: The question|"I type shop.example.com/shoes into my browser and press Enter. What happens, until I see the page?"

It has no end: you could talk for an hour. So it is also a test of **order** and of **choosing**. First tell the whole trip in one minute. Then ask: "Shall I go deeper somewhere?"

::flow Not like this, but like this
Enter#1:t@0,0 | 10 minutes about DNS:bad@1,0 | "Sorry, our time is over":bad@2,0
Enter#2:t@0,1 | The whole trip in 1 minute:ok@1,1 | "Where shall I go deeper?":ok@2,1 | 2 or 3 stops with details:ok@3,1
Enter#1 > 10 minutes about DNS
10 minutes about DNS > "Sorry, our time is over"
Enter#2 > The whole trip in 1 minute
The whole trip in 1 minute > "Where shall I go deeper?"
"Where shall I go deeper?" > 2 or 3 stops with details
::

## Your clock
::lanes 15 minutes
x: 0, 3, 6, 9, 12, 15
lane Write the stations :: 0-1 3 min:cool
lane Say it in 1 minute, twice :: 1-2 3 min:ok
lane Three stops, deeper :: 2-4 6 min:hot
lane Draw it :: 4-5 3 min:ok
::

## Your sheet: the stations
Write down what happens at each question mark, and how long it takes. Say 80 ms for one trip there and back.

::steps Fill in the question marks
The browser reads the address | It looks for a copy of its own | ? ms
Name to number | Who is asked, in which order? | ? ms
Open a line | Three messages | ? ms
Lock it | What is shown, what is agreed? | ? ms
Ask | What stands in the request? | ? ms
In the data centre | Load balancer, app server, cache, database | ? ms
Answer and draw | Which code, and what else is loaded? | ? ms
::

## Now draw it
::flow Who stands at the question marks?
Browser:c@0,1 | ? (1):x@1,0 | ? (2):x@1,1 | ? (3):x@1,2
App server:s@2,1 | ? (4):x@3,0 | ? (5):x@3,1
Browser > ? (1): name?
Browser > ? (2): GET /shoes
Browser > ? (3): photos
? (2) > App server
App server > ? (4): first look here
App server > ? (5): then here
::

## What they like to ask next
Think of an answer to each one before you turn the page.

::stack They pick one of these
cols: They ask | You need
{tcp} "What if the name was looked up a minute ago?" | the memories on the way, TTL
{ip} "Why three messages and not two?" | the handshake
{app} "How does the browser know that this is the real shop?" | the certificate
{eth} "The page is slow. How do you find out why?" | the stations with their times
{hot} "One of the servers has just died. What do I notice?" | health checks
::

Now start the clock. Speak aloud, also when it feels silly.

!! I tell you the whole trip in one minute first, and then you tell me where to go deeper.
!! The browser first looks at home: its own copies, the known addresses, the open lines.
!! For each station I can say what it does, how long it takes and how it can break.

?? Hint 1: In which order do the stations come?
Address, number, line, lock, question, work, answer, drawing.
?? Hint 2: What happens before anything leaves the computer?
The browser cuts the address into pieces and looks whether it still has a fresh copy, a known number, an open line.
?? Hint 3: How do I get to one minute?
One sentence for each station, no details. About seven sentences.
?? Hint 4: What can I say about the times?
DNS some ms to 100 ms, TCP one trip, TLS one trip, question and answer one trip, and the work on the server perhaps 50 ms.
?? Hint 5: What do most people forget?
The load balancer and the CDN, the many further files, and what is skipped on the second visit.
