const express = require('express');
const mongoose =require('mongoose');

const app = express();
const port = 3000;
// i am global middleware
app.use(express.json());

mongoose.connect('mongodb://localhost:27017/myapp')
.then(()=>console.log('connected to database'))
.catch((err)=>console.log(err));

const useRouter = require('./routes/userRouters');
app.use('/', useRouter);

app.listen(port, ()=>{
    console.log(`server is running on port ${port}`);
})

app.get('/users', (req, res)=>{
    res.send('user mil gaya');
})

app.post('/users', (req, res)=>{
    const {name, role} = req.body;
    if (name==="admin" && role==="admin"){
        res.json({message: "user created successfully"});
    } else{
        res.status(401).json({message: "name is required"});
    }
})