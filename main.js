// main.js
import {
  fetchProducts,
  addProduct,
  deleteProduct,
  updateProduct,
  duplicateProduct,
} from "./products.js";

const renderTable = (filter = "") => {
  const products = JSON.parse(localStorage.getItem("products")) || [];
  const tbody = document.getElementById("productTable");
  tbody.innerHTML = "";

  const filtered = products.filter((p) => {
    if (!filter) return true;
    const s = filter.toString().toLowerCase();
    return (
      (p.title && p.title.toString().toLowerCase().includes(s)) ||
      (p.id && p.id.toString().includes(s)) ||
      (p.price && p.price.toString().includes(s))
    );
  });

  filtered.forEach((p, index) => {
    const tr = document.createElement("tr");
    tr.className = "border-b";
    tr.innerHTML = `
      <td class="py-2 px-4 border">${p.id}</td>
      <td class="py-2 px-4 border flex items-center gap-2">
        ${
          p.image
            ? `<img src="${p.image}" class="w-10 h-10 object-cover rounded"/>`
            : ""
        }
        <span>${p.title}</span>
      </td>
      <td class="py-2 px-4 border">${p.price}</td>
      <td class="py-2 px-4 border space-x-2">
        <button class="bg-green-500 text-white px-2 py-1 rounded update" data-index="${index}">Update</button>
        <button class="bg-red-500 text-white px-2 py-1 rounded delete" data-index="${index}">Delete</button>
        <button class="bg-yellow-500 text-white px-2 py-1 rounded duplicate" data-index="${index}">Duplicate</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Attach actions
  document.querySelectorAll(".delete").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      deleteProduct(e.target.dataset.index);
      renderTable(document.getElementById("search").value);
      showToast("Product deleted");
    });
  });

  document.querySelectorAll(".update").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = e.target.dataset.index;
      const products = JSON.parse(localStorage.getItem("products")) || [];
      const p = products[index];
      const newTitle = prompt("New title:", p.title) || p.title;
      const newPrice = prompt("New price:", p.price) || p.price;
      const newImage =
        prompt("New image URL (optional):", p.image || "") || p.image;
      updateProduct(index, {
        title: newTitle,
        price: parseFloat(newPrice),
        image: newImage,
      });
      renderTable(document.getElementById("search").value);
      showToast("Product updated");
    });
  });

  document.querySelectorAll(".duplicate").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = e.target.dataset.index;
      const products = JSON.parse(localStorage.getItem("products"));
      duplicateProduct(products[index]);
      renderTable(document.getElementById("search").value);
      showToast("Product duplicated");
    });
  });
};

document.addEventListener("DOMContentLoaded", async () => {
  await fetchProducts();
  renderTable();

  // Image preview
  const imageInput = document.getElementById("image");
  const preview = document.getElementById("preview");
  const previewContainer = document.getElementById("previewContainer");
  imageInput.addEventListener("input", () => {
    const url = imageInput.value.trim();
    if (url) {
      preview.src = url;
      preview.classList.remove("hidden");
    } else {
      preview.src = "";
      preview.classList.add("hidden");
    }
  });

  // Search
  const search = document.getElementById("search");
  search.addEventListener("input", (e) => {
    renderTable(e.target.value);
  });

  document.getElementById("addBtn").addEventListener("click", () => {
    const title = document.getElementById("title").value;
    const price = parseFloat(document.getElementById("price").value);
    const image = document.getElementById("image").value.trim();
    if (!title || isNaN(price)) {
      showToast("Enter valid title and price");
      return;
    }

    addProduct({ id: Date.now(), title, price, image });
    renderTable(document.getElementById("search").value);
    showToast("Product added");

    document.getElementById("title").value = "";
    document.getElementById("price").value = "";
    document.getElementById("image").value = "";
    preview.src = "";
    preview.classList.add("hidden");
  });

  // Dark mode toggle
  const darkBtn = document.getElementById('darkToggle');
  const applyDark = (on) => {
    if (on) document.body.classList.add('dark-mode'); else document.body.classList.remove('dark-mode');
    localStorage.setItem('darkMode', on ? '1' : '0');
    darkBtn.textContent = on ? 'Light' : 'Dark';
  };
  const saved = localStorage.getItem('darkMode') === '1';
  applyDark(saved);
  darkBtn.addEventListener('click', () => applyDark(!document.body.classList.contains('dark-mode')));

  // Export / Import
  const exportBtn = document.getElementById('exportBtn');
  const importInput = document.getElementById('importInput');
  exportBtn.addEventListener('click', () => {
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const blob = new Blob([JSON.stringify(products, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported products.json');
  });

  importInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (!Array.isArray(data)) throw new Error('Invalid format');
        localStorage.setItem('products', JSON.stringify(data));
        renderTable(document.getElementById('search').value);
        showToast('Imported products');
      } catch (err) {
        showToast('Invalid JSON file');
      }
    };
    reader.readAsText(file);
    // reset
    e.target.value = '';
  });
});

// Simple toast
function showToast(msg, timeout = 2000) {
  let t = document.getElementById("toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.className =
      "fixed bottom-6 right-6 bg-black/80 text-white px-4 py-2 rounded shadow-lg";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = "1";
  setTimeout(() => {
    t.style.opacity = "0";
  }, timeout);
}
