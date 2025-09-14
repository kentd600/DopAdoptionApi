const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const { connectDb } = require('./db');

const app = express();
const port = process.env.PORT;

const userRoutes = require('./routes/userRoutes');
const adoptionRoutes = require('./routes/pupRoutes');

app.use(express.json());
app.use(cors());
app.use(cookieParser());
app.use('/users', userRoutes);
app.use('/pups', adoptionRoutes);
app.use((req, res) => {
  res.status(404).json({ Error: "Requested endpoint/method combination does not exist!" });
})
app.use((err, req, res, next) => {
  console.log(err);
  res.status(err.status).json({ error: err.message });
})

connectDb(process.env.MONGODB_URI).then(async () => {
  app.listen(port, (e) => {
    if (e) console.log(e);
  });
})
.catch((e) => {
  console.log(e);
})