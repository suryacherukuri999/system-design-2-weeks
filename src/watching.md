title: Monitoring: how you know that something is wrong
sum: The page is slow. Which page, for whom, since when, and why? Three kinds of eyes, four numbers for each service, and alarms that people take seriously.
words: monitoring observability metrics logs traces prometheus grafana opentelemetry golden signals alert alerting health check liveness readiness on call
---
At the end of many interviews there is this question: "And how would you know that it works?" The weak answer is "we have logs". Here is a strong one, in ten minutes. The official words are **monitoring** (watching the numbers) and **observability** (being able to find out why).

> ex: At the doctor|The **metrics** are the thermometer: 39.5 degrees, something is wrong. The **trace** is the X-ray picture: here is the place. The **log** is the file of the patient: exactly this happened at 14:03.

::stack Three kinds of eyes
cols: | What it is | It answers
{good} **Metrics** | Numbers over time | Is something wrong? Since when?
{tcp} **Traces** | The way of one request through all services | Where does it hang?
{eth} **Logs** | Single events in words | What exactly happened?
::

They belong together. Each request gets a number at the door, and every service passes it on. With this number you jump from one eye to the next.

## Metrics: four numbers for each service
::stack Four numbers for every service
cols: Signal | Question | Example
{tcp} **Traffic** | How much is going on? | 2,000 requests per second
{hot} **Errors** | How many go wrong? | 0.2%
{eth} **Latency** | How long does it take? | p99 = 300 ms
{ip} **Saturation** | How full is it? | Processor 65%, queue 120 long
::

If you remember one thing from this page, take this table. Say it for your own design: "I watch traffic, errors, p99 and how full it is." And then add **one number that belongs to your product**: messages that arrive within a second, drivers found within 30 seconds, tickets sold per minute. This last one shows that you have understood the product.

::flow From the server to the picture, and to the alarm
Server 1:s@0,0 | Collector (Prometheus):hl@1,0 | Pictures (Grafana):ok@2,0
Server 2:s@0,1 | Rules:s@1,1 | Phone of the team:bad@2,1
Server 1 > Collector (Prometheus): numbers
Server 2 > Collector (Prometheus)
Collector (Prometheus) > Pictures (Grafana)
Collector (Prometheus) > Rules
Rules => Phone of the team: too many errors!
::

Do not watch the average. It hides the slow ones (day 1). Watch p99.

## Traces: where does it hang?
::lanes "Show my order" took 480 ms. Where?
x: 0, 100 ms, 200 ms, 300 ms, 400 ms, 500 ms
lane Front door :: 0-4.8 480 ms:cool
lane Orders :: 0.2-4.7 450 ms:cool
lane Login check :: 0.3-0.7 40:ok
lane Database :: 0.8-1.2 40:ok
lane Delivery :: 1.3-4.6 330 ms:hot
::

You see at once: delivery is the slow one. You also see that it starts only when the database has finished. Could both run at the same time?

## Logs: write them for a machine
"Payment failed for order 7" is hard to search. Write fields:

::note Good: fields instead of sentences
{ "time": "14:03:07", "level": "error", || when, and how bad
  "request": "abc", || leads to all other lines of this request
  "order": 7, "message": "payment failed", || whom, and what
  "reason": "timeout", "ms": 3000 } || why
::

Never write passwords, card numbers or tokens into a log. Many people can read logs.

## Alarms that people take seriously
At three in the morning a phone rings. Such an **alert** is only right if somebody must do something **now**.

::stack Good and bad alarms
cols: Bad | Better
{plain} "Processor of server 14 is at 90%" | "For 5 minutes now, 2% of all payments have been failing"
{plain} Rings 40 times a night | Rings only when users are really hurt
{plain} "Error!" | "Payment: errors 2%. Here is the picture, here is what to do"
::

So wake people for what the **users** feel: errors, slowness. The processor that is 90% busy belongs on a screen, and you look at it when you search for the reason.

## Is this server healthy?
::stack Two different questions
cols: | Alive? (liveness) | Ready? (readiness)
{plain} Asks | Does the program still react? | Can it take requests right now?
{plain} If not | Start it again | Send it no requests for the moment
{plain} Example | It hangs in an endless loop | It has just started and is still loading
::

> warn: Do not ask the database in "alive?"|If the database is gone for a minute, all servers would say "not alive", and all would be started again at the same moment. That makes everything worse.

## From the alarm to the reason
::steps A usual evening
The phone rings | Payments: 4% errors since 19:42 | metric
Which part? | Only the servers in Mumbai | metric
What changed at 19:40? | A new version went out | list of changes
First stop the pain | Back to the old version, errors go away | 19:51
Then understand | Traces hang at the currency service | trace
Why? | Log: "timeout is 30 ms" (it should be 300) | log
Learn | A test for it, and a check on settings. Nobody is blamed | write-up
::

Look at the fourth line. First stop the pain, then search for the reason. Say this sentence, it shows experience.

## The official words
| They say | It means |
| **Golden signals** | Latency, traffic, errors, saturation |
| **OpenTelemetry** | The common standard for all three |
| **SLO, error budget** | The goal, and how much may still go wrong |
| **On call** | Who is woken up |
| **Canary, blue green, rolling** | A few users first, two sets, or one machine after the other |

!! For each service I watch traffic, errors, p99 and how full it is, and one number that belongs to the product.
!! Metrics say that something is wrong, traces say where, logs say why. One number for each request ties them together.
!! I wake people for what users feel, and the first step is always to stop the pain.

?? What are the four numbers for every service?
Traffic, errors, latency (p99), and how full it is.
?? A request goes through six services and is slow. What helps you most?
A trace. It shows how long each service took.
?? What is the difference between "alive" and "ready"?
Not alive: start it again. Not ready: send it no requests for the moment.
?? The alarm rings. What do you do first?
Stop the pain, for example go back to the old version. Then search for the reason.
?? Which product number would you watch for a ticket shop?
For example how many holds become a sale, or tickets sold per minute.
