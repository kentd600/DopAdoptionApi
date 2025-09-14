const { getDb } = require('../db');
const z = require('zod');
const b = require('bcrypt');
const { ApiError } = require('../globalUtil');

const userSchema = z.object({
  username: z.string()
    .regex(/^(?!.*?\b(admin|administrator)\b).*$/gmi, "Reserved username."),
  password: z.string()
    .min(12, "Password must be at least 12 characters.")
    .regex(/^(?=.*[a-z])(?=.*[0-9])(?=.*[!?@#]).{1,}$/gmi, "Password must contain letters, numbers and special characters (!?@#)")
})

const userModelFuncs = {
  createUser: async (data) => {
    const db = getDb();
    const usersCollection = db.collection('users');
    const saltRounds = 10;
    const { username, password } = data;
    userSchema.parse({ username, password });
    if(await usersCollection.findOne({ username })) {
      throw new ApiError("Username is unavailable.");
    }
    b.hash(password, saltRounds, async (err, passhash) => {
      if (err) throw new ApiError(err.message);
      await usersCollection.insertOne({ username, passhash });
    })
    return true;
  },

  signIn: async (data) => {
    const db = getDb();
    const usersCollection = db.collection('users');
    const { username, password } = data;
    const user = await usersCollection.findOne({ username });
    if (!user) throw new ApiError("User not found.");
    const passMatch = await b.compare(password, user.passhash);
    if (passMatch) {
      return user._id.toString();
    }
    else {
      throw new ApiError("Incorrect password.");
    }
  }
}

module.exports = { ...userModelFuncs }