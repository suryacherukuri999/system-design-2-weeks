title: The data model of a photo app
sum: Step 3 of every interview: which tables, which columns, which keys? We do it for an app like Instagram, and learn when a copy of a fact is allowed after all.
words: data model schema design entities relations denormalization counter copies instagram tables unique pair index questions first materialized view
---
In the interview you get about two minutes for this: "And which data do you keep?" Do it always in the same order.

::steps From a wish to tables
Find the things | Users and photos
Link them | Who has many of what? Where are pairs?
Write down the questions | "The newest photos of Anna"
Make these questions quick | The right order of rows, and sometimes a copy
::

## 1. and 2. The things and their links
"People post photos, follow each other, and like photos." Look for the nouns. These are the tables. Look for the verbs between two of them: following and liking. These are the pairs.

::flow The photo app: an arrow means "holds the key of"
likes:db@1,0
users:hl@0,1 | photos:hl@2,1
follows:db@1,2
photos > users: user_id
likes > users
likes > photos
follows > users: twice
::

::tables Four small tables, with a few columns each
[users] id, name
7, Anna !cool
8, Ben !warm
[photos] id, user_id, file, created
51, 7, p51.jpg, 18:05 !cool
[likes] photo_id, user_id
51, 8 !warm
[follows] who, whom
8, 7 !warm
::

The photo itself is **not** in the table. It lies in file storage, and the row holds only its name. In the interview, name only the columns that matter. Nobody wants to hear `updated_at`.

## The pair that cannot come twice
What if Ben presses "like" twice? Say to the database: the pair (photo, user) may exist only once. This is a **unique** rule. The second press is refused, and the number of likes stays right. You know this trick from yesterday: write at once, and let the database decide.

## 3. Write down the questions
Now go through the screens of the app. Each screen asks the database something.

::stack Screens and their questions
cols: Screen | Question | How often?
{ip} The page of Anna | Her newest 20 photos | often
{hot} The start page | The newest photos of everybody I follow | all the time
{app} Below a photo | How many likes? Did I like it? | with every photo
{plain} Settings | My own data | rarely
::

For the first one, the photos must be findable by "user, newest first". For this we need an index, and it is the topic of [the next lesson](indexes.html). The second one is so hard that it is a design question of its own (day 6). And the third one shows a problem:

## 4. A number that is asked for again and again
Counting the likes each time means: read a million rows, for one small number, each time somebody looks. So keep the number itself, in the row of the photo.

::flow Count each time, or keep a counter?
Open the photo#1:c@0,0 | Count 1 million rows:bad@1,0
Open the photo#2:c@0,1 | Read the counter:ok@1,1
New like:c@2,1
Open the photo#1 => Count 1 million rows: slow
Open the photo#2 +> Read the counter: quick
New like > Read the counter: plus 1
::

The same fact is now in two places: in the rows of `likes`, and as a number in `photos`. This is a **copy on purpose**, and it has a name: **denormalization**. (Some databases can keep a ready result like this by themselves. Then it is called a **materialized view**.)

### When is a copy allowed?
Copies make reading quick and writing harder. When Anna changes her name, and her name stands in each of her photos, this happens:

::flow One change, many writes
Anna changes her name:c@0,1 | users, 1 row:db@1,0
photos, 3,000 rows:db@1,1 | search list:db@1,2
Anna changes her name > users, 1 row
Anna changes her name => photos, 3,000 rows
Anna changes her name => search list
::

So compare two numbers: how often is it read, how often does it change?

::bars The name of Anna, copied into each photo: is it worth it?
scale: log
Read per day | 50 million | 50000000 | good
Changed per day | 2,000 | 2000 | hot
::

25,000 reads for one change. Here the copy is a very good deal. And a third rule: one place stays the **original**. All others are only copies that can be made again. If a counter is wrong, you count the rows once and repair it.

## On the board
::note Two minutes, and this stands on the board
users: id, name || the people
photos: id, user_id, file, created, like_count || the counter is a copy on purpose
likes: photo_id, user_id (unique) || one like per person
follows: who, whom (unique) || pairs
files in file storage || only the name of the file is in the table
::

::flow And how the start page walks through it
Ben:c@0,0 | follows:db@1,0 | photos:db@2,0 | File storage:st@3,0
Ben > follows: whom?
follows > photos: newest?
photos > File storage: files
::

## The official words
| They say | It means |
| **Entity** | A thing you keep facts about |
| **Primary key, foreign key** | The number of the row, and the number of a row in another table |
| **One to many, many to many** | One person has many orders, and many students have many courses |
| **Normalization, denormalization** | Each fact once, or again on purpose |
| **Schema** | The plan of the tables |

!! I find the things, link them, then write down the questions of the screens, and only then I choose keys and indexes.
!! A pair such as "Ben likes photo 51" gets a unique rule, so a double press does no harm.
!! I copy a fact only if it is read much more often than it changes, and one place stays the original.

?? How do you find the tables in a question?
The nouns are the things. The verbs between two of them, such as follow or like, are tables with pairs.
?? How do you make sure that one person can like a photo only once?
A unique rule on the pair (photo, user). The database refuses the second row.
?? What does denormalization mean?
The same fact is stored a second time on purpose, so that reading gets quicker.
?? Why keep a counter instead of counting the likes?
Counting reads up to a million rows for one number. The counter is one read.
?? The counter is wrong after a crash. What now?
The rows of the likes table are the original. Count them once and write the right number.
