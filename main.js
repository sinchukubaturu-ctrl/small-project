const apiBase = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const mealLookupBase = "https://www.themealdb.com/api/json/v1/1/lookup.php?i=";

const authScreen = document.getElementById("auth-screen");
const appScreen = document.getElementById("app-screen");
const signInForm = document.getElementById("sign-in-form");
const signUpForm = document.getElementById("sign-up-form");
const signInEmail = document.getElementById("sign-in-email");
const signInPassword = document.getElementById("sign-in-password");
const signUpName = document.getElementById("sign-up-name");
const signUpEmail = document.getElementById("sign-up-email");
const signUpPassword = document.getElementById("sign-up-password");
const signupText = document.getElementById("signup-text");
const showSigninBtn = document.getElementById("show-signin");
const forgotPasswordBtn = document.getElementById("forgot-password");
const resetPasswordBtn = document.getElementById("reset-password-button");
const closePasswordModalBtn = document.getElementById("close-reset-modal");
const cancelPasswordResetBtn = document.getElementById("cancel-reset-button");
const passwordResetModal = document.getElementById("password-reset-modal");
const resetEmailDisplay = document.getElementById("reset-email-display");
const resetPasswordInput = document.getElementById("reset-password");
const resetPasswordConfirmInput = document.getElementById("reset-password-confirm");
const welcomeText = document.getElementById("welcome-text");
const searchInput = document.getElementById("recipe-search");
const searchButton = document.getElementById("search-button");
const randomButton = document.getElementById("random-button");
const recipeGrid = document.getElementById("recipe-grid");
const resultsInfo = document.getElementById("results-info");
const recipeModal = document.getElementById("recipe-modal");
const closeModal = document.getElementById("close-modal");
const modalImage = document.getElementById("modal-image");
const modalName = document.getElementById("modal-name");
const modalPrice = document.getElementById("modal-price");
const modalCategory = document.getElementById("modal-category");
const modalIngredients = document.getElementById("modal-ingredients");
const modalInstructions = document.getElementById("modal-instructions");
const youtubeLink = document.getElementById("youtube-link");
const videoRecipeTitle = document.getElementById("video-recipe-title");
const saveButton = document.getElementById("save-button");
const addCartButton = document.getElementById("add-cart-button");

const homeView = document.getElementById("home-view");
const wishlistView = document.getElementById("wishlist-view");
const cartView = document.getElementById("cart-view");
const checkoutView = document.getElementById("checkout-view");
const successView = document.getElementById("success-view");
const ordersView = document.getElementById("orders-view");
const ordersList = document.getElementById("orders-list");

const wishlistList = document.getElementById("wishlist-list");
const savedListElement = document.getElementById("saved-list");
const cartList = document.getElementById("cart-list");
const cartTotal = document.getElementById("cart-total");
const cartItemCount = document.getElementById("cart-item-count");
const checkoutButton = document.getElementById("checkout-button");

const navHome = document.getElementById("nav-home");
const navWishlist = document.getElementById("nav-wishlist");
const navSaved = document.getElementById("nav-saved");
const navCart = document.getElementById("nav-cart");
const navOrders = document.getElementById("nav-orders");
const cartBadge = document.getElementById("cart-badge");
const ordersBadge = document.getElementById("orders-badge");

const savedView = document.getElementById("saved-view");
const saveAllSavedImagesButton = document.getElementById("save-all-saved-images");

// Checkout Flow
const stepAddress = document.getElementById("step-address");
const stepPayment = document.getElementById("step-payment");
const addressFormContainer = document.getElementById("address-form-container");
const paymentFormContainer = document.getElementById("payment-form-container");
const addressForm = document.getElementById("address-form");
const backToCartBtn = document.getElementById("back-to-cart");
const backToAddressBtn = document.getElementById("back-to-address");
const completePaymentBtn = document.getElementById("complete-payment");
const payAmountBtn = document.getElementById("pay-amount-btn");
const successHomeBtn = document.getElementById("success-home-btn");
const successOrdersBtn = document.getElementById("success-orders-btn");
const successOrderList = document.getElementById("success-order-list");
const signOutBtn = document.getElementById("sign-out");

const databaseView = document.getElementById("database-view");
const databaseContent = document.getElementById("database-content");
const exportDataBtn = document.getElementById("export-data");
const viewAllDataBtn = document.getElementById("view-all-data");

let currentUser = null;
let currentMeal = null;
let userData = loadUserData();
const defaultQuery = "Chicken";

function loadUserData() {
  const saved = localStorage.getItem("smartRecipeUsers");
  return saved ? JSON.parse(saved) : { users: {}, saved: {}, carts: {} };
}

function saveUserData() {
  localStorage.setItem("smartRecipeUsers", JSON.stringify(userData));
}

function showElement(element) {
  if(element) element.classList.remove("hidden");
}

function hideElement(element) {
  if(element) element.classList.add("hidden");
}

function ensureUserCollections(email) {
  if (!userData.saved[email]) userData.saved[email] = [];
  if (!userData.carts[email]) userData.carts[email] = [];
  if (!userData.orders) userData.orders = {};
  if (!userData.orders[email]) userData.orders[email] = [];
  if (!userData.globalOrders) userData.globalOrders = [];
  if (!userData.orderCounter) userData.orderCounter = 0;

  userData.saved[email] = userData.saved[email]
    .map((item) => {
      if (typeof item === "string") return null;
      return item;
    })
    .filter(Boolean);

  userData.carts[email] = userData.carts[email]
    .map((item) => ({
      ...item,
      price: parseFloat(item.price || 0),
      rating: Number(item.rating || 4.2),
      strMealThumb: item.strMealThumb || "",
    }))
    .filter((item) => item.idMeal && item.strMeal && item.price > 0);
    
  // Patch old orders that might be missing orderId/orderDate
  Object.keys(userData.orders).forEach(userEmail => {
    if (userData.orders[userEmail]) {
      userData.orders[userEmail] = userData.orders[userEmail].map(order => {
        if (!order.orderId) {
          userData.orderCounter = (userData.orderCounter || 0) + 1;
          order.orderId = `ORD${String(userData.orderCounter).padStart(6, '0')}`;
          order.orderDate = order.orderDate || new Date().toISOString();
          order.status = order.status || 'active';
        }
        return order;
      });
    }
  });
    
  // Force clean up for the active user if ensureUserCollections is running
  saveUserData();
}

function formatRupees(amount) {
  return `\u20B9${Number(amount).toFixed(2)}`;
}

function getRatingClass(ratingValue) {
  return Number(ratingValue) >= 4 ? "rating-tag rating-tag-high" : "rating-tag";
}

function buildRating(mealOrId) {
  const thumbSeed = typeof mealOrId === "object" ? (mealOrId.strMealThumb || "") : "";
  const rawId = typeof mealOrId === "string" ? mealOrId : mealOrId.idMeal || "0";
  const idNumber = parseInt(rawId, 10) || 0;
  const imageInfluence = thumbSeed.length % 7;
  const rating = 3.4 + ((idNumber + imageInfluence) % 16) / 10;
  return Math.min(rating, 4.9).toFixed(1);
}

function buildPrice(meal) {
  const ingredients = getMealIngredients(meal);
  const baseRupees = 40;
  const perIngredient = 18;
  const price = baseRupees + ingredients.length * perIngredient;
  return Math.min(price, 499).toFixed(2);
}

function createCompactMeal(meal) {
  return {
    idMeal: meal.idMeal,
    strMeal: meal.strMeal,
    strMealThumb: meal.strMealThumb,
    strCategory: meal.strCategory || "Recipe",
    price: parseFloat(buildPrice(meal)),
    rating: parseFloat(buildRating(meal)),
  };
}

// View Management
function renderSaved() {
  if (!currentUser) return;
  
  // Combine all saved recipes from all users
  let allSavedRecipes = [];
  
  // Get saved recipes from current user
  if (userData.saved && userData.saved[currentUser]) {
    allSavedRecipes = [...userData.saved[currentUser]];
  }
  
  // Get saved recipes from all other users (if you want to show all saved recipes)
  Object.keys(userData.saved).forEach(email => {
    if (email !== currentUser && userData.saved[email]) {
      allSavedRecipes = [...allSavedRecipes, ...userData.saved[email]];
    }
  });
  
  // Remove duplicates based on recipe ID
  const uniqueSavedRecipes = [];
  const seenIds = new Set();
  
  allSavedRecipes.forEach(recipe => {
    if (!seenIds.has(recipe.idMeal)) {
      seenIds.add(recipe.idMeal);
      uniqueSavedRecipes.push(recipe);
    }
  });
  
  console.log('Rendering saved recipes:', uniqueSavedRecipes.length);
  
  if(savedListElement) savedListElement.innerHTML = "";
  
  if (!uniqueSavedRecipes.length) {
    if(savedListElement) savedListElement.innerHTML = '<div class="collection-empty">No saved recipes found.</div>';
    return;
  }
  
  uniqueSavedRecipes.forEach(recipe => {
    const card = createCollectionCard(recipe, removeFromSaved);
    if(savedListElement) savedListElement.appendChild(card);
  });
}

function saveAllSavedImages() {
  if (!currentUser) return;
  
  // Combine all saved recipes from all users
  let allSavedRecipes = [];
  
  Object.keys(userData.saved).forEach(email => {
    if (userData.saved[email]) {
      allSavedRecipes = [...allSavedRecipes, ...userData.saved[email]];
    }
  });
  
  // Remove duplicates
  const uniqueSavedRecipes = [];
  const seenIds = new Set();
  
  allSavedRecipes.forEach(recipe => {
    if (!seenIds.has(recipe.idMeal)) {
      seenIds.add(recipe.idMeal);
      uniqueSavedRecipes.push(recipe);
    }
  });
  
  uniqueSavedRecipes.forEach((recipe, index) => {
    setTimeout(() => {
      const link = document.createElement('a');
      link.href = recipe.strMealThumb || '';
      link.download = `${recipe.strMeal || 'recipe'}-${index + 1}.jpg`;
      link.click();
    }, index * 200);
  });
}

function renderDatabase() {
  console.log('=== DATABASE VIEW ===');
  console.log('All User Data:', userData);
  
  let html = '<div class="database-section">';
  
  // Users Section
  html += '<div class="db-section"><h3>Users</h3>';
  Object.keys(userData.users).forEach(email => {
    const user = userData.users[email];
    html += `
      <div class="db-item">
        <strong>Email:</strong> ${email}<br>
        <strong>Name:</strong> ${user.name}<br>
        <strong>Registered:</strong> ${new Date().toLocaleDateString()}
      </div>
    `;
  });
  html += '</div>';
  
  // Saved Recipes Section
  html += '<div class="db-section"><h3>Saved Recipes</h3>';
  let totalSaved = 0;
  Object.keys(userData.saved).forEach(email => {
    if (userData.saved[email]) {
      totalSaved += userData.saved[email].length;
      html += `
        <div class="db-item">
          <strong>User:</strong> ${email}<br>
          <strong>Saved Count:</strong> ${userData.saved[email].length}
        </div>
      `;
    }
  });
  html += `<div class="db-summary">Total Saved Recipes: ${totalSaved}</div></div>`;
  
  // Orders Section
  html += '<div class="db-section"><h3>Orders</h3>';
  let totalOrders = 0;
  let activeOrders = 0;
  if (userData.globalOrders) {
    totalOrders = userData.globalOrders.length;
    activeOrders = userData.globalOrders.filter(order => order.status === 'active').length;
  }
  html += `
    <div class="db-item">
      <strong>Total Orders:</strong> ${totalOrders}<br>
      <strong>Active Orders:</strong> ${activeOrders}
    </div>
  `;
  
  // Carts Section
  html += '<div class="db-section"><h3>Carts</h3>';
  let totalCartItems = 0;
  Object.keys(userData.carts).forEach(email => {
    if (userData.carts[email]) {
      totalCartItems += userData.carts[email].length;
      html += `
        <div class="db-item">
          <strong>User:</strong> ${email}<br>
          <strong>Cart Items:</strong> ${userData.carts[email].length}
        </div>
      `;
    }
  });
  html += `<div class="db-summary">Total Cart Items: ${totalCartItems}</div></div>`;
  
  html += '</div>';
  
  if(databaseContent) databaseContent.innerHTML = html;
}

function exportAllData() {
  const dataStr = JSON.stringify(userData, null, 2);
  const dataBlob = new Blob([dataStr], {type: 'application/json'});
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'smartrecipe-database.json';
  link.click();
  URL.revokeObjectURL(url);
  alert('Database exported successfully!');
}

function switchView(view) {
  // Hide all views and remove active-view class
  const allViews = [homeView, wishlistView, savedView, cartView, ordersView, checkoutView, successView];
  allViews.forEach(v => {
    if (v) {
      v.classList.add("hidden");
      v.classList.remove("active-view");
    }
  });
  
  // Remove active class from all nav buttons
  const navButtons = document.querySelectorAll('.nav-btn');
  navButtons.forEach(btn => btn.classList.remove('active'));
  
  // Show selected view and activate nav button
  switch(view) {
    case 'home':
      if(homeView) { homeView.classList.remove("hidden"); homeView.classList.add("active-view"); }
      if(navHome) navHome.classList.add('active');
      break;
    case 'wishlist':
      if(wishlistView) { wishlistView.classList.remove("hidden"); wishlistView.classList.add("active-view"); }
      if(navWishlist) navWishlist.classList.add('active');
      break;
    case 'saved':
      if(savedView) { savedView.classList.remove("hidden"); savedView.classList.add("active-view"); }
      if(navSaved) navSaved.classList.add('active');
      renderSaved();
      break;
    case 'cart':
      if(cartView) { cartView.classList.remove("hidden"); cartView.classList.add("active-view"); }
      if(navCart) navCart.classList.add('active');
      break;
    case 'orders':
      if(ordersView) { ordersView.classList.remove("hidden"); ordersView.classList.add("active-view"); }
      if(navOrders) navOrders.classList.add('active');
      renderOrders();
      break;
    case 'checkout':
      if(checkoutView) { checkoutView.classList.remove("hidden"); checkoutView.classList.add("active-view"); }
      break;
    case 'success':
      if(successView) { successView.classList.remove("hidden"); successView.classList.add("active-view"); }
      break;
  }
}

function showApp() {
  hideElement(authScreen);
  showElement(appScreen);
  ensureUserCollections(currentUser);
  if(welcomeText) welcomeText.textContent = `Welcome back, ${userData.users[currentUser].name}!`;
  if(searchInput) searchInput.value = defaultQuery;
  loadSearchResults(defaultQuery);
  renderWishlist();
  renderCart();
  updateSaveButton(); // Update save button to show count
  updateOrdersBadge();
  updateCartBadge();
  switchView('home');
  
  // Debug orders on app load
  setTimeout(() => {
    debugOrders();
    executeSQLQuery();
  }, 1000);
}

function showAuth() {
  showElement(authScreen);
  hideElement(appScreen);
}

function showSignUp() {
  hidePasswordResetModal();
  hideElement(signInForm);
  showElement(signUpForm);
}

function showSignIn() {
  hidePasswordResetModal();
  hideElement(signUpForm);
  showElement(signInForm);
}

function showPasswordResetModal() {
  const signInEmail = document.getElementById("sign-in-email");
  if(resetEmailDisplay) resetEmailDisplay.value = (signInEmail && signInEmail.value.trim().toLowerCase()) || "";
  if(resetPasswordInput) resetPasswordInput.value = "";
  if(resetPasswordConfirmInput) resetPasswordConfirmInput.value = "";
  hideElement(recipeModal);
  showElement(passwordResetModal);
  if (resetEmailDisplay && resetEmailDisplay.value) {
    if(resetPasswordInput) resetPasswordInput.focus();
  } else {
    if(resetEmailDisplay) resetEmailDisplay.focus();
  }
}

function hidePasswordResetModal() {
  hideElement(passwordResetModal);
  if(resetEmailDisplay) resetEmailDisplay.value = "";
  if(resetPasswordInput) resetPasswordInput.value = "";
  if(resetPasswordConfirmInput) resetPasswordConfirmInput.value = "";
}

function handleSignUp(event) {
  event.preventDefault();
  const name = document.getElementById("sign-up-name").value.trim();
  const email = document.getElementById("sign-up-email").value.trim().toLowerCase();
  const password = document.getElementById("sign-up-password").value;

  if (!name || !email || !password) {
    alert("Please fill in all signup fields.");
    return;
  }

  if (userData.users[email]) {
    alert("This email is already registered. Please sign in.");
    return;
  }

  userData.users[email] = { name, email, password };
  ensureUserCollections(email);
  saveUserData();
  currentUser = email;
  localStorage.setItem("smartRecipeCurrentUser", currentUser);
  showApp();
}

function handleSignIn(event) {
  event.preventDefault();
  const email = document.getElementById("sign-in-email").value.trim().toLowerCase();
  const password = document.getElementById("sign-in-password").value;

  if (!email || !password) {
    alert("Please enter your email and password.");
    return;
  }

  const account = userData.users[email];
  if (!account || account.password !== password) {
    alert("Invalid email or password. Please try again.");
    return;
  }

  currentUser = email;
  ensureUserCollections(currentUser);
  localStorage.setItem("smartRecipeCurrentUser", currentUser);
  showApp();
}

function handleForgotPassword(event) {
  if (event) event.preventDefault();
  showSignIn();
  showPasswordResetModal();
}

function handleResetPassword() {
  const email = resetEmailDisplay.value.trim().toLowerCase();
  const newPassword = resetPasswordInput.value;
  const confirmPassword = resetPasswordConfirmInput.value;

  if (!email) {
    alert("Enter your email to reset your password.");
    return;
  }
  if (!userData.users[email]) {
    alert("No account found for that email.");
    return;
  }
  if (!newPassword || !confirmPassword) {
    alert("Please enter and confirm your new password.");
    return;
  }
  if (newPassword !== confirmPassword) {
    alert("Passwords do not match. Please try again.");
    return;
  }

  userData.users[email].password = newPassword;
  saveUserData();
  hidePasswordResetModal();
  alert("Your password has been reset. You can now sign in with your new password.");
}

function handleCancelReset() {
  hidePasswordResetModal();
}

function handleSignOut() {
  currentUser = null;
  localStorage.removeItem("smartRecipeCurrentUser");
  showAuth();
}

function getMealIngredients(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) {
      ingredients.push(`${measure ? measure.trim() : ""} ${ingredient.trim()}`.trim());
    }
  }
  return ingredients;
}

function createRecipeCard(meal) {
  const card = document.createElement("div");
  card.className = "recipe-card";
  card.innerHTML = `
    <img src="${meal.strMealThumb}" alt="${meal.strMeal}" />
    <div class="recipe-actions">
      <button class="quick-action-btn wishlist-btn" title="Save to Wishlist">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
      </button>
      <button class="quick-action-btn cart-btn" title="Add to Cart">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
      </button>
    </div>
    <div class="recipe-card-body">
      <h3>${meal.strMeal}</h3>
      <div class="recipe-meta recipe-meta-secondary">
        <span>${meal.strCategory || "Recipe"}</span>
      </div>
      <div class="recipe-meta recipe-price-row">
        <span class="price-tag">${formatRupees(buildPrice(meal))}</span>
        <span class="${getRatingClass(buildRating(meal))}">&#9733; ${buildRating(meal)}</span>
      </div>
    </div>
  `;
  card.addEventListener("click", (e) => {
    // Prevent opening modal if a quick action button was clicked
    if (e.target.closest('.quick-action-btn')) return;
    openRecipeModal(meal);
  });

  const wishlistBtn = card.querySelector('.wishlist-btn');
  wishlistBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    currentMeal = meal;
    handleSaveRecipe();
  });

  const cartBtn = card.querySelector('.cart-btn');
  cartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    // Use the dedicated function to add to main cart
    addToMainCart(meal);
  });

  return card;
}

async function loadSearchResults(query) {
  if(!recipeGrid || !resultsInfo) return;
  recipeGrid.innerHTML = "";
  resultsInfo.textContent = "Loading recipes...";
  try {
    const response = await fetch(`${apiBase}${encodeURIComponent(query)}`);
    const data = await response.json();
    const meals = data.meals || [];
    if (!meals.length) {
      resultsInfo.textContent = "No recipes found. Try another keyword.";
      return;
    }
    resultsInfo.textContent = `${meals.length} recipe(s) found for "${query}".`;
    meals.forEach((meal) => recipeGrid.appendChild(createRecipeCard(meal)));
  } catch (error) {
    resultsInfo.textContent = "Unable to load recipes. Check your connection.";
    console.error(error);
  }
}

async function openRecipeById(idMeal) {
  try {
    const response = await fetch(`${mealLookupBase}${encodeURIComponent(idMeal)}`);
    const data = await response.json();
    const meal = data.meals && data.meals[0];
    if (meal) {
      openRecipeModal(meal);
    }
  } catch (error) {
    console.error(error);
  }
}

function openRecipeModal(meal) {
  currentMeal = meal;
  if(modalImage) modalImage.style.backgroundImage = `url(${meal.strMealThumb})`;
  if(modalName) modalName.textContent = meal.strMeal;
  if(modalPrice) modalPrice.textContent = formatRupees(buildPrice(meal));
  if(modalCategory) modalCategory.textContent = `Category: ${meal.strCategory || "N/A"} | Rating: ${buildRating(meal)} \u2605`;
  if(modalIngredients) {
    modalIngredients.innerHTML = "";
    getMealIngredients(meal).forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      modalIngredients.appendChild(li);
    });
  }
  if(modalInstructions) modalInstructions.textContent = meal.strInstructions || "No instructions available.";
  showElement(videoRecipeTitle);
  if (meal.strYoutube && meal.strYoutube.trim()) {
    if(youtubeLink) youtubeLink.href = meal.strYoutube;
  } else {
    if(youtubeLink) youtubeLink.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${meal.strMeal} recipe`)}`;
  }
  if(youtubeLink) {
    youtubeLink.textContent = "Watch the video on YouTube";
    showElement(youtubeLink);
  }
  updateSaveButton();
  showElement(recipeModal);
}

function closeRecipeModal() {
  console.log('Closing recipe modal');
  if(recipeModal) {
    recipeModal.classList.add('hidden');
    currentMeal = null; // Clear current meal
    console.log('Recipe modal closed successfully');
  } else {
    console.error('Recipe modal element not found');
  }
}

function updateSaveButton() {
  if (!currentUser || !saveButton) {
    if (saveButton) {
      saveButton.textContent = "Save Recipe";
      saveButton.disabled = true;
    }
    return;
  }
  
  const savedList = userData.saved[currentUser] || [];
  const savedCount = savedList.length;
  
  if (!currentMeal) {
    // Main save button - show count
    saveButton.textContent = savedCount > 0 ? `Save (${savedCount})` : "Save Recipe";
    saveButton.disabled = false;
    return;
  }
  
  // Modal save button - check if current recipe is saved
  const isSaved = savedList.some((item) => item.idMeal === currentMeal.idMeal);
  saveButton.textContent = isSaved ? "Saved" : "Save Recipe";
  saveButton.disabled = isSaved;
}

function handleSaveRecipe() {
  console.log('Save button clicked');
  
  // Check if user is logged in
  if (!currentUser) {
    alert('Please sign in to save recipes.');
    return;
  }
  
  // Check if current meal is available
  if (!currentMeal) {
    console.error('No current meal available to save');
    alert('No recipe selected to save.');
    return;
  }
  
  console.log('Saving recipe:', currentMeal.strMeal);
  
  // Initialize user's saved list if not exists
  if (!userData.saved[currentUser]) {
    userData.saved[currentUser] = [];
  }
  
  const savedList = userData.saved[currentUser];
  
  // Check if recipe is already saved
  const exists = savedList.some((item) => item.idMeal === currentMeal.idMeal);
  if (exists) {
    alert(`"${currentMeal.strMeal}" is already saved.`);
    return;
  }

  // Create compact meal object and save
  const compactMeal = createCompactMeal(currentMeal);
  savedList.push(compactMeal);
  userData.saved[currentUser] = savedList;
  
  // Save to localStorage
  saveUserData();
  
  // Update UI
  updateSaveButton();
  renderWishlist();
  renderSaved();
  
  // Show success message
  alert(`Image "${currentMeal.strMeal}" has been saved successfully!`);
  
  console.log('Recipe saved successfully:', currentMeal.strMeal);
  
  // Close modal and navigate to saved view
  closeRecipeModal();
  switchView('saved');
}

function handleAddCart() {
  console.log('Add to cart button clicked');
  
  // Check if user is logged in
  if (!currentUser) {
    alert('Please sign in to add items to cart.');
    return;
  }
  
  // Check if current meal is available
  if (!currentMeal) {
    console.error('No current meal available to add to cart');
    alert('No recipe selected to add to cart.');
    return;
  }
  
  console.log('Adding to cart:', currentMeal.strMeal);
  
  // Initialize user's cart if not exists
  if (!userData.carts[currentUser]) {
    userData.carts[currentUser] = [];
  }
  
  const cart = userData.carts[currentUser];
  
  // Check if item is already in cart
  const exists = cart.some((item) => item.idMeal === currentMeal.idMeal);
  if (exists) {
    alert(`"${currentMeal.strMeal}" is already in your cart.`);
    return;
  }

  // Create compact meal object and add to cart
  const compactMeal = createCompactMeal(currentMeal);
  cart.push(compactMeal);
  userData.carts[currentUser] = cart;
  
  // Save to localStorage
  saveUserData();
  
  // Update UI
  updateCartBadge();
  renderCart();
  
  // Show success message
  alert(`"${currentMeal.strMeal}" has been added to your cart!`);
  
  console.log('Item added to cart successfully:', currentMeal.strMeal);
  
  // Close modal and navigate to cart view
  closeRecipeModal();
  switchView('cart');
}

function createOrderCard(order) {
  const card = document.createElement("div");
  card.className = "order-card";
  
  console.log('Creating order card with data:', order); // Debug log
  
  const statusClass = order.status === 'cancelled' ? 'order-cancelled' : 'order-active';
  const statusText = order.status === 'cancelled' ? 'Order Cancelled' : 'Active';
  
  // Handle items - check if it's new format or old format
  let items = [];
  if (order.items && Array.isArray(order.items)) {
    items = order.items;
  } else if (order.strMeal) {
    // Old format - convert to new format
    items = [order];
  }
  
  console.log('Order items:', items);
  console.log('Customer details:', {
    name: order.customerName,
    phone: order.phone,
    address: order.address
  });
  
  const itemsHtml = items.map(item => {
    const ratingClass = getRatingClass(Number(item.rating || 4.0));
    const rating = Number(item.rating || 4.0).toFixed(1);
    return `
      <div class="collection-card" style="display: grid; grid-template-columns: 120px 1fr auto; padding: 16px; background: white; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 12px; gap: 16px;">
        <img src="${item.strMealThumb || ''}" alt="${item.strMeal || 'Recipe'}" class="collection-image" style="width: 120px; height: 100px; object-fit: cover; border-radius: 12px;" />
        <div class="collection-info" style="display: flex; flex-direction: column; justify-content: center;">
          <h4 style="margin: 0 0 4px; font-size: 1.1rem; color: #1f2937; font-weight: 600;">${item.strMeal || 'Unknown Recipe'}</h4>
          <p style="margin: 0 0 12px; color: #64748b; font-size: 0.9rem;">${item.strCategory || "Recipe"}</p>
          <div class="collection-meta" style="display: flex; gap: 12px; align-items: center;">
            <span class="price-tag">${formatRupees(Number(item.price || 0))}</span>
            <span class="${ratingClass}">&#9733; ${rating}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
  
  // Show cancel button for active orders, and remove button for cancelled orders
  const actionsHtml = order.status === 'active' 
    ? `<button class="btn btn-danger cancel-order-btn" data-order-id="${order.orderId}">Cancel Order</button>`
    : `<button class="btn btn-danger remove-order-btn" data-order-id="${order.orderId}">Remove Order</button>`;
  
  card.innerHTML = `
    <div class="order-header">
      <div class="order-info">
        <h4>Order #${order.orderId || 'Unknown'}</h4>
        <p class="order-date">${order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'Unknown Date'}</p>
      </div>
      <div class="order-status ${statusClass}">${statusText}</div>
    </div>
    <div class="order-items">
      <h5>Items:</h5>
      <div class="order-item-list">
        ${itemsHtml}
      </div>
    </div>
    <div class="order-delivery">
      <h5>Delivery Details:</h5>
      <p><strong>Name:</strong> ${order.customerName || 'Not provided'}</p>
      <p><strong>Phone:</strong> ${order.phone || 'Not provided'}</p>
      <p><strong>Address:</strong> ${order.address || 'Not provided'}</p>
    </div>
    <div class="order-actions">
      ${actionsHtml}
    </div>
  `;
  
  const cancelBtn = card.querySelector('.cancel-order-btn');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', (event) => {
      event.preventDefault(); // Prevent any default form submission
      event.stopPropagation(); // Stop event bubbling
      
      if (confirm('Are you sure you want to cancel this order?')) {
        console.log('User confirmed order cancellation for:', order.orderId);
        cancelOrder(order.orderId);
      } else {
        console.log('User cancelled the order cancellation');
      }
    });
  }
  
  // Add event listener for remove button (for cancelled orders)
  const removeBtn = card.querySelector('.remove-order-btn');
  if (removeBtn) {
    removeBtn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      
      if (confirm('Are you sure you want to completely remove this cancelled order?')) {
        console.log('User confirmed order removal for:', order.orderId);
        removeCompletelyOrder(order.orderId);
      } else {
        console.log('User cancelled the order removal');
      }
    });
  }
  
  return card;
}

function createCollectionCard(item, removeHandler) {
  const card = document.createElement("div");
  card.className = "collection-card";
  
  // Debug logging to check image URL
  console.log('Creating collection card for:', item);
  console.log('Image URL:', item.strMealThumb);
  
  // Enhanced image handling with fallback
  const imageUrl = item.strMealThumb || 'https://via.placeholder.com/300x200/cccccc/666666?text=No+Image';
  
  card.innerHTML = `
    <img src="${imageUrl}" alt="${item.strMeal || 'Recipe'}" class="collection-image" 
         onerror="this.src='https://via.placeholder.com/300x200/cccccc/666666?text=Image+Not+Found'" />
    <div class="collection-content">
      <h4>${item.strMeal || 'Unknown Recipe'}</h4>
      <p>${item.strCategory || "Recipe"}</p>
      <div class="collection-meta">
        <span class="price-tag">${formatRupees(Number(item.price || 0))}</span>
        <span class="${getRatingClass(Number(item.rating || 4.0))}">&#9733; ${Number(item.rating || 4.0).toFixed(1)}</span>
      </div>
    </div>
    <button type="button" class="remove-item-btn" aria-label="Remove ${item.strMeal || 'item'}">&times;</button>
  `;

  card.addEventListener("click", (event) => {
    if (event.target.classList.contains("remove-item-btn")) return;
    openRecipeById(item.idMeal);
  });

  const removeButton = card.querySelector(".remove-item-btn");
  removeButton.addEventListener("click", (event) => {
    event.stopPropagation();
    removeHandler(item.idMeal);
  });

  return card;
}

function removeFromWishlist(idMeal) {
  userData.saved[currentUser] = (userData.saved[currentUser] || []).filter((item) => item.idMeal !== idMeal);
  saveUserData();
  renderWishlist();
  updateSaveButton();
}

function removeFromSaved(idMeal) {
  userData.saved[currentUser] = (userData.saved[currentUser] || []).filter((item) => item.idMeal !== idMeal);
  saveUserData();
  renderWishlist();
  renderSaved();
  updateSaveButton();
}

function removeFromCart(idMeal) {
  userData.carts[currentUser] = (userData.carts[currentUser] || []).filter((item) => item.idMeal !== idMeal);
  saveUserData();
  renderCart();
}

function renderWishlist() {
  if (!currentUser || !wishlistList) return;
  const wishlist = userData.saved[currentUser] || [];
  wishlistList.innerHTML = "";

  if (!wishlist.length) {
    wishlistList.innerHTML = '<div class="collection-empty">No items in wishlist yet.</div>';
    return;
  }

  wishlist.forEach((item) => {
    wishlistList.appendChild(createCollectionCard(item, removeFromWishlist));
  });
}

async function saveAllWishlistImages() {
  if (!currentUser) return;
  const wishlist = userData.saved[currentUser] || [];
  if (!wishlist.length) {
    alert("No wishlist images to save.");
    return;
  }

  for (const item of wishlist) {
    if (!item.strMealThumb) continue;
    const link = document.createElement("a");
    link.href = item.strMealThumb;
    link.download = `${item.strMeal.replace(/[^a-z0-9]/gi, "_").toLowerCase()}-${item.idMeal}.jpg`;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  alert("Wishlist images are downloaded to your browser default Downloads folder.");
}

function updateOrdersBadge() {
  if(ordersBadge) {
    const totalOrders = getTotalOrdersCount();
    ordersBadge.textContent = totalOrders;
    console.log('Updated orders badge to:', totalOrders);
  }
}

function updateCartBadge() {
  if(cartBadge && currentUser) {
    const cart = userData.carts[currentUser] || [];
    cartBadge.textContent = cart.length;
    console.log('Updated cart badge to:', cart.length);
  }
}

function renderCart() {
  console.log('Rendering cart for user:', currentUser);
  
  if (!currentUser) {
    console.log('No current user, cannot render cart');
    return;
  }
  
  const cart = userData.carts[currentUser] || [];
  console.log('Cart items:', cart);
  
  // Clear cart list
  if(cartList) cartList.innerHTML = "";
  
  // Update badge first
  updateCartBadge();
  if(cartItemCount) cartItemCount.textContent = cart.length;

  if (!cart.length) {
    console.log('Cart is empty');
    if(cartList) cartList.innerHTML = '<div class="collection-empty">Your cart is empty.</div>';
    if(cartTotal) cartTotal.textContent = formatRupees(0);
    return;
  }

  console.log('Rendering', cart.length, 'cart items');
  
  let total = 0;
  cart.forEach((item, index) => {
    console.log(`Rendering cart item ${index + 1}:`, item);
    total += Number(item.price || 0);
    
    if(cartList) {
      const card = createCollectionCard(item, removeFromCart);
      cartList.appendChild(card);
      console.log(`Added cart item ${index + 1} to display`);
    }
  });

  if(cartTotal) cartTotal.textContent = formatRupees(total);
  if(payAmountBtn) payAmountBtn.textContent = formatRupees(total);
  
  console.log('Cart rendering complete. Total:', total);
}

function generateOrderId() {
  userData.orderCounter = (userData.orderCounter || 0) + 1;
  return `ORD${String(userData.orderCounter).padStart(6, '0')}`;
}

function createOrder(orderData) {
  const orderId = generateOrderId();
  const order = {
    orderId,
    ...orderData,
    orderDate: new Date().toISOString(),
    status: 'active'
  };
  
  console.log('Creating order with ID:', orderId, 'Data:', order); // Debug log
  
  // Add to user's orders
  userData.orders[orderData.userEmail].push(order);
  
  // Add to global orders for counting
  userData.globalOrders.push({
    orderId,
    userEmail: orderData.userEmail,
    orderDate: order.orderDate,
    status: order.status
  });
  
  return order;
}

function getTotalOrdersCount() {
  return userData.globalOrders ? userData.globalOrders.filter(order => order.status === 'active').length : 0;
}

function cancelOrder(orderId) {
  // Find and update in user's orders
  const userOrders = userData.orders[currentUser];
  const orderIndex = userOrders.findIndex(order => order.orderId === orderId);
  
  if (orderIndex !== -1) {
    userOrders[orderIndex].status = 'cancelled';
    userOrders[orderIndex].cancelledDate = new Date().toISOString();
    console.log('Order marked as cancelled:', userOrders[orderIndex]);
  }
  
  // Update in global orders
  const globalOrderIndex = userData.globalOrders.findIndex(order => order.orderId === orderId);
  if (globalOrderIndex !== -1) {
    userData.globalOrders[globalOrderIndex].status = 'cancelled';
  }
  
  saveUserData();
  console.log('Order cancelled successfully');
  
  // Re-render orders to update the display
  renderOrders();
  updateOrdersBadge();
}

function removeCompletelyOrder(orderId) {
  // Remove from user's orders
  const userOrders = userData.orders[currentUser];
  const orderIndex = userOrders.findIndex(order => order.orderId === orderId);
  
  if (orderIndex !== -1) {
    const removedOrder = userOrders[orderIndex];
    userOrders.splice(orderIndex, 1); // Completely remove order
    console.log('Order completely removed:', removedOrder);
  }
  
  // Remove from global orders
  const globalOrderIndex = userData.globalOrders.findIndex(order => order.orderId === orderId);
  if (globalOrderIndex !== -1) {
    userData.globalOrders.splice(globalOrderIndex, 1); // Completely remove from global orders
  }
  
  saveUserData();
  console.log('Order completely removed from system');
  
  // Re-render orders to update the display
  renderOrders();
  updateOrdersBadge();
}

function debugOrders() {
  console.log('=== DEBUG ORDERS ===');
  console.log('Current User:', currentUser);
  console.log('User Data:', userData);
  console.log('User Orders:', userData.orders ? userData.orders[currentUser] : 'No orders array');
  console.log('Global Orders:', userData.globalOrders);
  console.log('Total Orders Count:', getTotalOrdersCount());
  return userData.orders && userData.orders[currentUser] ? userData.orders[currentUser] : [];
}

function executeSQLQuery() {
  console.log('=== SQL QUERY SIMULATION ===');
  console.log('SELECT * FROM orders;'); // Show all orders since cancelled ones are removed
  
  if (userData.globalOrders) {
    const allOrders = userData.globalOrders; // All orders are active since cancelled ones are removed
    console.log('All Orders:', allOrders);
    console.log(`Total Orders: ${allOrders.length}`);
    
    allOrders.forEach(order => {
      console.log(`Order ID: ${order.orderId}, User: ${order.userEmail}, Date: ${new Date(order.orderDate).toLocaleDateString()}`);
    });
  }
  
  if (userData.orders && userData.orders[currentUser]) {
    console.log('\n=== CURRENT USER ORDERS ===');
    userData.orders[currentUser].forEach(order => {
      console.log(`Order ID: ${order.orderId}`);
      console.log(`Customer: ${order.customerName}`);
      console.log(`Phone: ${order.phone}`);
      console.log(`Address: ${order.address}`);
      console.log(`Items: ${order.items ? order.items.length : 0}`);
      console.log('---');
    });
  }
}

function renderOrders() {
  if (!currentUser || !ordersList) {
    console.log('Cannot render orders - missing user or ordersList element');
    return;
  }
  
  const orders = userData.orders[currentUser] || [];
  console.log('Rendering orders for user:', currentUser, 'Orders count:', orders.length);
  ordersList.innerHTML = "";

  if (!orders.length) {
    ordersList.innerHTML = '<div class="collection-empty">You have no past orders.</div>';
    return;
  }

  orders.forEach((order, index) => {
    console.log(`Rendering order ${index}:`, order);
    try {
      const orderCard = createOrderCard(order);
      ordersList.appendChild(orderCard);
    } catch (error) {
      console.error('Error creating order card:', error, 'Order data:', order);
    }
  });
}

// Checkout Flow Functions
function initiateCheckout() {
  if (!currentUser) return;
  const cart = userData.carts[currentUser] || [];
  if (!cart.length) {
    alert("Add recipes to the cart before checking out.");
    return;
  }
  switchView('checkout');
}

function showAddressStep() {
  hideElement(paymentFormContainer);
  showElement(addressFormContainer);
  if(stepAddress) stepAddress.classList.add("active");
  if(stepPayment) stepPayment.classList.remove("active");
}

function showPaymentStep() {
  hideElement(addressFormContainer);
  showElement(paymentFormContainer);
  if(stepAddress) stepAddress.classList.remove("active");
  if(stepPayment) stepPayment.classList.add("active");
}

function sendOrderConfirmationSMS(phoneNumber, customerName, orderId, orderItems) {
  // Simulate SMS sending with recipe images (in real implementation, this would use an SMS API)
  console.log('=== SENDING SMS CONFIRMATION ===');
  console.log(`To: ${phoneNumber}`);
  
  // Create detailed message with recipe information
  let message = `Dear ${customerName}, your order #${orderId} has been successfully confirmed!\n\n`;
  message += 'Order Details:\n';
  
  orderItems.forEach((item, index) => {
    message += `${index + 1}. ${item.strMeal} - ${formatRupees(Number(item.price || 0))}\n`;
    message += `   Recipe Image: ${item.strMealThumb || 'No image'}\n`;
  });
  
  message += `\nThank you for ordering from SmartRecipe Hub!`;
  
  console.log('Message:', message);
  console.log('SMS sent successfully!');
  
  // Show success message to user
  alert(`Order confirmation SMS with recipe details sent to ${phoneNumber}`);
  
  // In a real implementation, you would use an SMS API like:
  // fetch('/api/send-sms', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ to: phoneNumber, message: message })
  // });
}

function handleAddressSubmit(e) {
  e.preventDefault();

  if (!currentUser) return;

  const customerName = document.getElementById("checkout-name").value;
  const phone = document.getElementById("checkout-phone").value;
  const address = document.getElementById("checkout-address").value;

  // Validate form fields
  if (!customerName || !phone || !address) {
    alert('Please fill in all required fields.');
    return;
  }

  const cart = userData.carts[currentUser] || [];

  if (!userData.orders[currentUser]) {
    userData.orders[currentUser] = [];
  }

  // Create order with new structure
  const orderData = {
    userEmail: currentUser,
    customerName,
    phone,
    address,
    items: [...cart] // Create a copy of cart items
  };

  const order = createOrder(orderData);

  console.log('Order created successfully:', order);

  // Send SMS confirmation with order items
  sendOrderConfirmationSMS(phone, customerName, order.orderId, order.items);

  // Show success page with order details
  showOrderSuccessPage(order, cart);
}

function showOrderSuccessPage(order, cartItems) {
  // Display order items in success page
  if (successOrderList) {
    successOrderList.innerHTML = "";

    cartItems.forEach(item => {
      const orderItemCard = document.createElement('div');
      orderItemCard.className = 'collection-card';
      orderItemCard.style.cssText = "display: grid; grid-template-columns: 120px 1fr auto; padding: 16px; background: white; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 12px; gap: 16px;";
      orderItemCard.innerHTML = `
        <img src="${item.strMealThumb || ''}" alt="${item.strMeal || 'Recipe'}" class="collection-image" style="width: 120px; height: 100px; object-fit: cover; border-radius: 12px;" />
        <div class="collection-info" style="display: flex; flex-direction: column; justify-content: center;">
          <h4 style="margin: 0 0 4px; font-size: 1.1rem; color: #1f2937; font-weight: 600;">${item.strMeal || 'Unknown Recipe'}</h4>
          <p style="margin: 0 0 12px; color: #64748b; font-size: 0.9rem;">${item.strCategory || "Recipe"}</p>
          <div class="collection-meta" style="display: flex; gap: 12px; align-items: center;">
            <span class="price-tag">${formatRupees(Number(item.price || 0))}</span>
            <span class="rating-tag rating-tag-high">&#9733; ${Number(item.rating || 4.0).toFixed(1)}</span>
          </div>
        </div>
      `;
      successOrderList.appendChild(orderItemCard);
    });
  }

  // Don't clear cart - keep items for future orders
  saveUserData();
  updateOrdersBadge();
  updateCartBadge(); // Update but don't clear
  renderCart();

  console.log('Order confirmation - Cart maintained, badges updated');
  switchView('success');
}
function simulatePayment() {
  if (!currentUser) return;
  const cart = userData.carts[currentUser] || [];
  
  // Get customer details from form
  const customerName = document.getElementById("checkout-name").value;
  const phone = document.getElementById("checkout-phone").value;
  const address = document.getElementById("checkout-address").value;
  
  // Validate form fields
  if (!customerName || !phone || !address) {
    alert('Please fill in all required fields.');
    return;
  }
  
  // Create order with new structure
  const orderData = {
    userEmail: currentUser,
    customerName,
    phone,
    address,
    items: [...cart]
  };
  
  const order = createOrder(orderData);
  
  console.log('Order created successfully via payment:', order);
  
  // Send SMS confirmation with order items
  sendOrderConfirmationSMS(phone, customerName, order.orderId, order.items);
  
  // Show success page with order details
  showOrderSuccessPage(order, cart);
}

// Event Listeners
if(signupText) signupText.addEventListener("click", showSignUp);
if(showSigninBtn) showSigninBtn.addEventListener("click", showSignIn);
if(forgotPasswordBtn) forgotPasswordBtn.addEventListener("click", handleForgotPassword);
if(resetPasswordBtn) resetPasswordBtn.addEventListener("click", handleResetPassword);
if(closePasswordModalBtn) closePasswordModalBtn.addEventListener("click", handleCancelReset);
if(cancelPasswordResetBtn) cancelPasswordResetBtn.addEventListener("click", handleCancelReset);
if(signUpForm) signUpForm.addEventListener("submit", handleSignUp);
if(signInForm) signInForm.addEventListener("submit", handleSignIn);
if(signOutBtn) signOutBtn.addEventListener("click", handleSignOut);
if(searchButton) searchButton.addEventListener("click", () => {
  const term = searchInput.value.trim() || defaultQuery;
  loadSearchResults(term);
});
if(randomButton) randomButton.addEventListener("click", async () => {
  const randomTerms = ["Soup", "Cake", "Chicken", "Pasta", "Beef", "Vegetarian", "Dessert"];
  const randomTerm = randomTerms[Math.floor(Math.random() * randomTerms.length)];
  searchInput.value = randomTerm;
  await loadSearchResults(randomTerm);
});
// Complete Button Event Listener Setup
console.log('Setting up button event listeners...');

// Check if DOM elements exist
console.log('DOM Elements Check:');
console.log('closeModal:', closeModal);
console.log('saveButton:', saveButton);
console.log('addCartButton:', addCartButton);
console.log('recipeModal:', recipeModal);

// X Mark/Close Button
if (closeModal) {
  closeModal.addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    console.log('X mark clicked!');
    
    if (recipeModal) {
      recipeModal.classList.add('hidden');
      currentMeal = null;
      console.log('Modal closed successfully!');
    } else {
      console.error('Recipe modal not found!');
    }
  });
  console.log('X mark event listener added');
} else {
  console.error('Close button not found!');
}

// Save Button
if (saveButton) {
  saveButton.addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    console.log('Save button clicked!');
    console.log('Current user:', currentUser);
    console.log('Current meal:', currentMeal);
    
    if (!currentUser) {
      alert('Please sign in to save recipes.');
      return;
    }
    
    if (!currentMeal) {
      alert('No recipe selected to save.');
      return;
    }
    
    // Initialize saved list
    if (!userData.saved[currentUser]) {
      userData.saved[currentUser] = [];
    }
    
    const savedList = userData.saved[currentUser];
    
    // Check if already saved
    const exists = savedList.some(item => item.idMeal === currentMeal.idMeal);
    if (exists) {
      alert(`"${currentMeal.strMeal}" is already saved.`);
      return;
    }
    
    // Save the recipe
    const compactMeal = {
      idMeal: currentMeal.idMeal,
      strMeal: currentMeal.strMeal,
      strMealThumb: currentMeal.strMealThumb,
      strCategory: currentMeal.strCategory || "Recipe",
      price: parseFloat(currentMeal.price || 0),
      rating: parseFloat(currentMeal.rating || 4.0)
    };
    
    savedList.push(compactMeal);
    userData.saved[currentUser] = savedList;
    saveUserData();
    
    // Update UI
    updateSaveButton();
    renderWishlist();
    renderSaved();
    
    // Success message
    alert(`"${currentMeal.strMeal}" saved successfully!`);
    
    // Close modal and navigate
    if (recipeModal) recipeModal.classList.add('hidden');
    currentMeal = null;
    switchView('saved');
    
    console.log('Recipe saved successfully!');
  });
  console.log('Save button event listener added');
} else {
  console.error('Save button not found!');
}

// Add to Cart Button
if (addCartButton) {
  addCartButton.addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    console.log('Add to cart button clicked!');
    
    // Use the dedicated function to add to main cart
    addToMainCart(currentMeal);
  });
  console.log('Add to cart button event listener added');
} else {
  console.error('Add to cart button not found!');
}

// Dedicated function to add items to main cart
function addToMainCart(meal) {
  console.log('Adding to main cart:', meal);
  console.log('Meal image URL:', meal.strMealThumb);
  
  if (!currentUser) {
    alert('Please sign in to add items to cart.');
    return;
  }
  
  if (!meal) {
    alert('No recipe selected to add to cart.');
    return;
  }
  
  // Initialize cart if not exists
  if (!userData.carts[currentUser]) {
    userData.carts[currentUser] = [];
  }
  
  const cart = userData.carts[currentUser];
  
  // Check if already in cart
  const exists = cart.some(item => item.idMeal === meal.idMeal);
  if (exists) {
    alert(`"${meal.strMeal}" is already in your cart.`);
    return;
  }
  
  // Create compact meal object for cart with enhanced image handling
  const compactMeal = {
    idMeal: meal.idMeal,
    strMeal: meal.strMeal,
    strMealThumb: meal.strMealThumb || 'https://via.placeholder.com/300x200/cccccc/666666?text=No+Image',
    strCategory: meal.strCategory || "Recipe",
    price: parseFloat(buildPrice(meal)),
    rating: parseFloat(buildRating(meal))
  };
  
  console.log('Compact meal object created:', compactMeal);
  
  // Add to cart
  cart.push(compactMeal);
  userData.carts[currentUser] = cart;
  saveUserData();
  
  // Update UI immediately
  updateCartBadge();
  renderCart();
  
  // Show success message
  alert(`"${meal.strMeal}" added to cart!`);
  
  console.log('Cart after adding item:', userData.carts[currentUser]);
  console.log('Item added to main cart successfully!');
  
  // Close modal and navigate to cart view
  if (recipeModal) recipeModal.classList.add('hidden');
  currentMeal = null;
  switchView('cart');
}

// Modal backdrop click to close
if (recipeModal) {
  recipeModal.addEventListener('click', function(e) {
    if (e.target === recipeModal) {
      console.log('Modal backdrop clicked - closing modal');
      recipeModal.classList.add('hidden');
      currentMeal = null;
    }
  });
  console.log('Modal backdrop click listener added');
} else {
  console.error('Recipe modal not found!');
}

// Navigation Event Listeners
if(navHome) navHome.addEventListener("click", () => switchView('home'));
if(navWishlist) navWishlist.addEventListener("click", () => switchView('wishlist'));
if(navSaved) navSaved.addEventListener("click", () => switchView('saved'));
if(navCart) navCart.addEventListener("click", () => switchView('cart'));
if(navOrders) navOrders.addEventListener("click", () => {
  switchView('orders');
  // Debug orders when clicking orders button
  debugOrders();
  executeSQLQuery();
});

// Save All Saved Images Event Listener
if(saveAllSavedImagesButton) saveAllSavedImagesButton.addEventListener("click", saveAllSavedImages);

// Checkout Event Listeners
if(checkoutButton) checkoutButton.addEventListener("click", initiateCheckout);
if(backToCartBtn) backToCartBtn.addEventListener("click", () => switchView('cart'));
if(addressForm) addressForm.addEventListener("submit", handleAddressSubmit);
if(backToAddressBtn) backToAddressBtn.addEventListener("click", showAddressStep);
if(completePaymentBtn) completePaymentBtn.addEventListener("click", simulatePayment);
if(successHomeBtn) successHomeBtn.addEventListener("click", () => switchView('home'));
if(successOrdersBtn) successOrdersBtn.addEventListener("click", () => switchView('orders'));


window.addEventListener("DOMContentLoaded", () => {
  const savedUser = localStorage.getItem("smartRecipeCurrentUser");
  if (savedUser && userData.users[savedUser]) {
    currentUser = savedUser;
    ensureUserCollections(currentUser);
    showApp();
  } else {
    showAuth();
  }
});

window.addEventListener("beforeunload", () => {
  if (currentUser) {
    localStorage.setItem("smartRecipeCurrentUser", currentUser);
  }
});
