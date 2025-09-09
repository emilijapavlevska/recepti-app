# Recipes Web Application

This is a simple web application for displaying recipes. It uses a Node.js and Express back-end to serve recipe data from a MongoDB database.

## Prerequisites

Before you begin, ensure you have the following installed on your system:
*   [Node.js](https://nodejs.org/) (which includes npm)
*   [MongoDB](https://www.mongodb.com/try/download/community)

## Getting Started

Follow these instructions to get the project set up and running on your local machine.

### 1. Installation

```bash
# Navigate to the project folder
cd path/to/your/project

# Install dependencies
npm install
```

### 2. Import the Recipe Data

Before running the application, you need to import the sample recipe data into your MongoDB database.

Make sure your MongoDB server is running. Then, run the following command in your terminal from the project's root directory:

```bash
npm run import
```

This command will connect to your local MongoDB instance, create a database named `RecipeDB`, and import the data from `back-end/data/recipes.json` into a collection called `recipes`.

### 3. Start the Back-End Server

Once the data has been imported, you can start the back-end server.

```bash
npm start
```

You should see a message in the terminal indicating that the server is running, for example: `Server is running on port 3000`. This means your back-end is ready to serve the recipe data.

### 4. View the Application

To see the recipes, open the `front-end/index.html` file directly in your web browser.