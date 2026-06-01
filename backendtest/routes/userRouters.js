const express = require('express');
const router = express.Router();
const User = require('../models/schema');

router.get('/users', async (req, res)=>{
   try {
      const users = await User.find();
      res.json(users);
   } catch (err) {
      res.status(500).json({message: err.message});
   }
});
router.post('/users', async (req, res)=>{
   try {
      const user = new User(res.body);
      const newUser = await user.save();
      res.status(201).json(newUser);
   } catch (err){
      res.status(400).json({message: err.message});
   }
});
module.exports = router;
