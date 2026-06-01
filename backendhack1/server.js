require('dotenv').config()

const app = require('./src/app')
require('./src/config/db')

const PORT = process.env.PORT || 4000

app.listen(PORT, () => {
  console.log(`Server Running On Port ${PORT}`)
})
