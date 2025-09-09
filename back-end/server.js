const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');
const onto = require('./ontology');

const app = express();
const port = 3000;

app.use(cors());

const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);

function toCanonicalList(input) {
  if (!input) return [];
  const arr = String(input).split(",").map(i => i.trim().toLowerCase()).filter(Boolean);
  const out = [];
  for (const token of arr) {
    let canonical = null;
    for (const [key, data] of Object.entries(onto.ingredients || {})) {
      if (key === token || (Array.isArray(data.synonyms) && data.synonyms.includes(token))) {
        canonical = key;
        break;
      }
    }
    out.push(canonical || token);
  }
  return Array.from(new Set(out));
}

app.get('/recipes', async (req, res) => {
  try {
    await client.connect();
    const db = client.db("RecipeDB");
    const collection = db.collection("recipes");

    const ingredient = req.query.ingredient;
    const category = req.query.category;

    let query = {};
    const canonicalIngredients = toCanonicalList(ingredient);

    if (canonicalIngredients.length && category) {
      query = {
        ingredients: { $in: canonicalIngredients.map(i => new RegExp(i, "i")) },
        category
      };
    } else if (canonicalIngredients.length) {
      query = {
        ingredients: { $in: canonicalIngredients.map(i => new RegExp(i, "i")) }
      };
    } else if (category) {
      query = { category };
    }

    const recipes = await collection.find(query, { projection: { _id: 0 } }).toArray();
    res.json(recipes);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching recipes");
  } finally {
    await client.close();
  }
});

app.get('/api/semantic/search', async (req, res) => {
  try {
    await client.connect();
    const db = client.db("RecipeDB");
    const collection = db.collection("recipes");

    const { ingredient, category } = req.query;
    const canonicalIngredients = toCanonicalList(ingredient);
    if (!canonicalIngredients.length) return res.status(400).json({ error: "Provide ingredient" });

    const query = {
      ingredients: { $in: canonicalIngredients.map(i => new RegExp(i, "i")) }
    };
    if (category) query.category = category;

    const recipes = await collection.find(query, { projection: { _id: 0 } }).toArray();
    res.json(recipes);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error in semantic search");
  } finally {
    await client.close();
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
