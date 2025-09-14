const express = require('express');
const { requireAuth, asyncRouteHandler } = require('./routesUtil');
const { ApiError } = require('../globalUtil');
const pupModel = require('../models/pupModel');
const router = express.Router();

router.use(requireAuth);

router.post('/register', asyncRouteHandler(async (req, res) => {
  const result = await pupModel.registerPup({userId: req.userId, ...req.body});
  console.log(result);
  res.status(200).json("Pup registered!")
}))

router.get('/registered', asyncRouteHandler(async (req, res) => {
  const { userId, query } = req;
  const userRegisteredPups = await pupModel.getPups({ userId, query });
  res.status(200).json(userRegisteredPups);
}))

router.post('/adopt', asyncRouteHandler(async (req, res) => {
    const { userId } = req;
    const { pupId, thanksMessage } = req.body;
    const adoptResult = await pupModel.adoptPup({ userId, pupId, thanksMessage });
    if (adoptResult.acknowledged) {
      res.status(200).json({ Message: "Adoption successful!"});
    } else {
      throw new ApiError("Could not perform adoption operation in db.");
    }
}))

router.get('/adopted', asyncRouteHandler(async (req, res) => {
  const { userId, query } = req;
  const adoptedPups = await pupModel.getAdoptedPups({ userId, query });
  res.status(200).json(adoptedPups);
}))

router.delete('/register', asyncRouteHandler(async (req, res) => {
  const { pupId } = req.body;
  const deleted = await pupModel.unregisterPup({ userId: req.userId, pupId });
  if (deleted) {
    res.status(200).json({ Message: "Unregister success." });
  } else {
    throw new ApiError(400, "No pups matched the query.");
  }
}))

module.exports = router;