title: Solution: Ticketmaster
sum: A waiting room for a million people, one UPDATE that sells each seat only once, and the right order of holding and paying. The full answer in six steps.
words: ticketmaster solution ticket booking seat map virtual queue design answer
---
## 1. Ask (4 minutes)
"People look at concerts, choose numbered seats, hold them for ten minutes, and pay. At most four tickets for one person. The hard cases are two people who want the same seat, and one million people at 10 o'clock. Selling again and changing prices I leave out. Is that right?"

::stack What we agreed on
cols: What it must do | How well
{plain} Look at concerts and seats | Quick, may be some seconds old
{good} Buy seats | Never the same seat twice
{hot} The famous concert | 1 million people for 50,000 seats, and the site stays up
::

## 2. Rough numbers (3 minutes)
::steps A normal day is easy, one morning is not
Normal | 1 million tickets a day / 100,000 | 10 per second
The rush | 1 million people press "reload" every 2 seconds | 500,000 per second
Real buyers | 50,000 seats / 2.5 tickets each | 20,000 people
Let them in | 10,000 people inside, each stays 5 minutes | 2,000 per minute
So the sale takes | 20,000 buyers / 2,000 per minute | 10 minutes at least
::

"This is my most important insight: of one million people, only 20,000 can buy anything at all. So the work is not to serve a million buyers. The work is to keep 980,000 people happy outside."

::bars What the database must do, writes per second
If all may come in | 500,000 | 500000 | hot
Behind the waiting room | about 170 | 170 | good
scale: log
::

"2,000 people per minute are 33 per second, and each makes about five writes: some tries, the hold, the sale. One normal database can do that while it sleeps."

## 3. API and data (4 minutes)
::note The calls
GET /shows/7 || the page, from the CDN
GET /shows/7/seats || the plan, at most two seconds old
POST /shows/7/holds { "seats": ["A5", "A6"] } || hold 88 until 10:15, or "just gone"
POST /holds/88/pay { "card": "card_x71", "key": "order-501" } || the tickets
GET /queue/7/now || from the CDN: the number that may come in
::

::tables Each seat is one row
[seats] show, seat, price, state, hold, until
7, A4, 80, sold, 85, 
7, A5, 80, held, 88, 10:15 !hot
7, A6, 80, held, 88, 10:15 !hot
7, A7, 80, free, , !ok
[orders] id, person, hold, state, amount
501, Anna, 88, waiting for money, 160 dollars !warm
::

"With each new concert I make its rows, one for every seat. 50,000 rows are nothing."

## 4. The drawing (8 minutes)
::flow Everybody may look. Only a few at a time may buy
Fans:c@0,1 | CDN:cache@1,0
Waiting room:hl@1,1 | Booking:s@2,1 | Seats, SQL:db@3,1
Payments:x@2,2 | Queue:q@3,2 | Workers:w@3,3
Fans > CDN: look
Fans > Waiting room: buy
Waiting room +> Booking: 2,000 / min
Booking > Seats, SQL: hold, sell
Booking > Payments: 160 dollars
Seats, SQL ~> Queue: outbox
Queue > Workers: ticket, email
::

"I go through it. Pictures, texts and the plan of the seats come from the CDN. Who wants to buy a famous concert goes through the waiting room and gets a pass for ten minutes. The booking server holds the seats in the database with one conditional UPDATE. Then the payment. Then the seats are sold, and in the same transaction a row goes into the outbox. Workers make the tickets and send them."

## 5. Go deep (11 minutes)
### Never twice
::note The whole secret in one command
UPDATE seats SET state = 'held', hold = 88, until = 10:15 || for ten minutes
WHERE show = 7 AND seat IN ('A5', 'A6') || both, in one transaction
AND (state = 'free' || nobody has it
OR (state = 'held' AND until < now())) || or the time of the other one is over
::

"The answer must be **2 rows changed**. If it is 1, somebody has taken the other seat, and I roll back. An old hold counts as free, so no cleaning job is needed."

### Hold, reserve, sell, take
"In which order? First what is easy to take back, last what is not."

::seq Anna can never pay for a seat that she does not get
Anna | Booking | Seats, SQL | Payment company
0>1: pay, key order-501
1>3: **reserve** 160 dollars
3+>1: reserved
1>2: 88: held becomes sold
2+>1: 2 rows changed
1>3: now **take** it
1+>0: your two tickets
--- if the ten minutes were over
1=>2: 88: held becomes sold
2=>1: 0 rows
1>3: let the 160 go
1>0: sorry, too late. You have paid nothing
::

"A card can do this: first the money is only reserved, later it is taken. And if Anna presses twice, the key `order-501` makes it one payment."

### The waiting room
::steps From the door into the shop
Before 10:00 | Everybody who comes early waits on one page from the CDN
10:00 | All who are there get a number **by chance**. So nobody wins by pressing first
After 10:00 | Who comes later gets the next number, from a counter in Redis
Waiting | The phone reads one small file on the CDN: "now up to 18,000"
Your turn | A signed pass for this concert, valid for ten minutes
Sold out | The same small file says so, and everybody knows it within seconds
::

"One million numbers from Redis take about ten seconds. And one million phones that ask every ten seconds are 100,000 requests per second, but they all want the same small file. That is what a CDN is made for."

### The plan of the seats
"The state of 50,000 seats fits into two bits each: free, held, sold. That is about 12 KB. A worker writes this small file every two seconds, and the CDN gives it to everybody. A seat may look free and be gone. That is fine, the UPDATE decides. But 10,000 people press on row 1. So the first button is: **the best free seats for me**. Then the server chooses, and `SKIP LOCKED` keeps the servers out of each other's way."

### Many concerts
"Everything about one concert stays together, so the shard key is the show. A normal concert never sees the waiting room. It is switched on for the famous ones."

### When something breaks
::stack Four bad days
cols: What happens | What we do
{plain} The booking server dies after reserving the money | The seats fall free after ten minutes, and the reservation on the card ends by itself
{plain} It dies after "sold", before taking the money | The order stands in the database. A worker finds it and takes the money, with the same key
{plain} The payment company is down | Longer holds for those who are inside, and nobody new comes in
{plain} Robots buy everything | Four tickets for each person and card, a login before the queue, and a limit for each address
::

## 6. Finish (2 minutes)
1. "The weakest point is the payment company. It must be able to take our 2,000 buyers per minute, so I would ask it before the day. The waiting room can be made slower at any time."
2. "I watch how many holds become a sale, how long people wait, and how often somebody hears 'just gone'."
3. "With more time I would talk about selling tickets again, and about a fair way to stop dealers."

## Compare with your sheet
::stack One point for each line
cols: Did you have it? | Why it matters
{good} Two halves: exact selling, and the rush | You saw the real question
{good} The check inside the UPDATE, and a hold with an end | This is what they wait for
{good} A waiting room, with a sum for "how many" | Few people have the sum
{good} Reserve the money, sell, then take it | Shows that you think about failure
{good} The plan is only a hint | You know what may be old
::

## The official words
| They say | It means |
| **Double booking** | Two people get the same seat |
| **Seat hold (TTL)** | Kept for ten minutes, then free again |
| **Virtual waiting room** | A queue in front of the shop |
| **Idempotent payment** | A second click does not pay twice |
| **Read heavy** | Very many look, few buy |

!! Of a million people only 20,000 can buy. The waiting room lets in 2,000 per minute, and the database hardly notices the rush.
!! The seat is held with one conditional UPDATE and an end time. 0 rows changed means: somebody was quicker.
!! First hold the seat, then reserve the money, then mark it as sold, then take the money.

?? Why 2,000 per minute?
10,000 people can be inside, and each stays about 5 minutes. 10,000 / 5 = 2,000.
?? Who answers a million phones that ask "is it my turn?"
The CDN, with one small file that is the same for all. Each phone compares its own number.
?? Anna wants two seats, and the UPDATE says "1 row changed". What do you do?
Roll back. She wants both or none. Then offer her two others.
?? Why is the money first only reserved?
If the seat is gone in the meantime, the reservation is let go, and Anna has paid nothing.
?? How large is the file with the state of 50,000 seats?
Two bits each make 100,000 bits, about 12 KB.
