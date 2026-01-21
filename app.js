// Sample Books Data
const booksData = [
  {
    id: 1,
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    category: "Fiction",
    price: 12.99,
    image: "📖",
    rating: 4.5,
    pages: 180,
    isbn: "978-0-7432-7356-5",
    description: "A classic of American literature.",
    stock: 50,
  },
  {
    id: 2,
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    category: "Fiction",
    price: 14.99,
    image: "📚",
    rating: 4.8,
    pages: 281,
    isbn: "978-0-06-112008-4",
    description: "A Pulitzer Prize-winning novel about racial injustice.",
    stock: 45,
  },
  {
    id: 3,
    title: "1984",
    author: "George Orwell",
    category: "Science Fiction",
    price: 13.99,
    image: "📕",
    rating: 4.6,
    pages: 328,
    isbn: "978-0-451-52494-2",
    description: "A dystopian novel about totalitarianism.",
    stock: 38,
  },
  {
    id: 4,
    title: "Sapiens",
    author: "Yuval Noah Harari",
    category: "Non-Fiction",
    price: 18.99,
    image: "🧠",
    rating: 4.7,
    pages: 443,
    isbn: "978-0-06-231609-7",
    description: "A brief history of humankind.",
    stock: 55,
  },
  {
    id: 5,
    title: "Dune",
    author: "Frank Herbert",
    category: "Science Fiction",
    price: 16.99,
    image: "🌍",
    rating: 4.4,
    pages: 688,
    isbn: "978-0-441-17271-9",
    description: "Epic science fiction novel set on a desert planet.",
    stock: 32,
  },
  {
    id: 6,
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    category: "Fantasy",
    price: 15.99,
    image: "⚔️",
    rating: 4.7,
    pages: 310,
    isbn: "978-0-547-92517-4",
    description: "A fantasy adventure in Middle-earth.",
    stock: 60,
  },
]

const categoriesData = [
  { id: 1, name: "Fiction", icon: "📖", description: "Novels and fictional stories" },
  { id: 2, name: "Science Fiction", icon: "🚀", description: "Future and space-based stories" },
  { id: 3, name: "Fantasy", icon: "⚔️", description: "Magic and adventure tales" },
  { id: 4, name: "Non-Fiction", icon: "📚", description: "Educational and informative books" },
]

let cart = JSON.parse(localStorage.getItem("cart")) || []
let favorites = JSON.parse(localStorage.getItem("favorites")) || []
const books = JSON.parse(localStorage.getItem("books")) || booksData
const categories = JSON.parse(localStorage.getItem("categories")) || categoriesData
const orders = JSON.parse(localStorage.getItem("orders")) || []

// Shuffle array helper function
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Fetch books from Open Library API (FREE - No API key required!)
async function fetchBooks(query) {
  try {
    const response = await fetch(`https://openlibrary.org/search.json?title=${encodeURIComponent(query)}&limit=20`);
    if (!response.ok) {
      throw new Error('Failed to fetch books');
    }
    const data = await response.json();
    if (data.docs && data.docs.length > 0) {
      // Transform API data to match our book structure
      books.length = 0; // Clear existing books
      data.docs.forEach((doc, index) => {
        // Get cover image URL
        let imageUrl = '📖';
        if (doc.cover_i) {
          imageUrl = `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`;
        }
        
        const book = {
          id: doc.key || `book_${index}`,
          title: doc.title || 'Unknown Title',
          author: doc.author_name ? doc.author_name[0] : 'Unknown Author',
          category: doc.subject ? doc.subject[0] : 'General',
          price: Math.floor(Math.random() * 20) + 10, // Random price between $10-30
          image: imageUrl,
          rating: doc.ratings_average ? parseFloat(doc.ratings_average.toFixed(1)) : 0,
          pages: doc.number_of_pages_median || 0,
          isbn: doc.isbn ? doc.isbn[0] : 'N/A',
          description: doc.first_sentence ? doc.first_sentence[0] : 'No description available.',
          stock: Math.floor(Math.random() * 50) + 10, // Random stock
        };
        books.push(book);
      });
      saveToStorage();
    } else {
      showToast('No books found for this search.');
      books.length = 0;
      books.push(...booksData);
    }
  } catch (error) {
    console.error('Error fetching books:', error);
    showToast('Error loading books. Using default data.');
    books.length = 0;
    books.push(...booksData);
  }
}

// Initialize
document.addEventListener("DOMContentLoaded", async () => {
  await fetchBooks('bestsellers'); // Fetch default books on load
  displayBooks()
  displayCategories()
  displayFeaturedBooks()
  updateCartCount()
  setupEventListeners()
  saveToStorage()
})

function setupEventListeners() {
  const searchInput = document.getElementById("searchInput")
  const categoryFilter = document.getElementById("categoryFilter")
  const priceFilter = document.getElementById("priceFilter")
  const cartBtn = document.getElementById("cartBtn")
  const contactForm = document.getElementById("contactForm")

  // Search functionality
  if (searchInput) {
    searchInput.addEventListener("input", async (e) => {
      const query = e.target.value.trim();
      if (query.length > 2) { // Only search if query is longer than 2 characters
        await fetchBooks(query);
        books = shuffleArray(books); // Shuffle results
      } else if (query.length === 0) {
        await fetchBooks('bestsellers'); // Reset to default if search is cleared
        books = shuffleArray(books); // Shuffle books
      }
      displayBooks();
    })
  }

  // Category filter
  if (categoryFilter) {
    categoryFilter.addEventListener("change", () => {
      displayBooks()
    })
  }

  // Price filter
  if (priceFilter) {
    priceFilter.addEventListener("input", (e) => {
      document.getElementById("priceValue").textContent = `Max: $${e.target.value}`
      displayBooks()
    })
  }

  // Cart button
  if (cartBtn) {
    cartBtn.addEventListener("click", openCart)
  }

  // Contact form
  if (contactForm) {
    contactForm.addEventListener("submit", handleContactSubmit)
  }
}

function displayBooks() {
  const searchValue = document.getElementById("searchInput")?.value.toLowerCase() || ""
  const categoryValue = document.getElementById("categoryFilter")?.value || ""
  const priceValue = Number.parseFloat(document.getElementById("priceFilter")?.value || 100)

  const filtered = books.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchValue) || book.author.toLowerCase().includes(searchValue)
    const matchesCategory = !categoryValue || book.category === categoryValue
    const matchesPrice = book.price <= priceValue
    return matchesSearch && matchesCategory && matchesPrice
  })

  const booksList = document.getElementById("booksList")
  if (!booksList) return

  booksList.innerHTML = filtered
    .map((book) => {
      const isEmoji = book.image && !book.image.startsWith('http');
      const bgStyle = !isEmoji && book.image && book.image.startsWith('http') ? `background-image: url('${book.image}');` : '';
      return `<div class="book-card">
            <div class="book-image" style="${bgStyle}">
              ${isEmoji ? book.image : ''}
            </div>
            <div class="book-info">
                <div class="book-title">${book.title}</div>
                <div class="book-author">by ${book.author}</div>
                <div class="book-rating">⭐ ${book.rating || 'N/A'} (${book.stock} in stock)</div>
                <div class="book-price">$${book.price.toFixed(2)}</div>
                <div class="book-actions">
                    <button class="add-to-cart-btn" data-book-id="${book.id}">Add to Cart</button>
                    <button class="favorite-btn ${isFavorited(book.id) ? 'favorited' : ''}" data-book-id="${book.id}" title="Add to favorites">❤️</button>
                    <button class="view-btn" data-book-id="${book.id}">View</button>
                </div>
            </div>
        </div>`;
    })
    .join("")
  
  // Attach event listeners using event delegation
  document.getElementById("booksList").addEventListener('click', function(e) {
    if (e.target.classList.contains('add-to-cart-btn')) {
      addToCart(e.target.dataset.bookId);
    } else if (e.target.classList.contains('favorite-btn')) {
      toggleFavorite(e.target.dataset.bookId);
    } else if (e.target.classList.contains('view-btn')) {
      viewBookDetails(e.target.dataset.bookId);
    }
  })
}

function displayCategories() {
  const categoryFilter = document.getElementById("categoryFilter")
  if (!categoryFilter) return

  // Get unique categories from current books
  const uniqueCategories = [...new Set(books.map(book => book.category).filter(cat => cat))];

  const options = uniqueCategories.map((cat) => `<option value="${cat}">${cat}</option>`).join("")

  categoryFilter.innerHTML = '<option value="">All Categories</option>' + options
}

function displayFeaturedBooks() {
  const shuffledBooks = shuffleArray(books);
  const featured = shuffledBooks.slice(0, 3)
  const featuredBooks = document.getElementById("featuredBooks")
  if (!featuredBooks) return

  featuredBooks.innerHTML = featured
    .map((book) => {
      const isEmoji = book.image && !book.image.startsWith('http');
      const bgStyle = !isEmoji && book.image && book.image.startsWith('http') ? `background-image: url('${book.image}');` : '';
      return `<div class="book-card">
            <div class="book-image" style="${bgStyle}">
              ${isEmoji ? book.image : ''}
            </div>
            <div class="book-info">
                <div class="book-title">${book.title}</div>
                <div class="book-author">by ${book.author}</div>
                <div class="book-rating">⭐ ${book.rating || 'N/A'}</div>
                <div class="book-price">$${book.price.toFixed(2)}</div>
                <div class="book-actions">
                    <button class="add-to-cart-btn" data-book-id="${book.id}">Add to Cart</button>
                    <button class="favorite-btn ${isFavorited(book.id) ? 'favorited' : ''}" data-book-id="${book.id}" title="Add to favorites">❤️</button>
                    <button class="view-btn" data-book-id="${book.id}">View</button>
                </div>
            </div>
        </div>`;
    })
    .join("")
  
  // Attach event listeners using event delegation
  document.getElementById("featuredBooks").addEventListener('click', function(e) {
    if (e.target.classList.contains('add-to-cart-btn')) {
      addToCart(e.target.dataset.bookId);
    } else if (e.target.classList.contains('favorite-btn')) {
      toggleFavorite(e.target.dataset.bookId);
    } else if (e.target.classList.contains('view-btn')) {
      viewBookDetails(e.target.dataset.bookId);
    }
  })
}

function addToCart(bookId) {
  const book = books.find((b) => b.id === bookId)
  if (!book) return

  const cartItem = cart.find((item) => item.id === bookId)

  if (cartItem) {
    cartItem.quantity += 1
  } else {
    cart.push({ ...book, quantity: 1 })
  }

  updateCartCount()
  saveToStorage()
  showToast(`${book.title} added to cart!`)
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartCount = document.getElementById("cartCount")
  if (cartCount) {
    cartCount.textContent = count
  }
}

function openCart() {
  const cartModal = document.getElementById("cartModal")
  if (!cartModal) return

  displayCartItems()
  cartModal.classList.add("show")
}

function closeCart() {
  const cartModal = document.getElementById("cartModal")
  if (cartModal) {
    cartModal.classList.remove("show")
  }
}

function displayCartItems() {
  const cartItems = document.getElementById("cartItems")
  if (!cartItems) return

  if (cart.length === 0) {
    cartItems.innerHTML = '<p style="text-align: center; color: var(--text-light);">Your cart is empty</p>'
    return
  }

  cartItems.innerHTML = cart
    .map(
      (item) => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-title">${item.title}</div>
                <div class="cart-item-price">$${item.price.toFixed(2)}</div>
            </div>
            <div class="quantity-control">
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
        </div>
    `,
    )
    .join("")

  updateCartSummary()
}

function updateQuantity(bookId, change) {
  const item = cart.find((i) => i.id === bookId)
  if (item) {
    item.quantity += change
    if (item.quantity <= 0) {
      removeFromCart(bookId)
    } else {
      saveToStorage()
      displayCartItems()
    }
  }
}

function removeFromCart(bookId) {
  cart = cart.filter((item) => item.id !== bookId)
  updateCartCount()
  saveToStorage()
  displayCartItems()
  showToast("Item removed from cart")
}

function updateCartSummary() {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal >= 50 ? 0 : 5.99
  const total = subtotal + shipping

  document.getElementById("subtotal").textContent = `$${subtotal.toFixed(2)}`
  document.getElementById("shipping").textContent = shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`
  document.getElementById("total").textContent = `$${total.toFixed(2)}`
}

function viewBookDetails(bookId) {
  const book = books.find((b) => b.id === bookId)
  if (!book) return

  const bookDetails = document.getElementById("bookDetails")
  if (!bookDetails) return

  const isEmoji = book.image && !book.image.startsWith('http');
  const bgStyle = !isEmoji && book.image && book.image.startsWith('http') ? `background-image: url('${book.image}'); background-size: cover; background-position: center;` : '';

  bookDetails.innerHTML = `
    <div class="book-details-container">
      <button class="close-detail-btn" onclick="closeBookModal()">×</button>
      <div class="book-details-grid">
        <div class="book-details-image-section">
          <div class="book-details-image" style="${bgStyle}">
            ${isEmoji ? book.image : ''}
          </div>
        </div>
        <div class="book-details-info-section">
          <h2 class="book-detail-title">${book.title}</h2>
          <p class="book-detail-author">by <strong>${book.author}</strong></p>
          
          <div class="book-detail-rating">
            <span class="stars">⭐ ${book.rating || 'N/A'}</span>
            <span class="category-badge">${book.category}</span>
          </div>
          
          <div class="book-detail-price-section">
            <span class="price-label">Price:</span>
            <span class="price-value">$${book.price.toFixed(2)}</span>
          </div>
          
          <div class="book-detail-meta">
            <div class="meta-item">
              <strong>Pages:</strong> ${book.pages || 'N/A'}
            </div>
            <div class="meta-item">
              <strong>ISBN:</strong> ${book.isbn || 'N/A'}
            </div>
            <div class="meta-item">
              <strong>Stock:</strong> <span class="stock-badge">${book.stock} available</span>
            </div>
          </div>
          
          <div class="book-detail-description">
            <h4>Description</h4>
            <p>${book.description || 'No description available.'}</p>
          </div>
          
          <div class="book-details-buttons">
            <button class="add-to-cart-btn" data-book-id="${book.id}" onclick="closeBookModal()">Add to Cart</button>
            <button class="favorite-detail-btn ${isFavorited(book.id) ? 'favorited' : ''}" data-book-id="${book.id}" title="Add to favorites">❤️ ${isFavorited(book.id) ? 'Favorited' : 'Add to Favorites'}</button>
            <button class="close-btn" onclick="closeBookModal()">Close</button>
          </div>
        </div>
      </div>
    </div>
  `

  const bookModal = document.getElementById("bookModal")
  if (bookModal) {
    bookModal.classList.add("show")
    // Attach event listeners for modal buttons
    const modalAddToCartBtn = bookModal.querySelector('.add-to-cart-btn')
    const modalFavoriteBtn = bookModal.querySelector('.favorite-detail-btn')
    
    if (modalAddToCartBtn) {
      modalAddToCartBtn.onclick = () => {
        addToCart(book.id)
        closeBookModal()
      }
    }
    
    if (modalFavoriteBtn) {
      modalFavoriteBtn.onclick = () => {
        toggleFavorite(book.id)
      }
    }
  }
}

function closeBookModal() {
  const bookModal = document.getElementById("bookModal")
  if (bookModal) {
    bookModal.classList.remove("show")
  }
}

// Close modal when clicking outside of it
window.addEventListener("click", (event) => {
  const bookModal = document.getElementById("bookModal")
  if (event.target === bookModal) {
    closeBookModal()
  }
  const cartModal = document.getElementById("cartModal")
  if (event.target === cartModal) {
    closeCart()
  }
})

function checkout() {
  if (cart.length === 0) {
    showToast("Your cart is empty")
    return
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal >= 50 ? 0 : 5.99
  const total = subtotal + shipping

  const order = {
    id: Date.now(),
    items: cart.map((item) => ({ title: item.title, quantity: item.quantity, price: item.price })),
    total: total,
    date: new Date().toLocaleDateString(),
    status: "Pending",
  }

  orders.push(order)
  cart = []
  updateCartCount()
  saveToStorage()
  closeCart()
  showToast("Order placed successfully! Thank you for your purchase.")
}

function handleContactSubmit(e) {
  e.preventDefault()
  showToast("Thank you for contacting us! We will get back to you soon.")
  e.target.reset()
}

function showToast(message) {
  const toast = document.getElementById("toast")
  if (!toast) return

  toast.textContent = message
  toast.classList.add("show")
  setTimeout(() => {
    toast.classList.remove("show")
  }, 3000)
}

function saveToStorage() {
  localStorage.setItem("books", JSON.stringify(books))
  localStorage.setItem("categories", JSON.stringify(categories))
  localStorage.setItem("cart", JSON.stringify(cart))
  localStorage.setItem("favorites", JSON.stringify(favorites))
  localStorage.setItem("orders", JSON.stringify(orders))
}

// Favorite Functions
function isFavorited(bookId) {
  return favorites.some((fav) => fav.id === bookId)
}

function toggleFavorite(bookId) {
  const book = books.find((b) => b.id === bookId)
  if (!book) return

  const existingIndex = favorites.findIndex((fav) => fav.id === bookId)
  
  if (existingIndex > -1) {
    // Remove from favorites
    favorites.splice(existingIndex, 1)
    showToast(`${book.title} removed from favorites`)
  } else {
    // Add to favorites
    favorites.push({ ...book })
    showToast(`${book.title} added to favorites!`)
  }
  
  saveToStorage()
  
  // Update UI
  displayBooks()
  displayFeaturedBooks()
  
  // Update modal if open
  const bookModal = document.getElementById("bookModal")
  if (bookModal && bookModal.classList.contains("show")) {
    const buttons = bookModal.querySelectorAll(".favorite-detail-btn, .favorite-btn")
    buttons.forEach(btn => {
      if (isFavorited(bookId)) {
        btn.classList.add("favorited")
        const detailBtn = bookModal.querySelector(".favorite-detail-btn")
        if (detailBtn) {
          detailBtn.textContent = "❤️ Favorited"
        }
      } else {
        btn.classList.remove("favorited")
        const detailBtn = bookModal.querySelector(".favorite-detail-btn")
        if (detailBtn) {
          detailBtn.textContent = "❤️ Add to Favorites"
        }
      }
    })
  }
}

// Modal close on outside click
window.addEventListener("click", (e) => {
  const cartModal = document.getElementById("cartModal")
  const bookModal = document.getElementById("bookModal")

  if (e.target === cartModal) cartModal.classList.remove("show")
  if (e.target === bookModal) bookModal.classList.remove("show")
})
