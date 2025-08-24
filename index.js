const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 7500

app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@rupudb.gt3dpny.mongodb.net/?retryWrites=true&w=majority&appName=RupuDB`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

// const recipes = require('./data/recipes')

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();
    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");

    const recipesCollection = client.db('recipe_master').collection('recipes');


    // await recipesCollection.insertMany(recipes);
    // await recipesCollection.deleteMany({});


    app.get('/recipes', async(req,res) => {
        const result = await recipesCollection.find().toArray();
        const email = req.query.userEmail;
        res.send(result);
    })

    app.get('/recipes/:id', async(req,res)=> {
        const id = req.params.id;
        const query = {_id: new ObjectId(id)}
        const result = await recipesCollection.findOne(query);
        res.send(result);
    })

    app.delete('/recipes/:id', async(req,res)=>{
      const id = req.params.id;
      const query = {_id: new ObjectId(id)}
      const result = await recipesCollection.deleteOne(query)
      res.send(result)
    })

    app.put('/recipes/:id', async(req,res)=>{
      const id = req.params.id;
      const filter = {_id: new ObjectId(id)}
      const options = { upsert: true };
      const updatedRecipe = req.body;
      const updateDoc = {
        $set: updatedRecipe
      }
      const result = await recipesCollection.updateOne(filter, updateDoc, options);

      res.send(result);

    })

    app.patch('/recipes/:id',async(req,res)=>{
      const { id } = req.params;
  const { likeCount } = req.body;

  const result = await recipesCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { likeCount: likeCount } }
  );

  res.send(result);
    })

    app.get('/recipe/myRecipe/:email',async(req,res)=>{
        const user_email = req.params.email;
        
        const query = {user_email: user_email}
        const result = await recipesCollection.find(query).toArray();
        res.send(result)
    })

    app.get('/recipe/myRecipe/:email/:id', async (req,res)=>{
      const user_email = req.params.email;
      const recipe_id = req.params.id;

      const objectId = new ObjectId(recipe_id);

      const query = {
        user_email: user_email,
        _id: objectId
      }

      const result = await recipesCollection.findOne(query)
      res.send(result)
    })


      
    

    app.post('/recipes', async(req,res)=>{
        const newRecipe = req.body;
        const result = await recipesCollection.insertOne(newRecipe);
        res.send(result);
    })

 
    
 
    app.get("/top-recipes", async (req, res) => {
      const topRecipes = await recipesCollection
        .find()
        .sort({ likeCount: -1 })
        .limit(6) 
        .toArray();
      res.send(topRecipes);
    });





  } finally {
    
  }
}
run().catch(console.dir);


app.get('/',(req,res) => {
    res.send('recipe is getting')
})

app.listen(port, ()=> {
    console.log(`recipe server is running on ${port}`);
})
