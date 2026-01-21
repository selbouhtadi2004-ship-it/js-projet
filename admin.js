// Admin Authentication
const ADMIN_PASSWORD = "admin123"

let books = JSON.parse(localStorage.getItem("books")) || []
let categories = JSON.parse(localStorage.getItem("categories")) || []
const orders = JSON.parse(localStorage.getItem("orders")) || []

// Check admin login
window.addEventListener("DOMContentLoaded", () => {
  const isLoggedIn = sessionStorage.getItem("adminLoggedIn")
  if (!isLoggedIn) {
    showAdminLogin()
  } else {
    initializeAdmin()
  }
})

function showAdminLogin() {
  const password = prompt("Enter admin password:")
  if (password === ADMIN_PASSWORD) {
    sessionStorage.setItem("adminLoggedIn", "true")
    location.reload()
  } else if (password !== null) {
    alert("Incorrect password")
    window.location.href = "index.html"
  } else {
    window.location.href = "index.html"
  }
}

function initializeAdmin() {
  setupAdminEventListeners()
  showTab("dashboard")
  updateDashboard()
}

function setupAdminEventListeners() {
  const bookForm = document.getElementById("bookFormElement")
  const categoryForm = document.getElementById("categoryFormElement")

  bookForm?.addEventListener("submit", handleBookFormSubmit)
  categoryForm?.addEventListener("submit", handleCategoryFormSubmit)
}

function showTab(tabName) {
  // Hide all tabs
  const tabs = document.querySelectorAll(".admin-tab")
  tabs.forEach((tab) => tab.classList.remove("active"))

  // Hide all menu items active state
  const links = document.querySelectorAll(".menu-link")
  links.forEach((link) => link.classList.remove("active"))

  // Show selected tab
  const selectedTab = document.getElementById(`${tabName}-tab`)
  if (selectedTab) {
    selectedTab.classList.add("active")
  }

  // Mark menu item as active
  event.target.classList.add("active")

  // Load tab content
  if (tabName === "dashboard") {
    updateDashboard()
  } else if (tabName === "books") {
    loadBooks()
  } else if (tabName === "categories") {
    loadCategories()
  } else if (tabName === "orders") {
    loadOrders()
  }
}

function updateDashboard() {
  document.getElementById("totalBooks").textContent = books.length
  document.getElementById("totalCategories").textContent = categories.length
  document.getElementById("totalOrders").textContent = orders.length

  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0)
  document.getElementById("totalRevenue").textContent = `$${totalRevenue.toFixed(2)}`
}

// Books Management
function showBookForm() {
  document.getElementById("bookForm").classList.remove("hidden")
  document.getElementById("bookFormElement").reset()
  document.getElementById("bookId").value = ""

  // Load categories in select
  const categorySelect = document.getElementById("bookCategory")
  categorySelect.innerHTML =
    '<option value="">Select Category</option>' +
    categories.map((cat) => `<option value="${cat.name}">${cat.name}</option>`).join("")
}

function hideBookForm() {
  document.getElementById("bookForm").classList.add("hidden")
}

function loadBooks() {
  const tbody = document.getElementById("booksTableBody")
  if (!tbody) return

  tbody.innerHTML = books
    .map(
      (book) => `
        <tr>
            <td>${book.id}</td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td>$${book.price.toFixed(2)}</td>
            <td>${book.stock}</td>
            <td>
                <div class="action-buttons">
                    <button class="edit-btn" onclick="editBook(${book.id})">Edit</button>
                    <button class="delete-btn" onclick="deleteBook(${book.id})">Delete</button>
                </div>
            </td>
        </tr>
    `,
    )
    .join("")
}

function editBook(id) {
  const book = books.find((b) => b.id === id)
  if (!book) return

  document.getElementById("bookId").value = book.id
  document.getElementById("bookTitle").value = book.title
  document.getElementById("bookAuthor").value = book.author
  document.getElementById("bookCategory").value = book.category
  document.getElementById("bookPrice").value = book.price
  document.getElementById("bookPages").value = book.pages
  document.getElementById("bookIsbn").value = book.isbn
  document.getElementById("bookImage").value = book.image
  document.getElementById("bookDescription").value = book.description
  document.getElementById("bookRating").value = book.rating
  document.getElementById("bookStock").value = book.stock

  document.getElementById("bookForm").classList.remove("hidden")
}

function deleteBook(id) {
  if (confirm("Are you sure you want to delete this book?")) {
    books = books.filter((b) => b.id !== id)
    saveToStorage()
    loadBooks()
    showToast("Book deleted successfully")
  }
}

function handleBookFormSubmit(e) {
  e.preventDefault()

  const id = document.getElementById("bookId").value
  const bookData = {
    id: id ? Number.parseInt(id) : Date.now(),
    title: document.getElementById("bookTitle").value,
    author: document.getElementById("bookAuthor").value,
    category: document.getElementById("bookCategory").value,
    price: Number.parseFloat(document.getElementById("bookPrice").value),
    pages: Number.parseInt(document.getElementById("bookPages").value),
    isbn: document.getElementById("bookIsbn").value,
    image: document.getElementById("bookImage").value || "📖",
    description: document.getElementById("bookDescription").value,
    rating: Number.parseFloat(document.getElementById("bookRating").value),
    stock: Number.parseInt(document.getElementById("bookStock").value),
  }

  if (id) {
    const index = books.findIndex((b) => b.id === Number.parseInt(id))
    books[index] = bookData
    showToast("Book updated successfully")
  } else {
    books.push(bookData)
    showToast("Book added successfully")
  }

  saveToStorage()
  hideBookForm()
  loadBooks()
}

// Categories Management
function showCategoryForm() {
  document.getElementById("categoryForm").classList.remove("hidden")
  document.getElementById("categoryFormElement").reset()
  document.getElementById("categoryId").value = ""
}

function hideCategoryForm() {
  document.getElementById("categoryForm").classList.add("hidden")
}

function loadCategories() {
  const tbody = document.getElementById("categoriesTableBody")
  if (!tbody) return

  tbody.innerHTML = categories
    .map(
      (cat) => `
        <tr>
            <td>${cat.id}</td>
            <td>${cat.name}</td>
            <td>${cat.icon}</td>
            <td>${cat.description}</td>
            <td>
                <div class="action-buttons">
                    <button class="edit-btn" onclick="editCategory(${cat.id})">Edit</button>
                    <button class="delete-btn" onclick="deleteCategory(${cat.id})">Delete</button>
                </div>
            </td>
        </tr>
    `,
    )
    .join("")
}

function editCategory(id) {
  const category = categories.find((c) => c.id === id)
  if (!category) return

  document.getElementById("categoryId").value = category.id
  document.getElementById("categoryName").value = category.name
  document.getElementById("categoryDescription").value = category.description
  document.getElementById("categoryIcon").value = category.icon

  document.getElementById("categoryForm").classList.remove("hidden")
}

function deleteCategory(id) {
  if (confirm("Are you sure you want to delete this category?")) {
    categories = categories.filter((c) => c.id !== id)
    saveToStorage()
    loadCategories()
    showToast("Category deleted successfully")
  }
}

function handleCategoryFormSubmit(e) {
  e.preventDefault()

  const id = document.getElementById("categoryId").value
  const categoryData = {
    id: id ? Number.parseInt(id) : Date.now(),
    name: document.getElementById("categoryName").value,
    description: document.getElementById("categoryDescription").value,
    icon: document.getElementById("categoryIcon").value || "📚",
  }

  if (id) {
    const index = categories.findIndex((c) => c.id === Number.parseInt(id))
    categories[index] = categoryData
    showToast("Category updated successfully")
  } else {
    categories.push(categoryData)
    showToast("Category added successfully")
  }

  saveToStorage()
  hideCategoryForm()
  loadCategories()
}

// Orders Management
function loadOrders() {
  const tbody = document.getElementById("ordersTableBody")
  if (!tbody) return

  tbody.innerHTML = orders
    .map(
      (order) => `
        <tr>
            <td>#${order.id}</td>
            <td>${order.items.map((item) => `${item.title} (x${item.quantity})`).join(", ")}</td>
            <td>$${order.total.toFixed(2)}</td>
            <td>${order.date}</td>
            <td><span style="background: var(--accent-color); color: var(--primary-color); padding: 0.25rem 0.75rem; border-radius: 20px;">${order.status}</span></td>
        </tr>
    `,
    )
    .join("")
}

function logoutAdmin() {
  sessionStorage.removeItem("adminLoggedIn")
  window.location.href = "index.html"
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
  localStorage.setItem("orders", JSON.stringify(orders))
}
