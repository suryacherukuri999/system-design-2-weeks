title: REST: an API that nobody has to guess
sum: Give every thing an address, use the HTTP methods as verbs, cut long lists into pages, and write errors that a person can understand.
words: rest api design resource noun endpoint pagination offset cursor filter sort error format versioning 202 accepted async job status openapi
---
An **API** is a list of questions that a program answers. It is a promise: "If you send me this, you get that." The phone app, the website and other companies all come through this one door.

::flow One door for everybody
Phone app:c@0,0 | Website:c@0,1 | Another company:x@0,2
API:hl@1,1
Your program:s@2,0 | Database:db@2,2
Phone app > API
Website > API
Another company > API
API > Your program
Your program > Database
::

**REST** is the usual style for such an API. The idea: your system is full of **things** (recipes, users, comments). Each thing has an address. The HTTP method says what you want to do with it. In the official words a thing is a **resource**, and one line of the API, a method with its address, is an **endpoint**.

## Things are nouns, methods are verbs
::stack The recipe app from day 1, as a REST API
cols: I want to | Method and address | Answer
{ip} See the newest recipes | `GET /recipes?limit=20` | 200 and a list
{ip} See recipe 7 | `GET /recipes/7` | 200, or 404
{app} Write a new one | `POST /recipes` | 201 and where it is
{eth} Change its title | `PATCH /recipes/7` | 200
{hot} Delete it | `DELETE /recipes/7` | 204
{ip} See its comments | `GET /recipes/7/comments` | 200 and a list
::

| Not like this | Like this | Why |
|---|---|---|
| `GET /getRecipe?id=7` | `GET /recipes/7` | The method already says "get" |
| `POST /recipes/7/delete` | `DELETE /recipes/7` | There is a method for it |
| `/users/3/books/9/recipes/7/photos` | `/recipes/7/photos` | Two levels are enough |

And a wish that is not a thing, such as "cancel this order"? Then a small verb at the end is fine: `POST /orders/51/cancel`.

## On the board in the interview
Four or five lines are enough. Write behind each line who may use it.

::note This is how it looks on the board
POST /recipes {title, text, photo} || logged in. 201 and the number of the new recipe
GET /recipes/7 || everybody. May be some seconds old
GET /recipes?sort=new&limit=20&after=... || everybody. A page of 20
POST /recipes/7/likes || logged in. Once per person
::

Then say one sentence for each line, and go on. Three or four minutes for all of it.

## Long lists come in pages
Never send a million rows. Cutting a list into pages is called **pagination**. There are two ways.

**By counting (offset).** "Skip 3, give me 3."

::cells Page 2: the database reads the first rows only to throw them away
row Rows: 1:dim, 2:dim, 3:dim, 4:ok, 5:ok, 6:ok, 7, 8, 9
brace 0-2: read, then thrown away
brace 3-5: page 2
::

For page 10,000 with three rows each, it reads 30,000 rows for nothing. And there is a second problem. While you read page 1, somebody writes a new recipe:

::cells A new row X comes in between page 1 and page 2: row 3 appears twice
row I read page 1: 1:ok, 2:ok, 3:ok, 4, 5, 6
row New row X: X:new, 1, 2, 3:hot, 4:ok, 5:ok
brace 3-5: page 2 = skip 3, take 3: row 3 again
::

**By a bookmark (cursor).** "Give me 3 rows after recipe 3." The database jumps straight to this place, and new rows at the top do not disturb.

::cells Page 2 with a cursor: jump straight to the bookmark
row Rows: X:new, 1, 2, 3, 4:ok, 5:ok, 6:ok, 7, 8
ptr 3: bookmark: after row 3
brace 4-6: page 2, always right
::

::stack Which one do I take?
cols: | Offset | Cursor
{plain} Jump to page 50 | Yes | No, only the next page
{plain} Quick on late pages | No | Yes
{plain} Right while new rows arrive | No | Yes
{good} Good for | Small lists for the office | News feeds, chats, everything large
::

## Errors that help
Use the right status code, and always the same form for the text.

::note One form for all errors
HTTP/1.1 400 Bad Request || the code: you must change something
{ "code": "TITLE_TOO_LONG", || for the program: short, and never changed
  "message": "The title may have 100 letters.", || for the person
  "requestId": "req_81hd2" } || with this number you find it in your own notes later
::

> warn: Never do this|Status 200 and in the text "sorry, that did not work". All machines on the way believe that everything is fine: caches keep the error, and no alarm rings.

## Work that takes long
A report needs five minutes. Do not let the client wait. Say "I have begun", and give an address where they can look.

::seq 202 Accepted: begun, but not finished
App | API | Worker
0>1: POST /reports
1~>2: job in the queue
1=>0: 202 Accepted, Location: /jobs/31
0>1: GET /jobs/31
1>0: {"status": "running", "percent": 40}
2+>1: ready
0>1: GET /jobs/31
1+>0: {"status": "done", "result": "/reports/88"}
::

You will use this pattern often: for making a video smaller, for an export, for sending a million mails.

## Changing the API later
Old apps stay on old phones for years. So adding is fine, taking away is not:

::stack Which change breaks an old app?
cols: Harmless | Breaks it
{plain} A new call | Removing a call
{plain} A new field in the answer | Removing or renaming a field
{plain} A new optional filter | A new **required** field
::

Only if you must break something, you make a second version, `/v2/recipes`, and keep the first one alive for a while.

## The official words
| They say | It means |
| **Stateless** | Each call brings everything that is needed |
| **Cursor pagination** | Go on after the last one, not "page 7" |
| **API versioning** | /v1 and /v2 side by side, so that old apps go on |
| **OpenAPI** | The description of the calls that programs can read |

!! I name things with plural nouns, and the HTTP method is the verb.
!! For feeds I use a cursor, because counting gets slow on late pages and shows rows twice when new ones arrive.
!! If the work takes long, I answer 202 at once and give an address for the result.

?? What is wrong with `POST /deleteRecipe?id=7`?
The verb stands in the address. Better: `DELETE /recipes/7`.
?? Why does paging with an offset get slow?
The database must read and throw away all rows before the page.
?? What does a cursor say?
"Give me the next 20 rows after this one." The database jumps to that place.
?? A job takes ten minutes. What does the API answer?
202 Accepted, and an address where the client can ask how it is going.
?? You want to add a new field to the answer. Do you need a new version?
No. Old apps simply do not look at it. Removing or renaming a field breaks them.
