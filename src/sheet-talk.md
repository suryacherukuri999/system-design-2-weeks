title: Sheet 3: what to say, also when you are stuck
sum: One good sentence for each step, one pattern for every choice, what their hints mean, and four ways out when your head is suddenly empty.
words: phrases what to say stuck blank mind hints interviewer communication mistakes silence time management cheat sheet nervous
---
Two people know the same things. One speaks in clear steps, the other one jumps. The first one gets the job. So these sentences are worth as much as all the boxes. Take them as they are, or change them until they sound like you.

## One sentence for each step
::stack The first words are the hardest. Here they are
cols: Step | Say it like this
{tcp} 1. Ask | "May I ask some questions first? I would take these three functions, and leave out ..."
{tcp} 2. Rough numbers | "I round boldly. That makes about ... per second. So one database is not enough here."
{tcp} 3. API and data | "I need three calls. The first one ..."
{good} 4. The drawing | "I begin with the simplest drawing that works, and follow one request with my finger."
{hot} 5. Go deep | "I see two hard places: ... and ... I would begin with the first one. Is that all right?"
{tcp} 6. Finish | "The weakest place is ... I would watch ... With ten times more people I would ..."
::

## One pattern for every choice
::flow Four parts of one sentence
I need ...:hl@0,0 | so I take ...:ok@1,0 | because ...:s@2,0 | the price is ...:bad@3,0
I need ... > so I take ...
so I take ... > because ...
because ... > the price is ...
::

"I **need** very quick reading, **so I take** a cache, **because** thousands of people ask for the same thing. **The price is** a value that can be a minute old. Here that is fine."

## Where you should be, and when
::lanes Three moments to look at the clock
x: 0, 5, 10, 15, 20, 25, 30, 35, 40, 45
lane Your talk :: 0-2.4 ask, numbers, calls:cool; 2.4-5 drawing:ok; 5-8 deep:hot; 8-9 end:cool
mark 2.4: first box
mark 5: drawing complete
mark 8: begin to finish
::

::stack You are late? Cut, and say it aloud
cols: You notice | You say
{warm} Minute 12, and still no box | "I take the rest as given and begin to draw. I can change it later."
{warm} Minute 25, and the drawing has holes | "I finish the most important way. The second one works in the same manner."
{warm} Minute 40, and you are deep in a detail | "Let me stop here, so that we have time for the end."
::

## Your head is empty
This happens to nearly everybody, also to very good people. It is not the end of the interview. It becomes bad only if you are silent for two minutes. These four steps nearly always help:

::steps Four ways out
Say it | "Give me half a minute, please." Nobody minds | 5 seconds
Go back | Look at your three functions. Which one does not work yet? | 20 seconds
Take one person | "Anna presses the button. What happens first?" With real numbers | 1 minute
Draw it | Two bars, or three boxes. Your hand often knows more than your head | 1 minute
::

::seq How this sounds
You | Interviewer
0>1: half a minute, please. I write down what I know
0>1: Anna wants the answer in 200 ms
0>1: the calculation takes 2 seconds
0: so it cannot happen while she waits
0+>1: then I calculate it beforehand, and she only reads it
1>0: good. How often do you calculate it?
::

And if nothing helps: "I see two ways, and I am not sure. **Which one would you look at first?**" Asking for a small hint costs little. Saying nothing costs a lot.

## What their sentences mean
::stack Listen to the hint behind the words
cols: They say | It often means | You do
{plain} "Are you sure?" | Something is not right | Go through it with a small example
{plain} "What if this one dies?" | A normal question | The finger game: what happens, who takes over
{plain} "Now it is ten times more" | Your drawing is good, let us stretch it | Do the sum again, and look what breaks first
{plain} "Why not X?" | They want a comparison | One good thing about X, its price, your choice
{plain} "Let us go on" | They have heard enough | Stop at once, without a last sentence
{plain} Nothing. They write | They write | "Does this make sense so far?"
::

## You were wrong
::note Three sentences, and it becomes a plus
"Good point, I have forgotten this." || no excuse
"What goes wrong is: the order waits for ever." || show that you understand it
"I repair it with an end time and a small job." || a known part
::

If you think that **they** are wrong, stay friendly and calculate: "I get 5,000 per second. Do I count something twice?" Sometimes you are right, and then they like it too.

## Better words
::stack Do not say it like this
cols: Weak | Strong
{plain} "I use Kafka." | "Several teams need these events, so I take a log, for example Kafka."
{plain} "It scales." | "With ten times more, the database breaks first. Then I cut it by user."
{plain} "It is always available." | "If this one dies, a follower takes over within 30 seconds."
{plain} "I do not know." | "I have never built this. I would think about it like this: ..."
{plain} "This is easy." | Leave it out. For somebody it is not
::

!! Give me half a minute, please. I write down what I know.
!! I see two ways. I would take the first one because of ... Do you agree?
!! Good point, I have forgotten this. Here is what goes wrong, and here is the repair.

?? Your head is empty. What are the four steps?
Say it, go back to your functions, take one person as an example, draw it.
?? They ask "Are you sure?" What do you do?
Do not defend it. Go through the case with a small example. Then you see whether it is right.
?? What do you say in minute 12 if there is no box on the board?
"I take the rest as given and begin to draw."
?? They say a product name that you have never heard. What now?
"I do not know this one. What kind of part is it?" And then you talk about the kind of part.
?? How do you say that a choice has a price?
"The price is ..., and here that is fine, because ..."
