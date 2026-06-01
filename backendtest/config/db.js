const mongo = require('mongodb');
const mongodb = mongo();
mongodb.connect('mongodb://localhost:27017/mydb', (err, db)=>{
    if (error){
        console.log('error is not connectingto dashboard');
    }})