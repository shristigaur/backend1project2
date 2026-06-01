         Backend Assessment Project
                                               Total Marks: 100


 Problem Statement
You need to build a User Management Backend System.
The system should:
Handle user data
Show user profile
Add new users
Log every request
Follow proper code structure (not everything in one file)
 What You Have to Build (Step-by-Step)

 STEP 1: Project Setup 
Create a folder: backend-test
Initialize project:
Install dependencies:

STEP 2: Create Server
Create app.js
Setup Express server
Run server on port 3000
 Expected:
When server starts, console should show: Server started on port 3000

 STEP 3: Add Global Middleware
Use app.use() to create a global middleware.
 Task Requirements:
1. Global Middleware:
It should run for every incoming request
Log the following message in the console: “I am Global Middleware”

2. GET Route (/users):
When a GET request is made to /users
Send the following response in the browser: “User mil gya“
3. POST Route (/users):
When a POST request is made to /users
Send the following response in the browser: “User create ho gya”
Bonus Points :
 1. Log Method + URL
Update middleware to log: I am Global Middleware - GET /users


 STEP 4: Create Proper Folder Structure
Follow this structure:
backend-test/
│
├── controllers/
│   └── userController.js
│
├── routes/
│   └── userRoutes.js
│
├── app.js
❗ Important:
Do NOT write everything inside app.js

STEP 5: Create Routes
Inside routes/userRoutes.js:
1. GET /users
Send an array of dummy users
[
  { "name": "Alice", "age": 22 },
  { "name": "Bob", "age": 20 }
]


2. GET /users/profile
Send a simple response: 
{
  "message": "User profile data"
}


 STEP 6: Use Controller 
❌ Do NOT write logic inside routes
✔️ What to do:
Create controllers/userController.js
Write all logic inside controller
Call controller functions from routes


STEP 7: Connect Routes in App
Import routes in app.js
Use base path: /users

  Final APIs:
http://localhost:3000/users
O/P : [{"name":"Alice","age":22},{"name":"Bob","age":20}]
http://localhost:3000/users/profile
O/P : {"message":"User profile data"}

 STEP 8: Test Using Postman
Open Postman
Test:
GET /users
GET /users/profile
Check:
Response is coming
Correct format

STEP 9: Connect MongoDB

1. Install Dependency
2. Create Folder Structure
         	3. Create .env File
Dummy cloud URL example: MONGO_URI=mongodb://127.0.0.1:27017/myapp
4. Create Config File (config/db.js)
5. Load Environment Variables

Error Handling 
👉 If DB fails: ❌ MongoDB Connection Failed: <error message>

👉 if Server will stop:  SOCHO WHAT YOU WILL USE.

🔸 connection message: console.log(`✅MongoDB Connected`);

STEP 10: Create User Model
Create models folder
Fields:
name → required
email → unique
age → minimum 20



STEP 11: Create APIs
    POST /users
Send JSON from Postman:
{
  "name": "Amit",
  "email": "amit@gmail.com",
  "age": 21
}

Save data to database

  GET /users
Fetch users from database
And show test result on postman
📝 Evaluation
Total Marks: 100
Passing :60
Step-by-step marking will be done
Focus on clean code, proper structure & best practices



Test done 🎉
Picture abhi baaki hai mere dost… 😎




				
