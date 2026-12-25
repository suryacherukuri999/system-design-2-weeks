title: What happens when you open a website
sum: You type an address and press Enter. In less than a second your computer does eight things. Here is each one, in order.
words: client server browser url request response render what happens when you type google.com round trip
---
Everything in system design begins with one small thing: somebody asks, somebody answers. So we follow one question from your keyboard to a server and back. Do not learn every word now. Just see the whole trip once. Tomorrow you get the details.

> ex: Ordering food by phone|You look up the number of the restaurant, you call, they pick up, you say what you want, the kitchen cooks, and the food arrives. A website works the same way.

## Client and server
The one who asks is the **client**: your phone, or the browser on your laptop. The one who waits for questions and answers them is the **server**: a computer in a data centre that runs the program of the website.

::seq One question, one answer
Phone (client) | Server | Database
0>1: show order 51
1: who is it? may they see it?
1>2: read order 51
2>1: one lamp, 30 dollars
1+>0: 200 OK, order 51
0: draw it on the screen
::

A machine can be both. The server answers your phone, and is itself a client of the **database**, the place where the facts are kept for good.

## The address, piece by piece
You type `https://shop.example.com/shoes?color=red#reviews`. Each piece tells the browser one thing.

::stack The parts of a web address (a URL)
cols: Piece | Its name | What it tells the browser
{app} https:// | Scheme | How to talk: HTTP, and locked so that nobody can listen
{tcp} shop.example.com | Host name | Which website, by its name
{eth} /shoes | Path | Which page or thing you want
{bits0} ?color=red | Query | Extra wishes, as name=value
{plain} #reviews | Fragment | Where to jump on the page. It stays in the browser and is never sent
::

## The eight steps
::steps From pressing Enter to seeing the page
Read the address | The browser cuts it into the pieces above and looks whether it still has a fresh copy
Find the number | Computers find each other by number. **DNS**, the phone book of the internet, turns the name into something like 93.184.216.34
Open a connection | **TCP**: both computers say hello, with three short messages
Lock it | **TLS**: they agree on a secret key, so nobody in between can read anything
Ask | The browser sends an **HTTP request**: "GET /shoes, please"
The server works | It checks who you are, reads the database and builds the answer
Answer | The **HTTP response** comes back: a number (200 means OK) and the page
Draw | The browser turns the text into the page you see
::

The same trip as a talk between three machines:

::seq Every message, in order
Browser | DNS | Server
0: do I still have a copy? No
0>1: where is shop.example.com?
1>0: 93.184.216.34
--- open and lock the connection
0>2: hello? || TCP
2>0: hello, I hear you
0>2: good. Let us use a secret key || TLS
2>0: here is my certificate || proof that I am really shop.example.com
---+ from here on nobody can listen
0=>2: GET /shoes || please send me this page
2: read the database, build the page
2=>0: 200 OK + the page
0: draw it
::

## Where the time goes
Say the server is far away, and a message there and back takes 80 ms. This is called one **round trip**. (1 ms is a thousandth of a second.)

::lanes A first visit, with 80 ms for each round trip
x: 0, 80 ms, 160 ms, 240 ms, 320 ms, 400 ms, 480 ms, 560 ms
lane Finding :: 0-0.5 DNS:warm
lane Connecting :: 0.5-1.5 TCP:warm; 1.5-2.5 TLS:warm
lane Asking :: 2.5-3 ask:warm
lane Server work :: 3-3.6 work:cool
lane Answer :: 3.6-4.1 back:warm
lane Drawing :: 4.1-6.6 the browser draws:new
::

Add up the yellow pieces: about 280 of the 530 ms are messages **on their way**. The server itself works for only 50 ms. That is why so much of system design is about two things: fewer trips, and shorter distances.

## One page is many requests
The first answer is only the text and the structure of the page (HTML). While the browser reads it, it finds links to more files and asks for those too.

::lanes Many small questions, some at the same time
x: 0, 100 ms, 200 ms, 300 ms, 400 ms, 500 ms
lane Page (HTML) :: 0-1 page:ok
lane Colours (CSS) :: 1-2 styles:cool
lane Script (JS) :: 1-2.4 script:cool
lane Pictures :: 1.2-2.6 photo 1; 1.3-3 photo 2
lane API call :: 2.4-3.6 GET /api/reviews:warm
mark 3: page looks ready
::

An ordinary page needs 50 to 100 requests. The script often calls an **API** (a list of questions that the server answers with data, not with pages) and fills in live things such as the reviews. An app on your phone does only this: it already has the design, and asks for data.

## The second visit is quicker
::stack What can be skipped next time
cols: Step | First visit | Second visit
{plain} Finding the number | asked over the network | remembered for some minutes
{plain} Connecting and locking | two round trips | the connection may still be open
{plain} Pictures and colours | loaded | read from the browser's own copy
{good} Together | about half a second | about 0.1 to 0.2 seconds
::

Keeping a copy close at hand so that you need not ask again has a name: **caching**. You will meet it everywhere.

## The server does not trust the client
The program on the phone belongs to the user. They can change it, or send requests without it. So the server checks everything again.

::seq The server calculates the price itself
Changed browser | Server
0=>1: buy lamp 7, price 0.01
1: I look up the price myself: 30
1+>0: total 30 dollars
0=>1: show me the orders of customer 8
1!: you are customer 7
1=>0: 403 not allowed
::

> warn: Hiding a button is not protection|Never take prices or rights from the client. Check who asks, and whether **this** person may see **this** thing. Every time.

!! The client asks and shows. The server decides and keeps. The server never trusts what the client says.
!! Most of the wait on a first visit is messages on their way, not work. So I use fewer trips and shorter distances.
!! When a page is slow, I first ask which step is slow: finding, connecting, server work or drawing.

?? What is the difference between a client and a server?
The client asks, the server waits for questions and answers. One machine can be both.
?? Why does the browser need DNS?
People remember names, but networks deliver to numbers. DNS turns the name into the number.
?? The server says "I answered in 50 ms", but the user waited one second. Where was the rest?
On the way: DNS, opening and locking the connection, the trips there and back, many files, and drawing.
?? Why is the second visit quicker?
The number, the connection and most files are still there, so these steps are skipped.
?? Why must the server check an input that the app has already checked?
The app can be changed or left out. Only the check on the server is safe.
