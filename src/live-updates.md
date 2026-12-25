title: Live updates: polling, SSE and WebSocket
sum: Five ways to bring news to a user: ask again, wait with the answer, a pipe, an open line, and a call from another company. And how one server finds the right person.
words: realtime polling long polling server sent events sse websocket webhook heartbeat push notification live updates pub/sub pub sub publish subscribe publish and subscribe
---
HTTP has one rule: the client asks, the server answers. The server cannot simply call and say "you have a new message". And yet chats, live scores and maps work. There are five ways.

> ex: Waiting for a parcel|**Polling:** you walk to the door every five minutes and look. **Long polling:** you stand at the door until it comes. **SSE:** there is a pipe into your room, and parcels drop in. **WebSocket:** you are on the phone with the postman, and both can speak. **Webhook:** you gave the postman the address of your office, and the parcel is brought there.

## 1. Polling: ask again and again
::seq Every 5 seconds the same question
Browser | Server
0>1: anything new?
1>0: no
wait 0: 5 seconds
0>1: anything new?
1>0: no
wait 0: 5 seconds
0>1: anything new?
1+>0: yes: "Anna: hi!"
::

Very easy, and it works everywhere. But most questions are for nothing. 100,000 users who ask every 5 seconds make **20,000 requests per second**, nearly all with the answer "no". Good for: "Is my report ready?" and for things that may be a minute old.

## 2. Long polling: the server waits with the answer
::seq The answer comes when there is news
Browser | Server
0>1: anything new?
wait 1: nothing yet, keep it open ...
1+>0: "Anna: hi!" || the moment it happens
0>1: anything new? || asks again at once
wait 1: ... 30 seconds, nothing
1>0: nothing
0>1: anything new?
::

The news comes at once, and it is still plain HTTP. But after each message a new request is needed. It is the plan B when nothing else gets through.

## 3. Server-Sent Events (SSE): a pipe from the server
One request, and the answer simply **never ends**. The server writes a line whenever something happens.

::seq One request, many messages
Browser | Server
0>1: GET /news, Accept: text/event-stream
1>0: 200 OK, the answer stays open
1>0: id: 1, data: goal, 1 : 0
1>0: id: 2, data: goal, 1 : 1
1x>0: id: 3, data: goal, 2 : 1
0!: connection lost
0=>1: GET /news, Last-Event-ID: 2 || the browser reconnects by itself
1+>0: id: 3, data: goal, 2 : 1 || nothing is missed
::

Only the server can send. Very often that is enough: scores, prices, a small red number, a text that appears word by word. The browser comes back by itself when the line breaks, and says where it stopped.

## 4. WebSocket: an open line for both
It begins as a normal request with the question "may we talk differently from now on?" After that both sides send small messages whenever they like.

::seq First the upgrade, then free talk
Browser | Server
0>1: GET /chat, Upgrade: websocket
1=>0: 101 Switching Protocols || from now on: WebSocket
---+ An open line in both directions
0>1: "hi Anna"
1>0: "Anna is typing"
1>0: "Anna: hello!"
0>1: "how are you?"
1~>0: ping || still there?
0~>1: pong || yes
::

**Ping and pong** is the **heartbeat**: every 30 seconds or so, to notice dead lines. The price of a WebSocket: your program must do the coming back itself, and the servers now **hold** something. They are not stateless any more. More about that below.

## 5. Webhook: a server calls a server
This one is not for browsers. Another company calls an address of yours when something has happened.

::seq First you leave your address, later they call it
Your shop | Payment company
0>1: when a payment succeeds, call my address /hooks/paid
wait 0: hours later
1>0: POST /hooks/paid {"id": "ev_91", "type": "paid", "order": 51}
0+>1: 200 OK || "got it"
::

Three rules: **check the signature** (anybody could call this address), **expect doubles** (remember the number `ev_91`, you know this from [idempotency](safe-repeats.html)), and **answer at once**, then do the work in the background. If you do not answer, they call again.

## Side by side
::stack The five ways
cols: Way | Who sends | News arrives | Use it for
{bits0} **Polling** | The client asks | Late | "Is it ready?", slow things
{eth} **Long polling** | The client asks, the server waits | At once | Plan B
{ip} **SSE** | Only the server | At once | Scores, small news, growing text
{tcp} **WebSocket** | Both | At once | Chat, games, drawing together
{app} **Webhook** | Server to server | At once | Payments, partners
::

::flow Which one do I take?
Who must be told?:hl@0,0 | Another company's server:s@1,0 | Webhook:ok@2,0
A person with an app:s@0,1 | May it be a minute old?:s@1,1 | Polling:ok@2,1
Do both sides send a lot?:s@1,2 | WebSocket:ok@2,2
SSE:ok@1,3
Who must be told? > Another company's server
Another company's server +> Webhook
Who must be told? > A person with an app
A person with an app > May it be a minute old?
May it be a minute old? +> Polling: yes
May it be a minute old? > Do both sides send a lot?: no
Do both sides send a lot? +> WebSocket: yes
Do both sides send a lot? +> SSE: no
::

And if the app is **closed**? Then none of them works. The message must go through Apple or Google, who keep one line to each phone. This is a **push notification**. (The design for it comes on day 7.)

## Many servers: where is Anna?
One server can hold 100,000 open lines and more. With a million users you have many such servers. Ben has a line to server 1, Anna to server 2. How does the message of Ben get to Anna?

::flow A shared channel connects the servers
Ben:c@0,0 | Server 1:s@1,0
Shared channel:q@1,1
Anna:c@0,2 | Server 2:s@1,2
Ben => Server 1: "hi Anna"
Server 1 => Shared channel: for Anna
Shared channel => Server 2: Anna is mine
Server 2 => Anna: "hi Anna"
::

Each server listens for the people whose lines it holds. This is called **publish and subscribe** (short: pub/sub): one side calls out a message on a channel, and all who listen get it. The other way is a list: "Anna is on server 2". You will build this on day 8 for WhatsApp.

## Do not lose a message
The line can break at any moment: a tunnel, an update of the server. So every message gets a number that goes up, and **it is stored before it is sent**.

::seq The client says where it stopped
Anna | Server
1>0: message 41
1>0: message 42
1x>0: message 43
0!: tunnel, no network
0=>1: I am back. My last one is 42
1+>0: message 43
1+>0: message 44
::

After an update of a server, 100,000 phones come back. If they all come in the same second, the next server falls over. So each phone waits a random moment first.

!! For news in one direction I take SSE. It is plain HTTP and comes back by itself. For chat I take WebSocket.
!! Servers with open lines hold state, so I need a channel or a list to find the server where the user is.
!! I store a message before I send it, and after a break the client says which number it saw last.

?? What is bad about asking every second?
Nearly all answers are "nothing new", and with many users it becomes a huge load.
?? SSE or WebSocket for live football scores?
SSE. Only the server has something to say, and the browser comes back by itself after a break.
?? What is a heartbeat for?
To notice dead lines, and so that nobody on the way closes a quiet one.
?? Ben and Anna are on different servers. How does the message find Anna?
Over a shared channel that all servers listen to, or with a list that says who is on which server.
?? A webhook needs 20 seconds for its work. Why is that a problem?
The sender thinks it failed and calls again. Answer at once and do the work in the background.
