title: The 25 questions, part 2: the designs
sum: Twelve famous designs, each in five sentences: the heart, the number, the drawing, the hard place, the price. And eight more in one sentence.
words: most asked system design interview questions short answers quick famous designs
speak: 8
---
No interview wants a design in five sentences. But if you can say these five, you have the skeleton. Everything else can hang on it. The five sentences are always the same:

::stack The skeleton of every design
cols: Sentence | It answers
{hot} **Heart** | What is this really about?
{tcp} **Number** | Which sum decides the design?
{app} **Drawing** | Which way does one request go?
{warm} **Hard place** | Where would a simple design break, and what do I do there?
{eth} **Price** | What do I give up for it?
::

> ex: How to use this page|Read only the heading. Say your five sentences. Draw the small picture on paper, from memory, in 20 seconds. Then compare.

## 14. Short links
1. **Heart:** one table, from a short code to a long address. It is opened 100 times more often than it is written.
2. **Number:** 10,000 openings per second, 30,000 at the peak. The writing, 100 per second, is easy.
3. **Drawing:** app server, then the cache, and only on a miss the database. Everything is asked by the code.
4. **Hard place:** the code itself. Seven random signs, written at once, and the primary key decides whether it is taken.
5. **Price:** 302 instead of 301 costs more load, but so I can count each click, over a queue.

::flow The way of one click
User:c@0,0 | App servers:s@1,0 | Cache:hl@2,0 | Links:db@3,0
User > App servers
App servers => Cache
Cache ~> Links: on a miss
::

[The full solution](solve-short-links.html)

## 15. Rate limiter
1. **Heart:** count the requests of each customer, and stop them at the limit with 429.
2. **Number:** the memory is small, 1 GB for 10 million customers. But a million questions per second need 20 shards.
3. **Drawing:** the gateway asks a counter in Redis before it lets a request through.
4. **Hard place:** two gateways at the same moment. So the token bucket is read and changed in one atomic step.
5. **Price:** about a millisecond more for each request. If the counter is silent, I let people in. Only at the login I do not.

::flow A question before the door
Customers:c@0,0 | Gateways:lb@1,0 | App servers:s@2,0
Counters in Redis:hl@1,1
Customers > Gateways
Gateways <> Counters in Redis: allowed?
Gateways +> App servers: yes
::

[The full solution](solve-rate-limiter.html)

## 16. News feed: Instagram, X, Facebook
1. **Heart:** people look 60 times more often than they post. So each person has a ready list of post numbers.
2. **Number:** 90,000 pages per second at the peak, and 500 posts per second that become 150,000 small writes into lists.
3. **Drawing:** a post goes into a queue, and workers put its number into the lists of the followers. Reading is one look into the list.
4. **Hard place:** stars. Above 100,000 followers nothing is pushed. Their posts are fetched when somebody reads.
5. **Price:** a new post may come some seconds late, and the lists need 2 TB of memory.

::flow Push for normal people
Ben:c@0,0 | Queue:q@1,0 | Workers:w@2,0 | Ready lists:hl@3,0
Anna:c@3,1
Ben > Queue: post
Queue > Workers
Workers => Ready lists: 300 ×
Ready lists +> Anna: one look
::

[The full solution](solve-news-feed.html)

## 17. Chat: WhatsApp
1. **Heart:** each phone has an open line to a chat server, and a list says who is on which server.
2. **Number:** 100 million open lines need about 1,000 chat servers. 600,000 messages per second at the peak need a wide-column store.
3. **Drawing:** save first, then send the tick, then look for the server of Ben and deliver. If he is away, a push message.
4. **Hard place:** nothing lost, and the right order. Each chat counts 1, 2, 3, and after a break the phone says "everything after 55".
5. **Price:** servers with open lines are hard to replace. After a crash the phones come back at random times, not all at once.

::flow Two lines, and the save in the middle
Anna:c@0,0 | Chat server 1:s@1,0 | App servers:hl@2,0 | Messages:db@3,0
Ben:c@0,1 | Chat server 7:s@1,1 | Who is where?:cache@2,1
Anna <> Chat server 1
Chat server 1 > App servers
App servers > Messages: save first
App servers > Who is where?
App servers > Chat server 7
Chat server 7 <> Ben
::

[The full solution](solve-chat.html)

## 18. Notifications
1. **Heart:** one service for all teams. It checks what each user wants, and sends by push, email or text.
2. **Number:** a normal day is 1,000 per second. One campaign, 50 million in half an hour, is 28,000 per second.
3. **Drawing:** check, then one queue with its own workers for each way of sending.
4. **Hard place:** the login code must not wait behind 50 million adverts. So it has a fast queue of its own.
5. **Price:** at least once means sometimes twice. The number of the message stops the second one.

::flow Every road has its own queue
Any team:s@0,1 | Check:hl@1,1 | Login codes:q@2,0 | Fast workers:w@3,0
Adverts:q@2,2 | Slow workers:w@3,2
Any team > Check
Check > Login codes
Check > Adverts
Login codes > Fast workers
Adverts > Slow workers
::

[The full solution](solve-notifications.html)

## 19. YouTube, Netflix
1. **Heart:** two halves. Videos come in through a queue and workers, and go out through the CDN.
2. **Number:** 210 Tbit per second go out. No company can send that from one place.
3. **Drawing:** the phone uploads with a signed link. Workers cut the video into pieces of 6 seconds and make each piece in several sizes.
4. **Hard place:** the line of the viewer changes all the time. The player measures it and chooses the size of the next piece.
5. **Price:** much computing and storage for each video. So rarely watched ones are not on the CDN.

::flow In above, out below
Raw video:st@0,0 | Queue:q@1,0 | Workers:w@2,0
Viewers:c@0,1 | CDN:hl@1,1 | Pieces:st@2,1
Raw video > Queue
Queue > Workers
Workers > Pieces: many sizes
Pieces > CDN
CDN => Viewers
::

[The full solution](solve-youtube.html)

## 20. Dropbox, Google Drive
1. **Heart:** a file is cut into blocks of 4 MB, and the name of a block is made from its content.
2. **Number:** the blocks are an exabyte, the facts about them only 100 TB. So two kinds of storage.
3. **Drawing:** blocks go straight into the file storage, the list of blocks into SQL. Then the other devices hear "something is new".
4. **Hard place:** two people change the same version. The second save is refused, and both files stay side by side.
5. **Price:** many small steps for each file. In return only changed blocks travel, and the same block is stored once.

::flow Large blocks below, small facts above
Laptop:c@0,0 | App servers:s@1,0 | Facts, SQL:db@2,0
File storage:st@0,1 | Phone:c@1,1
Laptop > App servers: list
App servers > Facts, SQL
Laptop => File storage: blocks
App servers ~> Phone: something is new
File storage > Phone: blocks
::

[The full solution](design-dropbox.html)

## 21. Uber, Lyft
1. **Heart:** find free cars nearby, and give one ride to exactly one driver.
2. **Number:** a million drivers send their place every four seconds, 250,000 writes per second. Only the newest one counts.
3. **Drawing:** positions into Redis, sorted into boxes of the map. Rides into SQL. The matching stands between them.
4. **Hard place:** two people and one car. A conditional UPDATE reserves the driver, and the offer ends after 15 seconds.
5. **Price:** the positions may get lost. After four seconds they are all there again.

::flow Quick and careless above, slow and exact below
Drivers:c@0,0 | Places, Redis:cache@1,0
Anna:c@0,1 | Matching:hl@1,1 | Rides, SQL:db@2,1
Drivers > Places, Redis: 4 s
Anna > Matching
Matching > Places, Redis: near?
Matching > Rides, SQL: reserve
::

[The full solution](solve-uber.html)

## 22. Ticketmaster
1. **Heart:** a seat is sold once, even if a million people want it at ten o'clock.
2. **Number:** a million people, 50,000 seats. So only about 20,000 people can buy at all.
3. **Drawing:** looking comes from the CDN. Buying goes through a waiting room, then to the booking and its SQL database.
4. **Hard place:** hold the seat with one conditional UPDATE and an end time, then reserve the money, mark as sold, take the money.
5. **Price:** most people wait, and the plan of free seats is a few seconds old. The booking itself is always exact.

::flow Many wait, few buy
Fans:c@0,0 | Waiting room:hl@1,0 | Booking:s@2,0 | Seats, SQL:db@3,0
Fans > Waiting room: 1 million
Waiting room > Booking: 2,000 / min
Booking > Seats, SQL
::

[The full solution](solve-tickets.html)

## 23. A payment system
1. **Heart:** by numbers it is small. It is about being right, not about being fast.
2. **Number:** a million payments a day are 10 per second. One SQL database is enough for years.
3. **Drawing:** first save the wish with its key, then call the payment company, then write state, entries and message in one transaction.
4. **Hard place:** no answer. Then the state is "not clear yet", never "failed". I ask again with the same key.
5. **Price:** if the database is down, I take no payments. Better closed than wrong. And every night I compare my books with theirs.

::flow Save first, then call
Shop:c@0,0 | Payment service:hl@1,0 | Payments:x@2,0
Books, SQL:db@1,1 | Night check:w@2,1
Shop > Payment service: key 8f3a
Payment service > Books, SQL: 1. save
Payment service > Payments: 2. charge
Payments > Night check: their list
Night check <> Books, SQL: compare
::

[The full solution](design-payment.html)

## 24. Suggestions while you type
1. **Heart:** the ten best answers for each beginning are calculated beforehand. An answer is one look into memory.
2. **Number:** six questions for each search, 300,000 per second, 900,000 at the peak.
3. **Drawing:** the browser waits 100 ms, then asks the CDN. Only the rest reaches my servers, which hold the lists in memory.
4. **Hard place:** new trends. All searches go through Kafka, a job makes new lists every hour, and a small stream adds sudden ones.
5. **Price:** the lists are up to an hour old, and bad words must be filtered.

::flow Answering is quick, learning is slow
Browser:c@0,0 | CDN:cache@1,0 | Lists in memory:hl@2,0
Searches:q@0,1 | Counting:w@1,1
Browser > CDN
CDN > Lists in memory
Searches > Counting
Counting > Lists in memory: hourly
::

[The full solution](design-autocomplete.html)

## 25. A web crawler
1. **Heart:** a circle. Take an address, load the page, find new addresses in it.
2. **Number:** a billion pages a month are about 400 per second, and 100 TB of text.
3. **Drawing:** addresses, then loaders, then readers, and the new links go back to the start.
4. **Hard place:** being polite and not going round in circles. Each website has its own queue and one worker, and a Bloom filter knows which addresses were seen.
5. **Price:** the Bloom filter sometimes says "seen" by mistake. Then I miss a page, and that is fine here.

::flow The circle
Addresses:q@0,0 | Queue per website:hl@1,0 | Loaders:w@2,0
Seen before?:cache@0,1 | Readers:w@1,1 | Pages:st@2,1
Addresses > Queue per website
Queue per website > Loaders
Loaders > Readers
Readers > Pages: text
Readers > Seen before?: links
Seen before? +> Addresses: new
::

[The full solution](solve-crawler.html)

## Eight more, one sentence each
::stack If one of these comes, this is your first sentence
cols: The question | The sentence
{ip} [A key-value store](solve-kv-store.html) | A ring says who has the key, three copies, and two of three must answer
{ip} [Places nearby](design-nearby.html) | The map is cut into boxes with names, and I look into nine boxes
{tcp} [Live comments](live-comments.html) | Two stages: one comment to 50 line servers, each passes it on
{tcp} [Google Docs](design-docs.html) | One server for each document puts all changes into one order
{app} [The ten most watched](design-top-k.html) | Each worker finds its ten best, and then I merge
{app} [Clicks on adverts](design-ad-clicks.html) | A stream makes the live number, a night job makes the bill
{eth} [A job scheduler](solve-scheduler.html) | A clock finds what is due, and workers take tasks on loan
{good} [A site for exercises](mock-week-1.html) | Foreign code runs in a closed box, behind a queue
::

!! What is this really about? If I can say it in one sentence, I know where to go deep.
!! One number decides the design. I look for it in the first eight minutes.
!! Every design has a price, and I say it before they ask.

?? Which of these designs are about reading much more than writing?
Short links, the news feed, YouTube, suggestions, places nearby. So: copies, caches, ready answers.
?? Which ones are about writing?
Chat, positions of cars, clicks, counting views. So: memory, a log like Kafka, a wide-column store, shards.
?? Which ones are about being right?
Tickets, payments, and one ride for one driver. So: SQL, conditional updates, unique rules, keys.
?? Where do you use a queue in each design?
Wherever the user does not have to wait: lists of followers, video work, emails, counting clicks.
?? You get a design that is not on this list. What now?
Ask what it does for people, choose three functions, and look for old friends in it. Then find the heart, the number and the hard place.
