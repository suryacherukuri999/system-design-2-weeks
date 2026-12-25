title: Login: who are you, and what may you do?
sum: How passwords are kept, how the server remembers you with a session or a token, what happens at "Sign in with Google", and the check that people forget most often.
words: authentication authorization login password hash salt bcrypt argon2 session cookie jwt token access token refresh token oauth openid connect sign in with google 401 403 roles
---
Two words sound alike and mean different things:

::stack Two questions
cols: Word | Question | If it fails
{tcp} **Authentication** | Who are you? | 401
{ip} **Authorization** | What may you do? | 403
::

> ex: In a hotel|At the desk you show your passport: that is authentication. You get a card that opens room 412 and the pool, but not room 413: that is authorization.

## How a password is kept
Never keep the password itself. If somebody steals the database, all users are lost, also on other sites where they use the same word. Keep a **hash**: a fingerprint of the password that is easy to make and practically impossible to turn back.

::flow At sign up and at login
Password typed at sign up:c@0,0 | Slow hash + salt:hl@1,0 | Keep 9f2c..:db@2,0
Password typed at login:c@0,1 | Slow hash + same salt:hl@1,1 | Same result?:s@2,1
Password typed at sign up > Slow hash + salt
Slow hash + salt > Keep 9f2c..: save
Password typed at login > Slow hash + same salt
Slow hash + same salt > Same result?: 9f2c..
Same result? > Keep 9f2c..: compare
::

- The **salt** is a random text, different for each user. So two people with the same password get different fingerprints, and ready-made lists are worthless.
- The hash is **slow on purpose** (argon2 or bcrypt). A fifth of a second does not hurt Anna. But a thief who wants to try a billion words needs years.

## After the login: how does the server remember you?
HTTP forgets you after each request. So the browser must show something every time. There are two ways.

### Way 1: a session, the ticket with a number
::seq The server keeps the data, the browser keeps a number
Browser | App server | Shared store
0>1: name + password
1>2: save: s_81 = Anna, admin
1=>0: cookie: s_81
0>1: GET /orders, cookie: s_81
1>2: who is s_81?
2>1: Anna, admin
1>0: her orders
::

### Way 2: a token, the signed letter
::seq The app keeps the facts, the server only checks the seal
App | App server
0>1: name + password
1: write a letter: "Anna, admin, good until 12:15" and sign it
1=>0: the token
0>1: GET /orders, with the token
1+: signature is right, 12:15 is not over
1>0: her orders
::

The usual form is the **JWT**. It has three parts:

::note Inside the token
{"alg": "RS256"} || how it was signed
{"sub": "anna", "role": "admin", "exp": 1798200900} || **the facts**, and when it ends. Anybody can read this, so write no secrets here
f7Kd92... || **the signature**, made with the private key of the server. Change one letter above, and it no longer fits
::

### Which one?
::stack Session or token?
cols: | Session | Token (JWT)
{plain} Where are the facts? | On the server | In the token
{plain} Work per request | One lookup | Only a signature check
{plain} Throw somebody out at once | Easy: delete the session | Hard: it is good until it ends
{plain} Many servers | Need a shared store | Any server can check it
{good} Good for | Normal websites | APIs, many services, phone apps
::

A stolen token is good until it ends. So the **access token** lives only 15 minutes. A second one, the **refresh token**, lives for weeks, is kept safely, and is only used to get the next access token. To log somebody out, you delete the refresh token. After 15 minutes at most, everything is closed.

::lanes A short token for the work, a long one only to get the next short one
x: 0, 15 min, 30 min, 45 min, 60 min
lane Access token :: 0-1 A1:cool; 1-2 A2:cool; 2-3 A3:cool; 3-4 A4:cool
lane Refresh token :: 0-4 kept safe, shown only to the login service:ok
::

## "Sign in with Google"
You want to log in to a photo shop, but the shop must never see your Google password.

::seq The shop gets a code, never your password
You | Photo shop | Google
0>1: "Sign in with Google"
1>0: go to Google, and bring me a code
0>2: log in at Google (password stays there)
2>0: "Allow Photo shop to see your name and email?"
0>2: yes
2=>0: code 7xK, take it to the shop
0>1: code 7xK
1=>2: code 7xK + a secret of my own || server to server
2+>1: tokens: this is Anna
1>0: welcome, Anna!
::

The code passes through your browser, where others might see it. Alone it is worthless: it works only once, and only together with the secret of the shop. This way is called **OAuth 2**. The part that says who you are is **OpenID Connect**.

## Where the checks happen
::flow Where the check happens
Request with token:c@0,0 | Door, is the token real?:lb@1,0
401:bad@2,0
Orders, is it her order?:hl@1,1
403:bad@2,1 | 200 and the order:ok@1,2
Request with token > Door, is the token real?
Door, is the token real? > 401: no
Door, is the token real? > Orders, is it her order?: yes, it is Anna
Orders, is it her order? > 403: no
Orders, is it her order? +> 200 and the order: yes
::

> warn: The most common hole|Anna opens `/orders/42`. Then she types `/orders/43` and sees the order of Ben. The server checked **that** she is logged in, but not that order 43 is **hers**. Check the owner at every single request.

For most apps **roles** are enough for the rest: an admin may delete, a reader may read.

> tip: How much of this in an interview?|Usually one sentence: "Users log in, the gateway checks the token, and each service checks whether this person may see this thing." Go deeper only if they ask.

!! Authentication asks who you are. Authorization asks what you may do. The gateway checks the first, each service the second.
!! I use access tokens of about 15 minutes and a refresh token, so a stolen one is soon worthless.
!! Passwords are kept as a slow hash with a salt, never as plain text.

?? Anna is logged in and opens the order of Ben. 401 or 403?
403. We know who she is, but she may not see it.
?? What does the salt do?
Equal passwords get different fingerprints, so ready-made lists are worthless.
?? Session or token: where are the facts about the user?
Session: on the server, the browser only holds a number. Token: in the token itself, signed.
?? Why is it hard to throw somebody out who has a JWT?
The server looks nothing up. It only checks the signature and the end time. So the token stays good until it ends.
?? Why does Google send a code first, and not the token?
The code goes through the browser, where others could see it. It works once, and only with the secret of the shop.
