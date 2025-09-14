const { MongoClient, ServerApiVersion } = require('mongodb');

let db;

const dbFuncs = {
  
  connectDb: async (uri = null) => {
    if (db) {
      console.log("Db connection found. Reusing.");
      return db;
    }
    if (!uri) throw new Error("Db uri required.");
    try {
      const client = new MongoClient(uri, {
        serverApi: {
          version: ServerApiVersion.v1,
          strict: true,
          deprecationErrors: true
        }
      });
      await client.connect();
      await client.db("admin").command({ ping: 1 });
      db = client.db("dog_adoption_users");
      console.log("Connected to db.");
      return db;
    } catch (e) {
      console.log("Failed connecting to db: ", e.message);
    }
  },

  getDb: () => {
    if (!db) {
      console.log("Db not connected.");
      return null;
    }
    return db;
  }
}

module.exports = { ...dbFuncs }