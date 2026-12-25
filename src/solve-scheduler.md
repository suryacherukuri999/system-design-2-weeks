title: Solution: a job scheduler
sum: A clock that never works itself, a queue, workers with tasks on loan, and a clean answer to "what if it runs twice?". The full answer in six steps.
words: job scheduler solution cron cron job distributed scheduler skip locked due time dag airflow time zone design answer
---
## 1. Ask (4 minutes)
"Teams give us tasks: once at a time, or again and again. We start them at most two seconds late. We never forget one, also after a crash. Running twice we avoid, but it can happen, so each task gets a number and must bear a repeat. Tasks that wait for others come at the end, if there is time. Is that right?"

::stack What we agreed on
cols: What it must do | How well
{plain} Run a task at its time | At most 2 seconds late
{good} Never forget one | Also if any machine dies
{plain} Repeat: "every night at two" | Also when the clocks change
{plain} Show the state of a task | Waiting, running, done, failed
::

## 2. Rough numbers (3 minutes)
::steps The full hour is the problem
Tasks | 100 million a day / 100,000 | 1,000 per second
At 9:00:00 | everybody chooses the full hour | 100,000 in one second
Space | 100 million × 500 bytes | 50 GB per day
Workers | 1,000 per second × 1 second each | 1,000 at the same time, more at 9:00
::

"The average is easy for one database. The difficult second is nine o'clock."

## 3. API and data (4 minutes)
::note The calls
POST /tasks { "when": "24 Dec 09:00", "zone": "Europe/Paris", "do": {...} } || once
POST /tasks { "rule": "every day 02:00", "zone": "Europe/Paris", "do": {...} } || again and again
GET /tasks/42 || when, state, how many tries
DELETE /tasks/42 || changed your mind
::

::tables The rule, and the single runs
[tasks] id, rule, zone, what
41, every day 02:00, Europe/Paris, backup
42, once, Europe/Paris, email to Anna
[runs] run, task, due, state
r1, 41, 24 Dec 02:00, done !ok
r2, 41, 25 Dec 02:00, waiting
r3, 42, 24 Dec 09:00, running !warm
::

"For 'every night' there is only the **next** run in the table. When it starts, the one after it is written, in the same transaction."

## 4. The drawing (8 minutes)
::flow The clock only throws tasks into the queue
Other teams:c@0,0 | API:s@1,0 | Tasks and runs:db@2,0
Workers:w@0,1 | Queue:q@1,1 | Clocks:hl@2,1
Other teams > API: new task
API > Tasks and runs
Tasks and runs > Clocks: due now
Clocks > Queue
Queue > Workers
Workers ~> Tasks and runs: done, or failed
::

"I go through it. A team saves a task. The clocks ask every second: 'what is due?' They mark these runs and put them into the queue. The workers take them out and do the work. At the end they write 'done'. The clock itself never works. If it did, one long task would hold up all others."

## 5. Go deep (11 minutes)
### Finding what is due
::cells An index on state and time: what is due lies at the beginning
row Due: 8:59:58:hot, 9:00:00:hot, 9:00:00:hot, 9:00:05, 9:15:00, 26 Dec
brace 0-2: take these
brace 3-5: not yet, do not even look
::

"The question is: all runs that are waiting, with a time before now, at most 1,000 at once. With the index the database reads only these rows, although a hundred million others wait behind them."

### Several clocks, no task twice
::seq Take it and mark it in one step
Clock A | Tasks and runs | Clock B
0>1: r3: waiting becomes queued
1+>0: 1 row, it is yours
2=>1: r3: waiting becomes queued
1=>2: 0 rows, already taken
0: puts r3 into the queue
::

"If clock A dies between the mark and the queue, r3 would hang. So a run that has been 'queued' for more than a minute is made 'waiting' again."

### Nine o'clock
"100,000 in one second. First, the runs are cut into 100 parts, and each clock looks after some of them. Second, the clocks look **ahead**: each minute they load the runs of the next five minutes into memory, sorted by time. Then the database does not even notice nine o'clock. And third, tasks that need not be exact get up to a minute of chance."

::bars Runs per second at nine o'clock
All at once | 100,000 | 100000 | hot
Spread over 60 seconds | 1,700 | 1700 | good
::

### A worker dies
::seq On loan, with a sign of life
Queue | Worker 1 | Worker 2
0>1: r3, you have 60 seconds
1>0: still working (every 20 s)
1>0: still working
1!: dies
wait 0: 60 seconds without a sign
0>2: r3, you have 60 seconds
2+>0: done
::

"The task is only on loan. This is the lease from day 5. But perhaps worker 1 was not dead, only slow. Then r3 runs **twice**. I cannot exclude that, nobody can. So each run carries its number: 'send the email with the number r3'. The email service has seen r3 already and does nothing."

### Trying again
::lanes Longer and longer pauses
x: 0, 1 min, 2 min, 3 min, 4 min, 5 min, 6 min, 7 min, 8 min
lane Run r3 :: 0-0.4 1:hot; 1-1.4 2:hot; 3-3.4 3:hot; 7-7.4 4:ok
::

"Longer and longer pauses, because a service that is down does not need a hundred knocks a minute. After five tries it goes to the problem cases, and the team gets a message."

### Questions they like
::stack Three tricky ones
cols: They ask | You say
{plain} "We were down from 1:50 to 2:20. What about the backup at 2:00?" | "It is still there as 'waiting'. The clock finds it at 2:20: late, but not forgotten. For 'every minute' I run only the newest one"
{plain} "In spring there is no 2:30 at night" | "So I keep the time zone with the task and calculate the next run from it. The result is stored in UTC, the world time"
{plain} "One customer has a million tasks at 9:00" | "Then the others wait behind them. So each customer has a queue, and the workers take from them in turn"
::

### When something breaks
::stack Four bad days
cols: What happens | What we do
{plain} A clock dies | The others take over its parts. All runs are in the database
{plain} A worker dies | The loan ends, another worker takes the task
{plain} The queue is full at 9:00 | More workers. Urgent tasks have their own queue
{plain} The database is down | A follower takes over. Some seconds late, nothing lost
::

## 6. Finish (2 minutes)
1. "The weakest point is the full hour. I would tell the teams to say how exact they need it."
2. "I watch how late the tasks start, how many failed, and the age of the oldest message in the queue."
3. "With more time: tasks that wait for other tasks. When one ends, I look which ones have waited for it, and start those that have everything they need."

## Compare with your sheet
::stack One point for each line
cols: Did you have it? | Why it matters
{good} Clock and workers are two things | This is the main idea
{good} The full hour, not only the average | You think about the peak
{good} One conditional update for several clocks | The tool from days 4, 10 and 11
{good} On loan, and it may run twice | Honest, and right
{good} Only the next run is written | "For ever" fits into one row
::

## The official words
| They say | It means |
| **Cron expression** | Five fields that say when |
| **SKIP LOCKED** | Take the next free row, do not wait for a locked one |
| **At least once, idempotent** | It may run twice, so twice must do no harm |
| **DAG (Airflow)** | Which job waits for which |

!! The clock only finds what is due and puts it into a queue. The workers do the work.
!! A task is on loan. Without a sign of life somebody else gets it, so it may run twice and must bear that.
!! For repeated tasks I write only the next run, calculated in the time zone of the task.

?? Why does the clock not do the work itself?
One long task would hold up all others that are due.
?? How do several clocks avoid taking the same run?
One conditional update: "waiting becomes queued". Only one of them changes a row.
?? Why may a task run twice, although you have a loan?
The first worker was perhaps only slow. From outside you cannot see the difference.
?? How do you store "every night at two"?
One row for the rule, and only the next run. When it starts, the one after it is written.
?? What takes the pressure away at nine o'clock?
Many parts, looking ahead into memory, and a little chance for tasks that need not be exact.
