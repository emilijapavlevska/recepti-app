function searchRecipes() {
  console.log("searchRecipes called");

  const ingredient = document.getElementById("ingredientInput").value.trim();
  const category = document.getElementById("categorySelect").value.trim();
  const sortValue = document.getElementById("sortSelect").value;

  let url = "http://localhost:3000/recipes";
  if (ingredient || category) {
    url += "?";
    const params = [];
    if (ingredient) params.push("ingredient=" + encodeURIComponent(ingredient));
    if (category) params.push("category=" + encodeURIComponent(category));
    url += params.join("&");
  }

  fetch(url)
    .then(response => response.json())
    .then(data => {
      if (sortValue === "caloriesAsc") {
        data.sort((a, b) => a.calories - b.calories);
      } else if (sortValue === "caloriesDesc") {
        data.sort((a, b) => b.calories - a.calories);
      } else if (sortValue === "nameAsc") {
        data.sort((a, b) => a.name.localeCompare(b.name));
      } else if (sortValue === "nameDesc") {
        data.sort((a, b) => b.name.localeCompare(a.name));
      }

      const resultsDiv = document.getElementById("results");
      resultsDiv.innerHTML = "";

      if (!data || data.length === 0) {
        resultsDiv.innerHTML = "<p>No recipes found.</p>";
        return;
      }

      data.forEach(recipe => {
        const col = document.createElement("div");
        col.className = "col-md-4";

        const card = document.createElement("div");
        card.className = "card recipe-card h-100";
        card.onclick = () => showDetails(recipe);

        const img = document.createElement("img");
        img.src = recipe.image || 'https://via.placeholder.com/400x300';
        img.className = "card-img-top";
        img.alt = recipe.name;

        const cardBody = document.createElement("div");
        cardBody.className = "card-body";

        const title = document.createElement("h5");
        title.className = "card-title";
        title.textContent = recipe.name;

        const category = document.createElement("p");
        category.className = "card-text";
        category.innerHTML = `<strong>Category:</strong> ${recipe.category}`;

        const calories = document.createElement("p");
        calories.className = "card-text";
        calories.innerHTML = `<strong>Calories:</strong> ${recipe.calories}`;

        const favButton = document.createElement("button");
        favButton.className = "btn btn-sm btn-outline-primary";
        favButton.textContent = "Add to Favorites";
        favButton.onclick = (event) => {
          event.stopPropagation();
          addToFavorites(recipe);
        };

        cardBody.appendChild(title);
        cardBody.appendChild(category);
        cardBody.appendChild(calories);
        cardBody.appendChild(favButton);

        card.appendChild(img);
        card.appendChild(cardBody);
        col.appendChild(card);
        resultsDiv.appendChild(col);
      });
    })
    .catch(err => console.error("Fetch error:", err));
}

function showDetails(recipe) {
  document.getElementById("modalTitle").innerText = recipe.name;
  document.getElementById("modalImage").src = recipe.image || 'https://via.placeholder.com/600x400';
  document.getElementById("modalCategory").innerText = recipe.category;
  document.getElementById("modalCalories").innerText = recipe.calories;

  const ingredientsList = document.getElementById("modalIngredients");
  ingredientsList.innerHTML = "";
  recipe.ingredients.forEach(ingredient => {
    const li = document.createElement("li");
    li.textContent = ingredient;
    ingredientsList.appendChild(li);
  });

  document.getElementById("modalPreparation").innerText =
    recipe.preparation || "No preparation instructions.";

  const modal = new bootstrap.Modal(document.getElementById("recipeModal"));
  modal.show();
}

function closeModal() {
  const modalEl = document.getElementById("recipeModal");
  const modal = bootstrap.Modal.getInstance(modalEl);
  modal.hide();
}

function addToFavorites(recipe) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  if (favorites.find(r => r.name === recipe.name)) {
    alert("This recipe is already in favorites.");
    return;
  }
  favorites.push(recipe);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  alert("Recipe added to favorites!");
}

function removeFromFavorites(recipeName) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  favorites = favorites.filter(r => r.name !== recipeName);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  showFavorites();
}

function showFavorites() {
  const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  const resultsDiv = document.getElementById("results");
  resultsDiv.innerHTML = "";

  if (favorites.length === 0) {
    resultsDiv.innerHTML = "<p>No favorites saved.</p>";
    return;
  }

  favorites.forEach(recipe => {
    const col = document.createElement("div");
    col.className = "col-md-4";

    const card = document.createElement("div");
    card.className = "card recipe-card h-100";

    const img = document.createElement("img");
    img.src = recipe.image || 'https://via.placeholder.com/400x300';
    img.className = "card-img-top";
    img.alt = recipe.name;

    const cardBody = document.createElement("div");
    cardBody.className = "card-body";

    const title = document.createElement("h5");
    title.className = "card-title";
    title.textContent = recipe.name;

    const category = document.createElement("p");
    category.className = "card-text";
    category.innerHTML = `<strong>Category:</strong> ${recipe.category}`;

    const calories = document.createElement("p");
    calories.className = "card-text";
    calories.innerHTML = `<strong>Calories:</strong> ${recipe.calories}`;

    const detailsButton = document.createElement("button");
    detailsButton.className = "btn btn-sm btn-primary me-2";
    detailsButton.textContent = "View Details";
    detailsButton.onclick = () => showDetails(recipe);

    const removeButton = document.createElement("button");
    removeButton.className = "btn btn-sm btn-outline-danger";
    removeButton.textContent = "Remove Favorite";
    removeButton.onclick = () => removeFromFavorites(recipe.name);

    cardBody.appendChild(title);
    cardBody.appendChild(category);
    cardBody.appendChild(calories);
    cardBody.appendChild(detailsButton);
    cardBody.appendChild(removeButton);

    card.appendChild(img);
    card.appendChild(cardBody);
    col.appendChild(card);
    resultsDiv.appendChild(col);
  });
}

function clearFilters() {
  document.getElementById("ingredientInput").value = "";
  document.getElementById("categorySelect").value = "";
  document.getElementById("sortSelect").value = "";
  searchRecipes();
}

window.onload = function() {
  searchRecipes();
};
