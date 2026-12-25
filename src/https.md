title: HTTPS: nobody can listen, and it is really the shop
sum: What the little lock in the browser promises, how two strangers agree on a secret key, what a certificate proves, and where the lock ends in your design.
words: https tls ssl certificate certificate authority public key private key symmetric asymmetric handshake tls termination mtls encryption man in the middle forward secrecy
---
Plain HTTP is a postcard. Everybody who carries it can read it and even change it: the Wi-Fi in the café, the internet company, anybody in between. **HTTPS** is the same HTTP in a locked box. The lock is called **TLS** (its old name was SSL).

## What the lock promises
::stack Three promises
cols: Promise | Means | Without it
{good} **Secret** | Nobody in between can read it | Your password is visible on open Wi-Fi
{good} **Unchanged** | Nobody can change it without being noticed | Somebody adds a virus to the page
{good} **Real** | You talk to the real bank, not to a copy | A fake site takes your password
::

::stack Somebody sits in the same café. What do they see?
cols: | HTTP | HTTPS
{plain} Which site | the name | still the name
{plain} Which page | /cart/checkout | hidden
{plain} Passwords, cookies | everything | hidden
{plain} How much data | yes | yes, roughly
::

## Two kinds of keys
Locking a text, so that only the right key can open it, is called **encryption**. There are two ways to do it.

**One shared key** (symmetric). The same key locks and unlocks. This is very quick. The problem: how do I give you the key while everybody is listening?

::flow The same key locks and unlocks
My card number:t@0,0 | Lock with key K:s@1,0 | x8#kQ2..:w@2,0
My card number again:t@0,1 | Unlock with key K:s@1,1
My card number > Lock with key K
Lock with key K > x8#kQ2..
x8#kQ2.. > Unlock with key K: travels openly
Unlock with key K > My card number again
::

**A pair of keys** (asymmetric). They belong together. The **public** key may be seen by everybody. The **private** key never leaves its owner. What is locked with the one can only be opened with the other.

::flow Two uses of a key pair
Anybody:c@0,0 | Lock with the public key:s@1,0 | Only the owner can open it:ok@2,0
The owner:c@0,1 | Sign with the private key:s@1,1 | Everybody can check the signature:ok@2,1
Anybody > Lock with the public key
Lock with the public key > Only the owner can open it: secret
The owner > Sign with the private key
Sign with the private key > Everybody can check the signature: proof
::

The pair solves the problem with the listeners, but it is very slow. So TLS uses both:

::flow Slow and clever for the start, quick for the rest
At the start, once:t@0,0 | Key pair:hl@1,0 | Who are you? Agree on a new key:s@2,0
After that, always:t@0,1 | Shared key:ok@1,1 | All pages, photos and passwords:s@2,1
At the start, once > Key pair
Key pair > Who are you? Agree on a new key
Who are you? Agree on a new key ~> Shared key: gives us
After that, always > Shared key
Shared key > All pages, photos and passwords
::

## The hello of TLS
After TCP has opened the line, one more round trip is enough:

::seq TLS 1.3, the version of today
Browser | Server
--- the TCP line is open
0>1: hello, I want shop.example.com || with my half of a new key
1=>0: hello, here is my half || and here is my **certificate**, signed
0: is the certificate real? Is it the right name?
---+ both can now work out the same secret key. Nobody who listened can
0+>1: GET /cart || locked
1+>0: 200 OK, the cart || locked
::

It sounds impossible that two strangers agree on a secret while everybody is listening. It works with a sum that is easy forwards and practically impossible backwards. For each new line a new key is made. So if somebody steals the private key next year, the talks of today still stay secret.

## The certificate: a passport for a website
A secret talk with the wrong person is worth nothing. So the server shows a passport.

::note What is written in a certificate
Subject: shop.example.com || for which name it is good
Public key: 04:a3:5f:... || the server's public key
Valid: 1 Dec 2026 to 1 Mar 2027 || from when to when
Issuer: a known authority || who checked and signed it
Signature: 7b:21:9c:... || the signer's proof. If anybody changes a letter above, this no longer fits
::

Who signs it? A **certificate authority**, a company that first checks that the name really belongs to you. Your computer already has a list of the ones it trusts. A fake shop can copy the page, but it cannot get a signature for the name of the real shop.

::flow Why the browser believes it
Known authority:hl@0,0 | Certificate:ok@1,0 | The real server:s@2,0
Your browser:c@1,1
Known authority > Certificate: signed it
The real server > Certificate: has the key for it
Your browser > Certificate: checks both
::

## What does it cost?
::lanes From the first contact to the first byte
x: 0, 1 trip, 2 trips, 3 trips, 4 trips
lane TLS 1.2 :: 0-1 TCP; 1-3 TLS:warm; 3-4 request:ok
lane TLS 1.3 :: 0-1 TCP; 1-2 TLS:warm; 2-3 request:ok
lane HTTP/3 :: 0-1 both in one:warm; 1-2 request:ok
::

One more round trip on a **new** line, and nothing on a line that is already open. The locking itself costs a modern processor almost nothing. So today there is no reason to leave it out.

## Where does the lock end in your design?
::flow Two usual ways
User#1:c@0,0 | Load balancer#1:lb@1,0 | App server#1:s@2,0
User#2:c@0,1 | Load balancer#2:lb@1,1 | App server#2:s@2,1
User#1 +> Load balancer#1: HTTPS
Load balancer#1 ~> App server#1: plain HTTP
User#2 +> Load balancer#2: HTTPS
Load balancer#2 +> App server#2: HTTPS again
::

- **The first way** has the name **TLS termination** (termination means end): the lock ends at the load balancer. One place for all certificates, and the load balancer can read the path. Inside your own network it goes on without a lock.
- **The second way** is safer: it is locked again inside. Companies with money or health data do this.

Can both sides show a passport? Yes. Then only known services may talk to each other. This is called **mTLS** (the m stands for mutual).

> warn: The classic breakdown|A certificate is only good for some weeks or months. If nobody renews it, all browsers show a red page and the site is as good as down. So: renew it by machine, and set an alarm two weeks before the end.

## The official words
| They say | It means |
| **TLS handshake** | They agree on a key before the first call |
| **Certificate, CA (certificate authority)** | The passport of the website, and the office that signs it |
| **Asymmetric, symmetric encryption** | Two keys for the start, one quick key for the rest |
| **Man in the middle** | Somebody who sits between the two and pretends |
| **Forward secrecy** | A key stolen today does not open old talks |

!! TLS ends at my load balancer, so the certificates lie in one place. For sensitive data it is locked again inside.
!! A key pair is used once at the start, then a quick shared key does the rest.
!! A new HTTPS line costs two round trips: one for TCP, one for TLS 1.3. So I keep lines open.

?? Which three things does HTTPS promise?
Nobody can read it, nobody can change it without being noticed, and you talk to the real site.
?? Why does TLS not use the key pair for all the data?
It is far too slow. It is only used at the start, to check the server and to agree on a shared key.
?? What does a certificate prove?
That a known authority checked: this public key belongs to this name.
?? What can the owner of the café still see when you use HTTPS?
The name of the site, the time and how much data. Not the page, not the password.
?? A site was fine yesterday, today all browsers show a warning. What is your first guess?
The certificate has run out and nobody renewed it.
