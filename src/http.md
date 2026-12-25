title: HTTP: asking and answering
sum: What stands in a request and in an answer, the five methods, the codes you must know, how a site remembers you, and what is new in HTTP/2 and HTTP/3.
words: http request response methods get post put patch delete status codes 200 201 301 304 400 401 403 404 409 429 500 502 503 504 headers cookie etag cache-control http2 http3 quic multiplexing
---
**HTTP** is the language between a browser or an app and a server. The rule is simple: the client asks (the **request**), the server answers (the **response**). Both are plain text, and you can read them.

## A request, line by line
Anna buys two lamps:

::note This is what really travels
POST /orders HTTP/1.1 || the **method** (what to do), the **path** (with what), the version
Host: shop.example.com || which website, because one machine can hold many
Content-Type: application/json || in which form the data below is written
Cookie: session=abc123 || a small note that says who I am
(blank) || an empty line: here the **headers** end
{ "product": 7, "count": 2 } || the **body**: the data itself
::

The form with curly brackets is called **JSON**. It writes names and values as text, and nearly all APIs use it.

## And the answer
::note This comes back
HTTP/1.1 201 Created || the **status code**: how it went
Content-Type: application/json || the body is JSON again
Location: /orders/51 || where the new order can be found
(blank) || the headers end
{ "id": 51, "total": 60 } || the body
::

## The method says what to do
The path names a thing. The method says what you want to do with it.

::stack Five methods are enough
cols: Method | Meaning | Example | Changes data?
{ip} **GET** | Read it | `GET /orders/51` | No
{app} **POST** | Add a new one, or start an action | `POST /orders` | Yes
{tcp} **PUT** | Replace all of it | `PUT /orders/51` | Yes
{eth} **PATCH** | Change a part of it | `PATCH /orders/51` | Yes
{hot} **DELETE** | Remove it | `DELETE /orders/51` | Yes
::

People like to ask about the difference between PUT and PATCH. Say user 7 has a name and a phone number, and you send only a new phone number:

::stack You send only { "phone": "555-99" }
cols: | name | phone
{plain} Before | Anna | 555-01
{hot} After PUT: "replace all of it" | empty! | 555-99
{good} After PATCH: "change a part" | Anna | 555-99
::

## The code says how it went
The first digit tells you almost everything.

::stack Four families
cols: Starts with | Means | Whose turn is it?
{good} **2xx** | It worked | Nobody's
{tcp} **3xx** | Look somewhere else | The client goes there
{eth} **4xx** | **You** made a mistake | The client must change the request
{hot} **5xx** | **I** made a mistake | The server must be fixed. Trying again later may help
::

| Code | In simple words |
|---|---|
| 200, 201, 204 | OK. OK and made something new. OK, and nothing to show |
| 301, 302 | It has moved: for good, or only for now |
| 304 | Your copy is still good |
| 400 | I do not understand what you sent |
| 401 | I do not know **who you are**. Log in, please |
| 403 | I know you, but you **may not** do this |
| 404 | There is no such thing |
| 409 | This does not fit with what is there already |
| 429 | Too many requests, slow down |
| 500 | My program has a fault |
| 502, 504 | The machine behind me answered nonsense, or not at all |
| 503 | I have too much to do right now |

In an interview it sounds good when you use them by the way: "If the seat is already taken, I answer 409."

## HTTP forgets you at once
Each request is new for the server. HTTP is **stateless**: it does not remember what happened before. So the browser must show a small note each time. This note is a **cookie**.

::seq Log in once, stay logged in
Browser | Server
0>1: POST /login (name and password)
1: check, make session "abc123", save it
1=>0: 200 OK, Set-Cookie: session=abc123 || please keep this note
0: saves the cookie for this site
0=>1: GET /cart, Cookie: session=abc123 || sent by itself every time
1: abc123 is Anna
1>0: 200 OK, Anna's cart
::

The word `abc123` is worthless by itself. The server looks it up in a shared store and finds Anna. (How a login works in detail comes tomorrow.)

## Do not send what is already there
::seq First visit, and then "has it changed?"
Browser | Server
0>1: GET /logo.png
1>0: 200 OK, max-age=3600, ETag "v5" || keep it for an hour. Its version is v5
0+: within the hour: use my copy, no request at all
wait 0: the hour is over
0>1: GET /logo.png, If-None-Match: "v5" || I have v5. Still good?
1+>0: 304 Not Modified || yes. No picture is sent, only this line
::

The **ETag** is a fingerprint of the file. If it is still the same, the server sends one line and not the whole picture. `max-age` says for how many seconds nobody needs to ask at all.

## HTTP/1.1, HTTP/2, HTTP/3
Requests and answers look the same in all versions. What changed is how they travel. With **HTTP/1.1** one line carries one question at a time. With **HTTP/2** the pieces of many answers are mixed on one line.

::lanes A page, a style and a photo over one connection
x: 0, 1 trip, 2 trips, 3 trips, 4 trips
lane HTTP/1.1 :: 0-1 hello:warm; 1-2 page; 2-3 style; 3-4 photo
lane HTTP/2 :: 0-1 hello:warm; 1-2.4 page, style and photo mixed:ok
::

One problem was left. TCP wants to hand over everything in order (you know this from [the lesson before](tcp-udp.html)). So one lost packet stops **all** answers on the line, also those that have nothing to do with it. **HTTP/3** runs on UDP and repairs each answer by itself.

::cells One packet of the style gets lost. Who must wait?
row HTTP/2: page:ok, style lost:hot, photo waits:warm, page waits:warm
row HTTP/3: page:ok, style lost:hot, photo:ok, page:ok
::

::stack The three versions side by side
cols: | HTTP/1.1 | HTTP/2 | HTTP/3
{plain} Runs on | TCP | TCP | UDP, with its own care on top (**QUIC**)
{plain} Requests at once, per connection | 1 | 100 and more | 100 and more
{plain} One lost packet stops | that connection | all answers | one answer
{plain} Good for | simple tools | most sites, talk between servers | phones, bad networks
::

> note: Do I choose this in the interview?|Hardly. One sentence is enough: "The CDN and the load balancer speak HTTP/2 or HTTP/3 with the phone, inside I use HTTP/2."

## The official words
| They say | It means |
| **Safe, idempotent** | Changes nothing, or changes nothing more the second time |
| **Status code classes** | 2 good, 3 go elsewhere, 4 your mistake, 5 our mistake |
| **Keep alive** | One connection for many calls |
| **Multiplexing (HTTP/2)** | Many calls at once on one connection |
| **Cache-Control, ETag** | How long it may be kept, and a mark to ask "still the same?" |
| **Head of line blocking** | One slow thing holds up all behind it |

!! 4xx means the client must change something. 5xx means that my side failed, and trying again later can help.
!! HTTP is stateless, so any server can take any request. The logins lie in a shared store.
!! PUT replaces the whole thing, PATCH changes a part of it.

?? 401 or 403: what is the difference?
401: I do not know who you are. 403: I know you, but you are not allowed to do this.
?? What does a server answer when somebody sends too many requests?
429, Too Many Requests.
?? How can a site keep you logged in although HTTP forgets everything?
The browser sends a cookie with each request. The server finds out in a shared store who it belongs to.
?? What is saved by the answer 304?
The whole body. The server only says that the copy is still good.
?? What is the big difference between HTTP/2 and HTTP/3?
HTTP/2 runs on TCP, so one lost packet stops all answers. HTTP/3 runs on UDP, and only one answer waits.
