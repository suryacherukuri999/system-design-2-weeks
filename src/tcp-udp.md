title: TCP and UDP: careful or quick
sum: The network loses packets. TCP repairs that and needs a little time for it. UDP does not care, and sometimes that is exactly right.
words: tcp udp handshake syn ack three way handshake retransmission sequence number head of line blocking slow start connection pool keep alive datagram quic reliable
---
The network underneath is careless. A packet can get lost, arrive twice, or arrive after one that was sent later. So there are two ways to send data from one program to another.

> ex: Phone call and postcard|**TCP** is a phone call: you dial, somebody says hello, you talk, and you notice at once when they did not hear you. **UDP** is a postcard: you write it, you post it, and you hope.

## TCP, first: say hello
Before any data travels, both sides make sure that they hear each other. This is the **3-way handshake**.

::seq Three short messages, then the line is open
Client | Server
0=>1: SYN || Can we talk?
1=>0: SYN + ACK || Yes. Can you hear me, too?
0=>1: ACK || Yes, I hear you.
---+ both sides know: it works in both directions
0>1: the first real data
::

(SYN stands for "synchronize", ACK for "acknowledge", which means "I got it".) Why not only two? After two messages the server does not know whether its own answer arrived. The third one is the proof.

## TCP, second: number everything, confirm everything
Each byte has a number. The receiver confirms what arrived. What is not confirmed in time is sent again.

::seq One packet gets lost, and comes again
Sender | Receiver
0>1: bytes 0 to 1459
1+>0: ACK 1460 || I have everything before 1460
0x>1: bytes 1460 to 2919
wait 0: no ACK comes
0=>1: bytes 1460 to 2919, once more
1+>0: ACK 2920
::

Because of the numbers, the receiver can also sort packets that arrive in the wrong order, and throw away one that comes twice. Your program sees none of this. It simply gets all bytes, in the right order.

The price: if one packet is missing, everything behind it must wait, even if it has arrived.

::cells One hole, and everything behind it waits
row Receive buffer: packet 1:ok, packet 2 lost:hot, packet 3:warm, packet 4:warm, packet 5:warm
brace 0: your program has it
brace 2-4: arrived, but must wait
::

The name for this is **head-of-line blocking**. Remember the word, it comes back in the lesson about HTTP.

## TCP, third: not too fast
Nobody knows beforehand how much the road can carry. So TCP begins slowly and doubles the amount with every round trip, until a packet gets lost. Then it slows down.

::tables A new connection starts slowly
[New connection] Round trip, New data, Total so far
1, 14 KB, 14 KB !ok
2, 28 KB, 42 KB
3, 56 KB, 98 KB
4, 112 KB, 210 KB
5, 224 KB, 434 KB
::

So on a new connection only about 14 KB arrive in the first round trip. A connection that has been open for a while is much quicker.

## A new line is expensive, so keep it open
::lanes A server 100 ms away: a new connection against a reused one
x: 0 ms, 100 ms, 200 ms, 300 ms
lane New connection :: 0-1 TCP handshake:warm; 1-2 TLS handshake:warm; 2-3 request and answer:ok
lane Reused connection :: 0-1 request and answer:ok
::

Three times as long, for the same answer! That is why browsers keep their lines open. And that is why an app server keeps a handful of open lines to the database, and lends them out. This is a **connection pool**.

::flow A connection pool: a few open lines, used again and again
Request 1:t@0,0 | Request 2:t@0,1 | Request 3:t@0,2
Pool with 2 lines:hl@1,1 | Database:db@2,1
Request 1 > Pool with 2 lines: gets a line
Request 2 > Pool with 2 lines: gets a line
Request 3 ~> Pool with 2 lines: waits for a moment
Pool with 2 lines <> Database: always open
::

> tip: Two errors, two stories|"Connection **refused**": the machine is there and answered at once, but no program waits at this port. "Connection **timed out**": nobody answered at all. The machine is dead, or a firewall throws the packets away.

## UDP: just send it
No hello, no confirming, no order. UDP only adds the ports and a small check for damage. In a video call that is the better choice. Look what happens when packet 3 is lost:

::lanes TCP waits for the lost piece, so the call freezes
x: 0, 20 ms, 40 ms, 60 ms, 80 ms, 100 ms, 120 ms, 140 ms, 160 ms
lane TCP :: 0-1 1:ok; 1-2 2:ok; 2-6 frozen, waiting for 3:hot; 6-7 3 (old):dim; 7-8 4 (old):dim
lane UDP :: 0-1 1:ok; 1-2 2:ok; 2-3 skip:warm; 3-4 4:ok; 4-5 5:ok; 5-6 6:ok; 6-7 7:ok; 7-8 8:ok
::

A piece of sound is worth something only **now**. With TCP the call freezes and then plays old sound. With UDP there is a tiny crackle, and it goes on.

## Side by side
::stack TCP and UDP
cols: | TCP | UDP
{plain} Start | Handshake first | Just send
{plain} Lost data | Sent again | Gone, and nobody tells you
{plain} Order | Always right | As it arrives
{plain} Doubles | Removed | Possible
::

::stack Which one do I take?
cols: Take | For | Because
{tcp} **TCP** | Web pages, APIs, databases, chat messages, files, money | Every byte must arrive
{ip} **UDP** | Voice and video calls, fast games | Late data is worth nothing
{ip} **UDP** | DNS | One tiny question, one tiny answer. If it gets lost, ask again
{app} **Both ideas** | HTTP/3 | Runs on UDP and builds its own care on top
::

In nearly every design the answer is TCP, and you do not even mention it. You mention UDP when somebody speaks, plays or watches **live**.

## The official words
| They say | It means |
| **Three way handshake** | SYN, SYN ACK, ACK |
| **Sequence number, acknowledgement** | The number of each byte, and "I have it up to here" |
| **Retransmission** | Sent again because no answer came |
| **Flow control, congestion control** | Not too quick for the other side, and not for the road |
| **Datagram** | One single packet of UDP |
| **QUIC** | Reliable like TCP, but built on UDP. HTTP/3 uses it |

!! TCP needs one round trip to open, so I keep connections open and use a pool to the database.
!! I use UDP when fresh data is worth more than complete data, for example for calls and live games.
!! For money, messages and files I use TCP, because every byte must arrive.

?? What are the three messages of the handshake?
SYN, SYN-ACK, ACK. Can we talk? Yes, do you hear me? Yes.
?? How does TCP notice that a packet was lost?
Its confirmation (the ACK) does not come in time, or the receiver keeps asking for the same byte. Then it is sent again.
?? What is head-of-line blocking?
One missing packet lets everything behind it wait, even if it has already arrived.
?? Why does an app server not open a new connection for each query to the database?
Each new line costs a round trip or two before the first useful byte. A pool keeps some lines open and lends them out.
?? A chat app also has voice calls. Which one for what?
TCP for the messages, because none may get lost. UDP for the voice, because late sound is useless.
