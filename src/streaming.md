title: Streaming: the player chooses the quality
sum: Why the film goes on in the tunnel, why jumping to minute 35 is so quick, what the CDN does, and why a live match comes 20 seconds late.
words: adaptive bitrate streaming hls dash manifest playlist buffer segment player live quality rebuffering start time
---
Ben sits in the train and watches a film. The line is good, then weak, then gone in the tunnel, then good again. **The film goes on.** The trick is not in the servers. It is in the small player on Ben's phone.

## First the list
In front of all pieces stands a small text file: which sizes exist, and where are their pieces? It is called the **manifest**.

::tree The list of lists
Main list
  List 1080p
    piece 0
    piece 1
  List 480p
    piece 0
    piece 1
  List 240p
    piece 0
    piece 1
::

::seq Ben presses play
Phone | CDN
0>1: the main list, please
1+>0: 5 sizes
0>1: list 480p
1+>0: 600 pieces
0>1: piece 0 in 480p || small, so it comes quickly
1+>0: piece 0
0+: the film begins
0>1: piece 1 in 720p
::

All of this is normal HTTP and normal files. So every CDN can keep them, just like photos. No special server is needed. The two well-known forms of the list are **HLS** and **DASH**.

## Then the player decides, for each piece again
This is called **adaptive bitrate streaming**: the quality adapts to the line, again and again. The player always loads some pieces ahead. What is loaded but not yet shown is the **reserve** (buffer).

::flow The circle in the player
Load a piece:s@0,1 | How quick was it?:hl@1,1 | The reserve is...:p@2,1 | One size larger, slowly:ok@2,0 | One size smaller, at once:bad@2,2
Load a piece > How quick was it?
How quick was it? > The reserve is...
The reserve is... > One size larger, slowly: growing
The reserve is... > One size smaller, at once: shrinking
One size larger, slowly > Load a piece
One size smaller, at once > Load a piece
::

::cells The journey of Ben, piece by piece
row Piece: 1, 2, 3, 4, 5, 6, 7, 8
row Line: good, good, good, weak:warm, tunnel:hot, weak:warm, good, good
row Size: 480, 720:ok, 1080:ok, 1080:ok, 240:hot, 360:warm, 720:ok, 1080:ok
row Reserve in s: 4, 10, 18, 14, 5:hot, 8, 15, 24:ok
note: For some seconds it looks poor. But it never stops
::

Up slowly, down quickly. A poor picture for ten seconds is forgotten at once. A film that stops is not.

## Jumping to minute 35
Minute 35 is second 2,100. A piece has 6 seconds. 2,100 / 6 = **piece 350**.

::cells Only this piece is loaded
row Pieces: 0:dim, 1:dim, ..., 349:dim, 350:hot, 351:ok, 352:ok
ptr 4: minute 35 begins here
::

## The CDN carries nearly everything
At a large service 42 million people watch at the same moment. With 5 Mbit/s each this is 210 Tbit/s. No building on earth can send that. So the pieces lie in hundreds of places near the people.

::flow Three layers
Rome:c@0,0 | CDN Rome:cache@1,0
Paris:c@0,1 | CDN Paris:cache@1,1 | Middle store:hl@2,1 | File storage:st@3,1
Oslo:c@0,2 | CDN Oslo:cache@1,2
Rome > CDN Rome
Paris > CDN Paris
Oslo > CDN Oslo
CDN Rome > Middle store
CDN Paris > Middle store
CDN Oslo > Middle store
Middle store > File storage: once
::

::stack Who answers how many requests?
cols: Layer | What lies there | Share, about
{good} **CDN near you** | What many people watch now | 95 of 100
{tcp} **Middle store** | More, for a whole region | 4 of 100
{plain} **File storage** | Everything | 1 of 100
::

The middle store is for rare films. If all three cities ask for the same rare film, our storage is asked only **once**.

- A piece never changes. So it may stay in the CDN for a year.
- A new series starts on Friday at 8 in the evening. The large services put it into the CDN **the night before**, when the lines are empty.
- They even place their own machines into the buildings of the internet providers.

## Live: the same, but in a hurry
For a football match the pieces are made while the match is running. The player wants a small reserve before it begins:

::lanes Why the neighbours cheer before you
x: 0 s, 6 s, 12 s, 18 s, 24 s
lane Camera :: 0-1 piece 1; 1-2 piece 2; 2-3 piece 3; 3-4 piece 4
lane You :: 0-3 wait until three are ready:warm; 3-4 see piece 1:ok
::

So you are about 20 seconds late. If it must be quicker, there is a price:

::stack How late may it be?
cols: The way | Delay | Good for
{good} Normal pieces | 15 to 30 seconds | Films, shows, very many viewers
{ip} Pieces cut into still smaller parts | 2 to 5 seconds | Sport
{eth} No pieces, one direct stream (WebRTC) | Under 1 second | Video calls. A CDN cannot help here
::

## How do you know that it works?
Your servers can look perfectly healthy while a whole city is waiting. Only the player knows the truth. So it reports four numbers:

::stack Four numbers that count
cols: The number | The question
{tcp} Time to start | How long from "play" to the first picture? Good is under 2 seconds
{hot} Stops | How often and how long did it stand still?
{plain} Quality | Which size did people really see?
{warm} Errors | Which pieces did not come?
::

## The official words
| They say | It means |
| **Manifest (playlist)** | The list of all pieces and qualities |
| **ABR (adaptive bitrate)** | The player changes the quality to fit your network |
| **Rebuffering** | It stops to load |
| **DRM** | Films are locked, and the key comes from a licence server |

!! The player chooses the size of each piece by itself. It measures how quickly the last one came.
!! Pieces and lists are normal files over HTTP. So the CDN sends nearly all of the traffic.
!! For live, the length of a piece decides how late the picture is.

?? Who decides about the quality, the server or the player?
The player, again for each piece.
?? Why does a film often begin a bit blurred?
The player takes a small size first, so that it begins at once. Then it goes up.
?? Ben jumps to minute 20. A piece has 6 seconds. Which one is loaded?
Second 1,200 / 6 = piece 200. Nothing before it is needed.
?? Why is a live stream about 20 seconds late?
The player waits until about three pieces of 6 seconds are ready.
?? What is the middle store good for?
Many CDN places ask it instead of our storage. So a rare film is fetched from the storage only once.
