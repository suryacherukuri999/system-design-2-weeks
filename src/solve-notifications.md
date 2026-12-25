title: Solution: the notification service
sum: The full answer in six steps: check first, one queue for each road, a fast road for login codes, the same number twice, and 50 million messages cut into parcels.
words: notification service solution push apns fcm email sms priority campaign user preferences quiet hours design answer
---
## 1. Ask (4 minutes)
"All teams call one service. It sends push, email and text. It knows what each user has switched off. A login code must arrive within five seconds. No message twice, none lost. Are these the main points?"

::stack What we agreed on
cols: What it must do | How well
{plain} Send by push, email and text | 100 million a day, a login code within 5 seconds
{plain} Respect what people have switched off | Always
{plain} Large campaigns | 50 million in half an hour
::

## 2. Rough numbers (3 minutes)
::steps The normal day is easy, the campaign is not
Normal day | 100 million / 100,000 seconds | 1,000 per second
At the peak | three times as much | 3,000 per second
One campaign | 50 million / 1,800 seconds | 28,000 per second
The diary | 100 million × 500 bytes | 50 GB a day
::

"So the campaign decides the design. It needs a queue as a shock absorber."

## 3. API and data (3 minutes)
::note One call for all teams
POST /messages { "id": "order-77-shipped", "user": 7, || the team chooses the number, so a repeat is noticed
 "kind": "parcel", "text": "...", "data": {...} } || the kind decides how urgent it is
202 Accepted || we have it. Sending comes a moment later
::

::tables The diary: what was sent to whom
[messages] number, user, way, state
order-77, 7, push, opened !ok
order-77, 7, email, delivered !ok
sale-9, 8, push, address gone !hot
::

"The diary only grows, and I ask for it by user and time. A wide-column store fits, with the user in the key. After 90 days the rows disappear by themselves."

## 4. The drawing (8 minutes)
::flow Check first, then one road for each kind
Any team:s@0,1 | App servers:hl@1,1 | Push queue:q@2,0 | Push workers:w@3,0
Settings, addresses:db@1,2 | Email queue:q@2,1 | Email workers:w@3,1
Text queue:q@2,2 | Text workers:w@3,2
Any team > App servers
App servers > Settings, addresses
App servers > Push queue
App servers > Email queue
App servers > Text queue
Push queue > Push workers
Email queue > Email workers
Text queue > Text workers
::

"First we check, in this order:"

::steps What is checked before a message goes into a queue
Seen before? | The number of the message: `order-77-shipped` | known: stop
Does Anna want this? | "Orders: push yes, email yes, text no"
Is it night there? | 3 o'clock in Anna's city: wait until 8
Too many today? | At most 3 adverts per day
Write the text | "Hi {name}, your {thing} is here" in her language
Into the queues | then answer the team: "accepted"
::

"Why a queue for each road? If the email company is down, the emails wait in **their** queue. The push messages go on and notice nothing."

### How does a push message find the phone?
::seq The phone gets an address, and we keep it
Phone of Anna | Apple or Google | Our service
0>1: this app would like to get messages
1>0: your address is x7f3...
0>2: my address is x7f3...
2: saves it with user 7
--- later
2>1: to x7f3: "Your parcel is here"
1>0: shows it, also if the app is closed
::

"The phone keeps only one open line, to Apple or Google, for all apps together. That saves the battery."

## 5. Go deep (12 minutes)
### The login code and the 50 million adverts
::flow Two roads, and the fast one is always empty
Login codes:ok@0,0 | Fast queue:q@1,0 | 20 workers only for this:w@2,0
Adverts:x@0,1 | Slow queue:q@1,1 | 100 other workers:w@2,1
Login codes > Fast queue
Fast queue > 20 workers only for this
Adverts > Slow queue
Slow queue > 100 other workers
::

"The fast road has its own workers. Adverts can never fill it. So the code of Anna is on its way within a second."

### Not twice, not lost
::seq The worker dies at the worst moment
Queue | Worker 1 | Email company | Worker 2
0>1: message 77
1>2: send it, number 77
2: sends it to Anna
1!: dies before "done"
wait 0: 30 seconds without an answer
0>3: message 77 again
3>2: send it, number 77
2+>3: I had this already
3+>0: done
::

"The queue gives each message at least once. The number goes along to the email company, and good ones ignore a number they had already. If one cannot do that, I look into my diary first. A tiny gap stays: we sent it and died before we wrote it down. For a text message, twice is better than never."

### The email company says no
| Their answer | What I do |
| "Too fast" (429) | Wait, then slower |
| "Trouble here" (5xx) | Try again after 1, 2, 4, 8 minutes |
| "This address does not exist" | Never again. Delete the address |
| Five times in vain | Into the dead letter queue, somebody looks at it |
| Down for an hour | The circuit breaker opens, and I switch to a second company |

### 50 million at once
"I do not write 50 million messages in one go. I write one row: campaign 9. Then it is cut into parcels."

::flow Large order, cut into small parcels
Campaign 9:s@0,0 | Cutter:hl@1,0 | 50,000 parcels of 1,000 users:q@2,0 | Workers:w@3,0
Campaign 9 > Cutter
Cutter > 50,000 parcels of 1,000 users
50,000 parcels of 1,000 users > Workers
::

"Each worker takes one parcel, reads the settings of 1,000 people in one question, and sends. A brake makes sure that we stay under the limit of Apple and Google. And there is a stop button: if the text is wrong, the other parcels do not go out."

"One warning for marketing: if 50 million people get '50% off' in the same minute, our own shop will be overrun. I would spread it over an hour."

## 6. Finish (2 minutes)
1. "The weak points are the companies that deliver. So I have a second one for texts and emails, and I watch their errors."
2. "I watch the age of the oldest message in the fast queue. If it is over three seconds, somebody gets a call."
3. "Did it arrive? The companies tell us later with a webhook. I write it into the diary: accepted, sent, delivered, opened."

## Compare with your sheet
::stack One point for each line
cols: Did you have it? | Why it matters
{good} The campaign number, 28,000 per second | It decides the design
{good} Check settings and night before sending | People switch you off for ever otherwise
{good} One queue for each road | One dead company does not stop the others
{good} An own road for login codes | The most asked detail of this question
{good} The number of the message, checked twice | At the entrance and before sending
::

## The official words
| They say | It means |
| **APNs, FCM** | The post services of Apple and Google |
| **Priority queue** | The login code goes before the advertising |
| **Deduplication** | The same message is not sent twice |
| **User preferences, quiet hours** | What somebody wants, and nothing at night |
| **Template** | The text with empty places for the names |

!! Each road has its own queue and workers, so a dead email company does not slow down push messages.
!! Login codes have their own fast road that adverts can never fill.
!! The queue delivers at least once, and the number of the message makes sure that nobody gets it twice.

?? Why does the phone not keep a line to the server of every app?
Fifty open lines would empty the battery. One line to Apple or Google is enough for all apps.
?? How do you keep a login code quick during a campaign?
A separate queue with its own workers, only for urgent messages.
?? What do you do if a company answers "this address does not exist"?
Delete the address and do not try again.
?? What happens if a team sends the same message twice by mistake?
It has the same number. The entrance knows it already and stops the second one.
?? Why parcels of 1,000 people?
Many workers can share the work, a dead worker repeats only one parcel, and the rest can be stopped.
