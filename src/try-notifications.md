title: Your turn: design a notification service
sum: "Your parcel is here." One service sends push messages, emails and texts for the whole company, never twice, and also 50 million at once. 30 minutes.
words: practice design notification service push email sms exercise hints your turn
clock: 30
---
This question is loved because it looks boring and is full of queues. Everything of today is in it: workers, doubles, retries, and a neighbour who is down.

> note: The question|"Design a service that sends messages to our users: push messages on the phone, emails and texts. All teams of the company will use it."

::seq From outside
Shop team | Our service | Anna
0>1: tell user 7: "Your parcel is here"
1+>0: accepted
1>2: push message on the phone
1>2: email
::

## Your clock
::lanes 30 minutes
x: 0, 5, 10, 15, 20, 25, 30
lane Ask :: 0-0.8 4 min:cool
lane Numbers :: 0.8-1.4 3 min:cool
lane API and tables :: 1.4-2 3 min:cool
lane Drawing :: 2-3.6 8 min:ok
lane Go deep :: 3.6-6 12 min:hot
::

When it rings, take two more minutes for the finish: the weakest place, what you would watch, and what you would do next.

## If you ask, you get these answers
::stack The interviewer answers
cols: You ask | They answer
{plain} How many messages a day? | 100 million, all kinds together
{plain} Are there large campaigns? | Yes. Marketing sends 50 million in half an hour
{plain} What must be quick? | A login code: within 5 seconds. A parcel message: a minute. Advertising: whenever
{plain} Who really delivers? | Other companies: Apple and Google for push, one for email, one for texts
{plain} May a message come twice? | Please not. And it should not get lost
{plain} Can people switch things off? | Yes, for each kind of message. And nothing at night, except login codes
::

## Draw this, and fill the gaps
::flow One entrance, several roads
Any team:s@0,1 | Our app servers:hl@1,1
? (1):x@2,0 | ? (2):x@3,0
? (3):x@2,1 | ? (4):x@3,1
Settings of the users:db@1,2 | ? (5):x@2,2 | ? (6):x@3,2
Any team > Our app servers
Our app servers > Settings of the users
Our app servers > ? (1): push
Our app servers > ? (3): email
Our app servers > ? (5): text
? (1) > ? (2)
? (3) > ? (4)
? (5) > ? (6)
::

## The heart of the question
::lanes 12:00: advertising to 50 million people. 12:01: Anna wants to log in
x: 12:00, 12:10, 12:20, 12:30
lane One queue :: 0-3 50 million adverts:hot
lane Code of Anna :: 0.1-3 waits behind all of them:warm
mark 0.1: wants to log in
::

She needs her code within five seconds. What do you change?

## When the clock has rung
::steps You are good if you have this
Two numbers | the normal day, and the campaign
Check before sending | does Anna want it, is it night?
A road for each kind of delivery | and a reason for it
The quick road for login codes | that adverts can never fill
Not twice, not lost | and what if the email company is down?
::

!! Who really delivers are other companies. So I plan for the day when one of them is down.
!! Urgent messages get their own road. It must be empty when they need it.
!! At least once from the queue, and a number for each message, so that nobody gets it twice.

?? Hint 1: How many per second?
100 million a day are 1,000 per second. And the campaign: 50 million in 30 minutes, that is 1,800 seconds.
?? Hint 2: What if the email company is down for an hour?
The emails must wait. But the push messages must not wait behind them.
?? Hint 3: How does the login code get past the adverts?
Think of the fast lane on a road that only the ambulance may use.
?? Hint 4: A worker sends the email and dies before it says "done". What now?
The message comes again. Who could notice that this number was sent already?
?? Hint 5: 50 million rows in one go?
No. One row "campaign 9" first. Then somebody cuts it into parcels of 1,000 people.
