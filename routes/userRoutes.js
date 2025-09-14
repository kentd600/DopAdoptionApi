const express = require('express');
const { createSecretKey } = require('crypto');
const { SignJWT } = require('jose');
const jwtKey = createSecretKey(process.env.JWT_SECRET, 'utf-8');
const router = express.Router();

const genSignedToken = async (userId) => {
  const token = await new SignJWT({ userId })
  .setProtectedHeader({ alg: "HS256" })
  .setIssuedAt()
  .setIssuer(process.env.JWT_ISSUER)
  .setAudience(process.env.JWT_AUDIENCE)
  .setExpirationTime(process.env.JWT_EXPIRATION)
  .sign(jwtKey);
  return token;
}

const userModel = require('../models/userModel');

router.post('/login', async (req, res) => {
  console.log(req.headers);
  try {
    const result = await userModel.signIn(req.body);
    if (result) {
      const signedToken = await genSignedToken(result);
      res.status(200)
      .cookie("jwt", signedToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 1000 * 60 * 60
      })
      .json({
        message: "Sign-in successful."
      });
    }
  } catch (e) {
    res.status(400).json({
      message: e.message
    });
  }
})

router.post('/', async (req, res) => {
  try {
    const result = await userModel.createUser(req.body);
    if (result) {
      res.status(200).json({
        message: "Successfully added user."
      })
    }
  } catch(e) {
      res.status(400).json({
        message: e.message
      })
  }
})

module.exports = router;