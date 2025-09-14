const z = require("zod");
const { ObjectId } = require('mongodb');
const { getDb } = require('../db');
const { ApiError, parseQueryBool } = require('../globalUtil');

const pupSchema = z.object({
  registeredUserId: z.string(),
  name: z.string(),
  description: z.string(),
  adoptionStatus: z.boolean(),
  adoptedUserId: z.string(),
  thanksMessage: z.string()
})

const pupModelFuncs = {
  registerPup: async (data) => {
    const { userId, name, description } = data;
    const pupsCollection = getDb().collection('pups');
    const pup = {
      registeredUserId: userId,
      name,
      description,
      adoptionStatus: false,
      adoptedUserId: "",
      thanksMessage: ""
    }
    const parsedPup = pupSchema.safeParse(pup);
    if (!parsedPup.success) throw new ApiError("Name and description are required for pup!", 400);
    const result = await pupsCollection.insertOne(pup)
    return result.insertedId;
  },

  adoptPup: async (data) => {
    const db = getDb();
    const pupsCollection = db.collection('pups');
    const { userId, pupId } = data;
    const thanksMessage = data.thanksMessage ?? "The adoptee didn't leave a message, but we are grateful for the adoption!";
    const pupIdObj = new ObjectId(pupId);
    const toAdopt = await pupsCollection.findOne({ _id: pupIdObj });
    if (toAdopt.adoptionStatus === true) {
      throw new ApiError('Pup already adopted!');
    }
    if (toAdopt._id === userId) {
      throw new ApiError('Cannot adopt a pup you listed yourself!');
    }
    const result = await pupsCollection.updateOne(
      { _id: pupIdObj },
      { $set: { 
        adoptionStatus: true,
        adoptedUserId: userId,
        thanksMessage
      } },
      {}
    );
    return result;
  },

  getPups: async (data) => {
    const { userId, query } = data;
    const pupsCollection = getDb().collection('pups');
    const cursor = await pupsCollection
    .find({
      registeredUserId: userId,
      ...(query.adopted && { adoptionStatus: parseQueryBool(query.adopted) })
    })
    .sort({ name: 1 })
    .skip(parseInt(query.skip ?? 0, 10))
    .limit(parseInt(query.limit ?? 10, 10))
    .project({ 
      _id: 0,
      registeredUserId: 0,
      adoptedUserId: 0
    });
    const result = [];
    for await (const doc of cursor) {
      result.push(doc);
    }
    return result;
  },

  unregisterPup: async (data) => {
    const { userId, pupId } = data;
    const pupObjId = new ObjectId(pupId);
    const pupsCollection = getDb().collection('pups');
    const toUnregister = await pupsCollection.findOne({ _id: pupObjId });
    if (!toUnregister) throw new ApiError ("No pups matched the query.");
    if (toUnregister.adoptionStatus) {
      throw new ApiError ("Pup already adopted.");
    } else {
      console.log(pupObjId, userId);
      const result = await pupsCollection.deleteOne({
        _id: pupObjId,
        registeredUserId: userId
      })
      if (result.deletedCount === 1) {
        return true;
      } else {
        return false;
      }
    }
  },

  getAdoptedPups: async (data) => {
    const { userId, query } = data;
    const db = getDb();
    const pupsCollection = db.collection('pups');
    const result = [];
    const userAdoptedPups = await pupsCollection
    .find({ adoptedUserId: userId })
    .sort({ name: 1 })
    .skip(parseInt(query.skip ?? 0, 10))
    .limit(parseInt(query.limit ?? 10, 10))
    .project({
      _id: 0,
      adoptedUserId: 0,
      adoptionStatus: 0
    });
    for await (const pup of userAdoptedPups) {
      result.push(pup);
    };
    return result;
  }
}

module.exports = { ...pupModelFuncs }