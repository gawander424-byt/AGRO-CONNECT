// AgroConnect shared script
(function(){
  const API_WEATHER_KEY = 'b1b15e88fa797225412429c1c50c122a1">api.openweathermap.org/data/2.5/forecast?id&appid={API key}'; // <-- Add your OpenWeather API key if available

  // ---------- Utilities ----------
  const el = id => document.getElementById(id);
  const q = sel => document.querySelector(sel);
  const safe = s => String(s||'').trim();

  // ---------- Market Rates (demo data) ----------
  const SAMPLE_RATES = [
    {crop:'Cotton', variety:'MCU-5', price: 6200, change:'+1.2%', location:'Maharashtra'},
    {crop:'Tomato', variety:'Round', price: 1500, change:'-0.5%', location:'Karnataka'},
    {crop:'Wheat', variety:'Sharbati', price: 2300, change:'+0.4%', location:'Punjab'},
    {crop:'Onion', variety:'Red', price: 1800, change:'+2.1%', location:'Gujarat'},
    {crop:'Mango', variety:'Alphonso', price: 9500, change:'0.0%', location:'Maharashtra'},
  ];

  function renderMarketRates(data){
    const tb = document.querySelector('#ratesTable tbody');
    if(!tb) return;
    tb.innerHTML = '';
    data.forEach(r=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${r.crop}</td>
                      <td>${r.variety||'—'}</td>
                      <td>₹ ${Number(r.price).toLocaleString()}</td>
                      <td>${r.change||'—'}</td>
                      <td>${r.location||'—'}</td>`;
      tb.appendChild(tr);
    });
  }

  // refresh button
  document.addEventListener('click', (ev)=>{
    if(ev.target && ev.target.id === 'btnRefreshRates'){
      renderMarketRates(SAMPLE_RATES);
      ev.target.classList.add('btn-refreshing');
      setTimeout(()=>ev.target.classList.remove('btn-refreshing'), 700);
    }
  });

  // region filter
  const ratesRegion = document.getElementById('ratesRegion');
  if(ratesRegion){
    ratesRegion.addEventListener('change', ()=>{
      const v = ratesRegion.value;
      const data = v ? SAMPLE_RATES.filter(x=> x.location === v) : SAMPLE_RATES;
      renderMarketRates(data);
    });
  }

  // ---------- Products (localStorage + seed) ----------
  const STORAGE_PRODUCTS = 'ac_products_v1';

  function seedProducts(){
    const demo = [
      {id: 'p1', title:'Organic Tomatoes', category:'Vegetables', price:32, qty:120, image:'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=9a3a47', farmer:'Ram, Dhanapur', notes:'Harvested 2025-09-10'},
      {id: 'p2', title:'Alphonso Mango', category:'Fruits', price:120, qty:40, image:'https://images.unsplash.com/photo-1502741126161-b048400d7c6e?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=532b1f', farmer:'Sita, Amjola', notes:'Premium'},
      {id: 'p3', title:'Cow Ghee (1L)', category:'Dairy', price:400, qty:30, image:'https://images.unsplash.com/photo-1612874740287-7a8d7f6d3a6b?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=ec52a4', farmer:'Radha Dairy', notes:'A2 milk'},
    ];
    localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(demo));
    return demo;
  }

  function getProducts(){
    const raw = localStorage.getItem(STORAGE_PRODUCTS);
    try{
      return raw ? JSON.parse(raw) : seedProducts();
    }catch(e){ return seedProducts(); }
  }

  function saveProducts(list){
    localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(list));
  }

  function renderProductsGrid(containerSelector = '#productsGrid'){
    const grid = document.querySelector(containerSelector);
    if(!grid) return;
    const prods = getProducts();
    grid.innerHTML = '';
    prods.forEach(p=>{
      const col = document.createElement('div');
      col.className = 'col-md-4';
      col.innerHTML = `
        <div class="card product-card shadow-sm">
          <img src="${p.image || 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=4b7d14cf'}" class="card-img-top" alt="${p.title}">
          <div class="card-body">
            <h5 class="card-title">${p.title}</h5>
            <p class="mb-1 text-muted small">${p.category} • ${p.farmer}</p>
            <p class="mb-2"><strong>₹${p.price} / kg</strong> • ${p.qty} kg</p>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-success btn-contact" data-id="${p.id}"><i class="fa fa-phone me-1"></i>Contact</button>
              <button class="btn btn-sm btn-outline-primary btn-addcart" data-id="${p.id}"><i class="fa fa-cart-plus me-1"></i>Add</button>
            </div>
          </div>
        </div>
      `;
      grid.appendChild(col);
    });
  }

  // search & filters on products page
  document.addEventListener('input', async (ev)=>{
    if(ev.target && ev.target.id === 'searchProduct'){
      const qv = ev.target.value.trim().toLowerCase();
      const all = getProducts();
      const filtered = all.filter(p => (p.title + ' ' + p.farmer + ' ' + (p.category||'')).toLowerCase().includes(qv));
      const grid = document.getElementById('productsGrid');
      if(!grid) return;
      grid.innerHTML = '';
      filtered.forEach(p=>{
        const col = document.createElement('div');
        col.className = 'col-md-4';
        col.innerHTML = `
          <div class="card product-card shadow-sm">
            <img src="${p.image}" class="card-img-top" alt="${p.title}">
            <div class="card-body">
              <h5 class="card-title">${p.title}</h5>
              <p class="mb-1 text-muted small">${p.category} • ${p.farmer}</p>
              <p class="mb-2"><strong>₹${p.price} / kg</strong> • ${p.qty} kg</p>
            </div>
          </div>`;
        grid.appendChild(col);
      });
    }
  });

  document.addEventListener('change', (ev)=>{
    if(ev.target && ev.target.id === 'filterCategoryProducts'){
      const v = ev.target.value;
      const all = getProducts();
      const filtered = v ? all.filter(x=> x.category === v) : all;
      const grid = document.getElementById('productsGrid');
      if(!grid) return;
      grid.innerHTML = '';
      filtered.forEach(p=>{
        const col = document.createElement('div');
        col.className = 'col-md-4';
        col.innerHTML = `
          <div class="card product-card shadow-sm">
            <img src="${p.image}" class="card-img-top" alt="${p.title}">
            <div class="card-body">
              <h5 class="card-title">${p.title}</h5>
              <p class="mb-1 text-muted small">${p.category} • ${p.farmer}</p>
              <p class="mb-2"><strong>₹${p.price} / kg</strong> • ${p.qty} kg</p>
            </div>
          </div>`;
        grid.appendChild(col);
      });
    }
  });

  // Load sample products
  document.addEventListener('click', (ev)=>{
    if(ev.target && ev.target.id === 'btnLoadProducts'){
      seedProducts();
      renderProductsGrid();
    }
    if(ev.target && ev.target.id === 'btnLoadProducts' || ev.target && ev.target.id === 'btnLoadProducts'){}
  });

  // ---------- Dashboard: add product, my listings ----------
  const formAdd = document.getElementById('formAddProduct');
  if(formAdd){
    formAdd.addEventListener('submit', function(e){
      e.preventDefault();
      const title = safe(document.getElementById('dashProdName').value);
      const cat = safe(document.getElementById('dashProdCat').value);
      const price = Number(document.getElementById('dashProdPrice').value) || 0;
      const qty = Number(document.getElementById('dashProdQty').value) || 0;
      const img = safe(document.getElementById('dashProdImage').value) || 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=4b7d14cf';
      const notes = safe(document.getElementById('dashProdNotes').value);
      const id = 'p' + Date.now();
      const farmerName = safe(document.getElementById('profileName')?.value) || 'Farmer';

      const list = getProducts();
      list.unshift({id, title, category:cat, price, qty, image: img, farmer: farmerName, notes});
      saveProducts(list);
      renderProductsGrid('#myListings');
      renderProductsGrid('#productsGrid'); // update marketplace
      formAdd.reset();
      alert('Product added — visible in Marketplace');
    });
  }

  // render myListings in dashboard (same UI but smaller)
  function renderProductsGrid(containerSelector){
    const container = document.querySelector(containerSelector);
    if(!container) return;
    const prods = getProducts();
    if(containerSelector === '#myListings'){
      container.innerHTML = '';
      prods.forEach(p=>{
        const col = document.createElement('div');
        col.className = 'col-12';
        col.innerHTML = `
          <div class="d-flex align-items-center gap-3 p-2 border rounded">
            <img src="${p.image}" style="width:80px;height:60px;object-fit:cover;border-radius:8px">
            <div class="flex-fill">
              <div><strong>${p.title}</strong> <small class="text-muted">• ${p.category}</small></div>
              <div class="text-muted small">₹${p.price}/kg • ${p.qty} kg</div>
            </div>
            <div>
              <button class="btn btn-sm btn-outline-secondary btn-delete" data-id="${p.id}">Delete</button>
            </div>
          </div>`;
        container.appendChild(col);
      });
      // delete handler
      container.querySelectorAll('.btn-delete').forEach(b=>{
        b.addEventListener('click', ()=>{
          const id = b.dataset.id;
          const list = getProducts().filter(x=> x.id !== id);
          saveProducts(list);
          renderProductsGrid('#myListings');
          renderProductsGrid('#productsGrid');
        });
      });
    } else {
      // product grid (the #productsGrid page uses row-col markup already)
      const grid = container;
      grid.innerHTML = '';
      prods.forEach(p=>{
        const col = document.createElement('div');
        col.className = 'col-md-4';
        col.innerHTML = `
          <div class="card product-card shadow-sm">
            <img src="${p.image}" class="card-img-top" alt="${p.title}">
            <div class="card-body">
              <h5 class="card-title">${p.title}</h5>
              <p class="mb-1 text-muted small">${p.category} • ${p.farmer}</p>
              <p class="mb-2"><strong>₹${p.price} / kg</strong> • ${p.qty} kg</p>
            </div>
          </div>`;
        grid.appendChild(col);
      });
    }
  }

  // clear my listings
  document.addEventListener('click', (ev)=>{
    if(ev.target && ev.target.id === 'btnClearProducts'){
      if(confirm('Clear all your listings? This removes them only from your browser (demo).')){
        localStorage.removeItem(STORAGE_PRODUCTS);
        renderProductsGrid('#myListings');
        renderProductsGrid('#productsGrid');
      }
    }
  });

  // ---------- Weather (OpenWeather) ----------
  async function fetchWeather(city){
    if(!city) return;
    if(!API_WEATHER_KEY || API_WEATHER_KEY.length < 5){
      return { error: 'No OpenWeather API key provided in script.js (API_WEATHER_KEY).' };
    }
    try{
      const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_WEATHER_KEY}&units=metric`);
      if(!res.ok) return { error: 'Failed to fetch weather' };
      const json = await res.json();
      return json;
    }catch(e){ return { error: e.message } }
  }

  // weather UI handlers
  const btnGetWeather = document.getElementById('btnGetWeather');
  if(btnGetWeather){
    btnGetWeather.addEventListener('click', async ()=>{
      const city = document.getElementById('weatherCity').value.trim() || 'Delhi';
      const out = document.getElementById('weatherResult');
      out.innerHTML = 'Loading…';
      const data = await fetchWeather(city);
      if(data.error){
        out.innerHTML = `<div class="text-danger">${data.error}</div>`;
        renderAdvisory(null);
        return;
      }
      out.innerHTML = `<div><strong>${data.name}</strong> — ${data.weather[0].description}</div>
                       <div class="mt-2">🌡 Temp: ${data.main.temp} °C • Humidity: ${data.main.humidity}%</div>`;
      renderAdvisory(data);
    });
  }

  function renderAdvisory(weather){
    const box = document.getElementById('advisoryBox');
    if(!box) return;
    if(!weather){ box.innerHTML = `<p class="text-muted">No weather data available — add an API key to get live advisories.</p>`; return; }
    const temp = weather.main.temp;
    const hum = weather.main.humidity;
    // simple heuristic advisories
    let tips = [];
    if(temp > 35) tips.push('High temperature: consider irrigation and shade for seedlings.');
    if(temp < 10) tips.push('Low temperature: protect sensitive crops from frost.');
    if(hum > 80) tips.push('High humidity: monitor for fungal pests and disease.');
    if(tips.length === 0) tips.push('Conditions look stable. Continue normal farm operations.');
    box.innerHTML = tips.map(t=>`<div class="alert alert-warning">${t}</div>`).join('');
  }

  // ---------- Contact forms (demo) ----------
  const contactMainForm = document.getElementById('contactMainForm') || document.getElementById('contactForm');
  if(contactMainForm){
    contactMainForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      alert('Thanks! Your message was received (demo).');
      contactMainForm.reset();
    });
  }

  // ---------- Profile Save (Dashboard) ----------
  const btnSaveProfile = document.getElementById('btnSaveProfile');
  if(btnSaveProfile){
    btnSaveProfile.addEventListener('click', ()=>{
      const name = safe(document.getElementById('profileName').value);
      const loc = safe(document.getElementById('profileLocation').value);
      const phone = safe(document.getElementById('profilePhone').value);
      const avatar = document.getElementById('profileImage').src;
      const profile = { name, loc, phone, avatar };
      localStorage.setItem('ac_profile', JSON.stringify(profile));
      alert('Profile saved locally (demo).');
      // persist in product farmer field
      const prods = getProducts().map(p => ({ ...p, farmer: name || p.farmer }));
      saveProducts(prods);
      renderProductsGrid('#myListings');
      renderProductsGrid('#productsGrid');
    });
  }

  // ---------- On page load ----------
  document.addEventListener('DOMContentLoaded', ()=>{
    // market rates
    if(document.querySelector('#ratesTable')) renderMarketRates(SAMPLE_RATES);
    // products
    renderProductsGrid('#productsGrid');
    // dashboard listings
    renderProductsGrid('#myListings');
    // load saved profile
    const prof = localStorage.getItem('ac_profile');
    if(prof){
      try{
        const p = JSON.parse(prof);
        document.getElementById('profileName') && (document.getElementById('profileName').value = p.name || '');
        document.getElementById('profileLocation') && (document.getElementById('profileLocation').value = p.loc || '');
        document.getElementById('profilePhone') && (document.getElementById('profilePhone').value = p.phone || '');
        document.getElementById('profileImage') && (document.getElementById('profileImage').src = p.avatar || document.getElementById('profileImage').src);
      }catch(e){}
    }
  });

})();



// Demo Market Rates
const rates = [
  { crop: "Wheat", price: 28, location: "Delhi" },
  { crop: "Rice", price: 35, location: "Punjab" },
  { crop: "Cotton", price: 62, location: "Maharashtra" },
  { crop: "Onion", price: 18, location: "Nashik" },
  { crop: "Tomato", price: 22, location: "Bangalore" },
];

if (document.getElementById("market-rates")) {
  const tbody = document.getElementById("market-rates");
  tbody.innerHTML = rates.map(r => `
    <tr>
      <td>${r.crop}</td>
      <td>₹${r.price}</td>
      <td>${r.location}</td>
    </tr>
  `).join("");
}

// Demo Products
const products = [
  { name: "Fresh Tomatoes", price: 20, img: "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce" },
  { name: "Organic Onions", price: 18, img: "https://images.unsplash.com/photo-1592928308224-f47c7c5f80b2" },
  { name: "Cotton Bale", price: 60, img: "https://images.unsplash.com/photo-1603104836000-f72c773d7e70" },
  { name: "Wheat Grains", price: 28, img: "https://images.unsplash.com/photo-1606813902646-478c5f6cc5e7" },
  { name: "Basmati Rice", price: 35, img: "https://images.unsplash.com/photo-1606791405792-2e94c5a57a3b" },
  { name: "Potatoes", price: 25, img: "https://images.unsplash.com/photo-1567303311265-1d04e85f4f87" },
  { name: "Bananas", price: 40, img: "https://images.unsplash.com/photo-1574226516831-e1dff420e43e" },
  { name: "Apples", price: 80, img: "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce" },
  { name: "Corn", price: 30, img: "https://images.unsplash.com/photo-1615912517638-9c2e5a89b14c" },
  { name: "Sugarcane", price: 50, img: "https://images.unsplash.com/photo-1572441710915-0a8a3d1c62a3" },
];

if (document.getElementById("products")) {
  const container = document.getElementById("products");
  container.innerHTML = products.map(p => `
    <div class="card">
      <img src="${p.img}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p>Price: ₹${p.price}/Kg</p>
    </div>
  `).join("");
}

// Dashboard Map
if (document.getElementById("map")) {
  const map = L.map("map").setView([28.7041, 77.1025], 6);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
  }).addTo(map);

  let marker = L.marker([28.7041, 77.1025]).addTo(map).bindPopup("Transport 🚚").openPopup();
  

  // Demo movement simulation
  let locations = [
    [28.7041, 77.1025], // Delhi
    [27.1767, 78.0081], // Agra
    [26.8467, 80.9462], // Lucknow
  ];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % locations.length;
    marker.setLatLng(locations[i]);
    map.setView(locations[i], 7);
  }, 5000);
}
