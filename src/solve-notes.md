title: Solution: a page for sharing notes
sum: The same question, answered in six steps, the way you would say it at the whiteboard. Compare it with your sheet.
words: pastebin design solution step by step short code expiry notes text sharing answer
---
This is **one** good answer, not the only one. Read it with your own sheet next to you, and mark three things: what you had too, what you forgot, and what you did differently and would still defend.

## 1. Ask
"I see three functions: write a note and get a link, open a link, and notes disappear after the time that the writer chose. Login and editing I leave out. All right?"

::stack What we agreed on
cols: What it does | How well
{plain} Write a note, get a link | 1 million new notes a day
{plain} Open a link, read the note | 10 million reads a day, under 200 ms at p99
{plain} A note disappears after a day, a month or a year | A saved note must not be lost, and nobody can guess a link
::

## 2. Rough numbers
::steps Spoken aloud, in one minute
New notes | 1 million a day / 100,000 | 10 per second, 30 at the peak
Reads | 10 times more | 100 per second, 300 at the peak
Texts | 1 million × 10 KB | 10 GB a day, 3.65 TB a year
Facts about the notes | 365 million rows × 200 bytes | 73 GB a year
::

"These are small numbers. One database is enough, and two or three app servers. The only large thing is the texts." Saying that something is **small** is worth as much as saying that it is big.

## 3. API and data
::note Two calls
POST /notes { "text": "Dear all ...", "days": 30 } || answer: your link is nt.io/x7Kp2mQa
GET /x7Kp2mQa || answer: the text, or: this note does not exist
::

::tables One table for the facts. The text is not in it
[notes] code, text_address, created, valid_until
x7Kp2mQa, files/x7Kp2mQa, 2026-03-01, 2026-03-31 !hot
b9TqL4rW, files/b9TqL4rW, 2026-03-01, 2026-03-02
::

## 4. The drawing
"I begin with the simplest thing that works."

::flow First version
User:c@0,0 | Load balancer:lb@1,0 | App servers:s@2,0 | Database:db@3,0
File storage:st@3,1
User > Load balancer
Load balancer > App servers
App servers > Database: facts
App servers > File storage: text
::

"Now I walk one note through it." Writing first:

::seq Anna writes a note
Anna | App server | File storage | Database
0>1: here is my text, 30 days
1: rolls the dice: x7Kp2mQa
1>2: keep this text as x7Kp2mQa
2+>1: saved
1>3: new row for x7Kp2mQa
3+>1: saved
1+>0: nt.io/x7Kp2mQa
::

**Why the text first, and then the row?** If the server dies in between, there is a text that nobody knows. That is only a little rubbish. The other way round, Anna would have a link that leads to nothing.

Now reading. Some notes are read by thousands of people within an hour, so a cache helps:

::seq Ben opens the link
Ben | App server | Cache | Database and files
0>1: GET /x7Kp2mQa
1>2: x7Kp2mQa?
2=>1: not here
1>3: x7Kp2mQa?
3>1: the text, valid until 31 March
1~>2: keep it for an hour
1+>0: the text
--- the next reader
0>1: GET /x7Kp2mQa
1>2: x7Kp2mQa?
2+>1: the text
1+>0: the text || about 1 ms of work
::

A note never changes. So a copy in the cache can never be wrong, only out of date when its time is over. The app server checks "valid until" each time.

::flow The finished design
User:c@0,0 | Load balancer:lb@1,0 | App servers:s@2,0 | Popular notes:cache@3,0
Cleaner, at night:w@1,1 | Database:db@2,1 | File storage:st@3,1
User > Load balancer
Load balancer > App servers
App servers > Popular notes: 1. here?
App servers > Database: 2. facts
App servers > File storage: 2. texts
Cleaner, at night ~> Database: old rows
::

## 5. Go deep: the link
"The hard place is the code. It must be unique, short, and nobody may guess it."

::stack Three ways to make the code
cols: Way | Good | Bad
{hot} Count: 1, 2, 3 ... | Never double | Everybody can guess the next note. Not here!
{warm} Let the writer choose | Easy to remember | "test" is taken since the first day
{good} **Roll the dice: 8 random characters** | Cannot be guessed | Could be taken already, so we must check
::

"Each place can be one of 62 characters: a to z, A to Z, 0 to 9. With 8 places there are 62⁸, about 218 trillion codes."

::bars How many different codes?
scale: log
6 characters | 57 billion | 56800235584
7 characters | 3.5 trillion | 3521614606208
8 characters | 218 trillion | 218340105584896 | good
In use after a year | 365 million | 365000000 | hot
::

"After a year we use 365 million of them, so the chance that a new code is taken is about 1 in 600,000. I tell the database: this column allows no value twice. If it refuses, the app server rolls again. That is all."

### Three more questions they could ask
- **What if a program tries random links?** 1 of 600,000 tries is a hit. With 1,000 tries a second somebody's note opens every ten minutes! So an address that asks for many codes that do not exist is stopped. Or we take 12 characters: then only 1 of 9 trillion tries is a hit.
- **What if the database dies?** A follower has the same rows and takes over. The texts lie in file storage, which keeps several copies by itself.
- **What if somebody writes a million notes with a program?** We count per address and allow, for example, 10 notes a minute.

## 6. Finish
"The weakest place is the single leader of the database. For 100 times more notes I would cut the rows into shards by the code. I would watch the errors, and how often the cache has the answer."

## Compare with your sheet
::stack What counts, and what does not
cols: You have | That means
{good} Another store for the texts, with a reason | Fine. 10 KB in the database works too, for a while
{good} No cache, because the numbers are small | Fine, if you **said** it
{warm} Shards, five data centres | Too much. Who asked for that at 100 reads a second?
{hot} No word about how the code is made | Read step 5 again. That was the heart of the question
::

!! The text goes into file storage and only the facts into the database, because the texts are 50 times larger than the facts.
!! I first save the text and then the row, so a crash can leave rubbish, but never a link to nothing.
!! The code is random, and the database refuses doubles. So I need no counter, and nobody can guess a link.

?? Why not simply number the notes 1, 2, 3?
Then everybody could open the note of a stranger by trying the next number.
?? Why is caching so easy here?
A note never changes, so a copy can never be wrong. It only ends when its time is over.
?? What happens if the server dies after saving the text but before writing the row?
A text without a row stays behind. Nobody sees it, and the cleaner can remove it later.
?? Which number showed that one database is enough?
30 writes and 300 reads per second at the peak, and 73 GB of rows a year.
?? What would you change for 100 times more notes?
Followers for reading, and shards by the code when the writes or the size become too much for one leader.
