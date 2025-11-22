
const sidebar = document.getElementById('sidebar');
const whiteMenu = document.getElementById('whiteMenu');
const menuBtn = document.getElementById('menuBtn');
const menuIcon = document.getElementById('menuIcon');

menuBtn.addEventListener('click', () => {
  const expanded = sidebar.classList.toggle('expanded');
  whiteMenu.style.transform = expanded ? 'translateX(0)' : 'translateX(-220px)';
  menuIcon.classList.toggle('fa-bars');
  menuIcon.classList.toggle('fa-x');
  if(expanded){ whiteMenu.classList.add('show-links'); }
  else { whiteMenu.classList.remove('show-links'); }
});

document.querySelectorAll('.white-menu ul li a').forEach(link => {
  link.addEventListener('click', () => {
    sidebar.classList.remove('expanded');
    whiteMenu.style.transform = 'translateX(-220px)';
    whiteMenu.classList.remove('show-links');
    menuIcon.classList.add('fa-bars');
    menuIcon.classList.remove('fa-x');
  });
});
function closeWhiteMenu() {
    sidebar.classList.remove('expanded');
    whiteMenu.style.transform = 'translateX(-220px)';
    whiteMenu.classList.remove('show-links');
    menuIcon.classList.add('fa-bars');
    menuIcon.classList.remove('fa-x');
}


function showLoader() { document.getElementById('loader').style.display = 'flex'; }
function hideLoader() { document.getElementById('loader').style.display = 'none'; }


async function showGallery() {
  closeWhiteMenu()
  showLoader();
  const apiUrl = 'https://www.themealdb.com/api/json/v1/1/search.php?s=';
  try {
    const response = await fetch(apiUrl);
    const data = await response.json();
    const meals = data.meals || [];
    const limitedMeals = meals.slice(0, 12);
    let galleryHTML = '<div class="gallery">';
    limitedMeals.forEach(meal => {
      galleryHTML += `
        <div class="gallery-item" onclick="showMealDetails('${meal.idMeal}')">
          <img src="${meal.strMealThumb}" alt="${meal.strMeal}" />
          <div class="overlay">${meal.strMeal}</div>
        </div>`;
    });
    galleryHTML += '</div>';
    document.getElementById('content').innerHTML = galleryHTML;
  } catch { document.getElementById('content').innerHTML = '<p class="text-center text-white">Failed to load images.</p>'; }
  finally { hideLoader(); }
}

async function showMealDetails(id) {
  closeWhiteMenu()
  showLoader();
  const url = `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`;
  try {
    const response = await fetch(url);
    const data = await response.json();
    if (!data.meals || !data.meals.length) { document.getElementById('content').innerHTML = '<p>No details found.</p>'; return; }
    const meal = data.meals[0];
    let ingredientsHTML = '';
    for (let i=1;i<=20;i++){
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if(ingredient && ingredient.trim() !== '') ingredientsHTML += `<span class="ingredient-tag">${measure?measure.trim():''} ${ingredient.trim()}</span>`;
    }
    const tags = meal.strTags ? meal.strTags.split(',') : [];
    document.getElementById('content').innerHTML = `
      <div class="container-details">
        <div class="left-side">
          <img src="${meal.strMealThumb}" alt="${meal.strMeal}" />
          <h2>${meal.strMeal}</h2>
        </div>
        <div class="right-side">
          <div class="info-section"><h2>Instructions</h2><p>${meal.strInstructions}</p></div>
          <div class="info-section"><h3>Area : ${meal.strArea}</h3><h3>Category : ${meal.strCategory}</h3></div>
          <div class="info-section"><h3>Recipes :</h3><div>${ingredientsHTML}</div></div>
          <div class="info-section"><h3>Tags :</h3><div class="tags-container">${tags.map(t=>`<span>${t}</span>`).join('')}</div></div>
          <div class="info-section">
            ${meal.strSource?`<a href="${meal.strSource}" target="_blank" class="btn-source">Source</a>`:''}
            ${meal.strYoutube?`<a href="${meal.strYoutube}" target="_blank" class="btn-youtube">Youtube</a>`:''}
          </div>
        </div>
      </div>`;
  } catch { document.getElementById('content').innerHTML = '<p>Failed to load details.</p>'; }
  finally { hideLoader(); }
}

function showSearch() {
  closeWhiteMenu()
  document.getElementById('content').innerHTML = `
    <div class="d-flex gap-3 mb-4" style="padding-left:110px; padding-right:120px; margin-top:40px;">
      <input type="text" id="searchInputName" class="form-control" placeholder="Search by name" style="background:#000; color:#fff; border:1px solid #555; flex:1;">
      <input type="text" id="searchInputFirstLetter" maxlength="1" class="form-control" placeholder="Search by first letter" style="background:#000; color:#fff; border:1px solid #555; flex:1;">
    </div>
    <div id="searchResults" class="gallery"></div>
  `;

  const nameInput = document.getElementById("searchInputName");
  const letterInput = document.getElementById("searchInputFirstLetter");

  nameInput.addEventListener("keyup", () => {
    const nameVal = nameInput.value.trim();
    if(nameVal) searchMealsByName(nameVal);
    else document.getElementById("searchResults").innerHTML = '';
  });

  letterInput.addEventListener("keyup", () => {
    const letterVal = letterInput.value.trim();
    if(letterVal) searchMealsByFirstLetter(letterVal[0]);
    else document.getElementById("searchResults").innerHTML = '';
  });
}

async function searchMealsByName(name) { await searchMeals(`https://www.themealdb.com/api/json/v1/1/search.php?s=${name}`); }
async function searchMealsByFirstLetter(letter) { await searchMeals(`https://www.themealdb.com/api/json/v1/1/search.php?f=${letter}`); }

async function searchMeals(url) {
  closeWhiteMenu()
  showLoader();
  try {
    const res = await fetch(url);
    const data = await res.json();
    const meals = data.meals || [];
    if(!meals.length) {
      document.getElementById("searchResults").innerHTML = '<p class="text-center text-white">No meals found.</p>';
      return;
    }
    document.getElementById("searchResults").innerHTML = meals.map(meal => `
      <div class="gallery-item" onclick="showMealDetails('${meal.idMeal}')">
        <img src="${meal.strMealThumb}" />
        <div class="overlay">${meal.strMeal}</div>
      </div>
    `).join('');
  } catch {
    document.getElementById("searchResults").innerHTML = '<p class="text-center text-white">Error loading results.</p>';
  } finally { hideLoader(); }
}
















async function showAllCategories() {
  closeWhiteMenu()
  showLoader();
  try {
    const response = await fetch('https://www.themealdb.com/api/json/v1/1/categories.php');
    const data = await response.json();
    const categories = data.categories || [];

    let galleryHTML = `<div class="container-fluid" style="background-color:#000; padding:40px 120px 40px 110px;">
      <div class="row g-3">`; 

    categories.forEach(cat => {
      galleryHTML += `
        <div class="col-12 col-sm-6 col-md-3">
          <div class="position-relative d-flex justify-content-center align-items-center" 
               style="cursor:pointer; height:200px; overflow:hidden;"
               onclick="showCategoryMeals('${cat.strCategory}')">
            <img src="${cat.strCategoryThumb}" alt="${cat.strCategory}" 
                 class="img-fluid" 
                 style="max-width:80%; max-height:80%; object-fit:contain; border-radius:0;"/>
            <!-- overlay مخفي افتراضياً -->
            <div class="overlay d-flex flex-column justify-content-center align-items-center" style="
              position: absolute;
              bottom: 0;
              left: 0;
              width: 100%;
              height: 0;
              background-color: rgba(220,220,220,0.85);
              color: #000;
              padding: 10px;
              font-weight: bold;
              font-size: 1rem;
              overflow: hidden;
              transition: height 0.4s ease;
              text-align: center;
            ">
              <div class="category-title" style="font-size:1.2rem; font-weight:bold; margin-bottom:5px; opacity:0; transition: opacity 0.3s ease;">${cat.strCategory}</div>
              <div class="category-desc" style="font-size:0.9rem; font-weight:normal; line-height:1.2; overflow:hidden; text-overflow:ellipsis; opacity:0; transition: opacity 0.3s ease;">${cat.strCategoryDescription.substring(0, 80)}...</div>
            </div>
          </div>
        </div>
      `;
    });

    galleryHTML += `</div></div>`;
    document.getElementById('content').innerHTML = galleryHTML;

    document.querySelectorAll('.row .position-relative').forEach(item => {
      const overlay = item.querySelector('.overlay');
      const title = overlay.querySelector('.category-title');
      const desc = overlay.querySelector('.category-desc');

      item.addEventListener('mouseenter', () => {
        overlay.style.height = '100%';
        title.style.opacity = '1';
        desc.style.opacity = '1';
      });

      item.addEventListener('mouseleave', () => {
        overlay.style.height = '0';
        title.style.opacity = '0';
        desc.style.opacity = '0';
      });
    });

  } catch {
    document.getElementById('content').innerHTML = '<p class="text-center text-white">Failed to load categories.</p>';
  } finally {
    hideLoader();
  }
}














async function showCategoryMeals(category) {
  closeWhiteMenu()
  showLoader();
  try {
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`);
    const data = await response.json();
    const meals = data.meals || [];
    
    let galleryHTML = '<div class="gallery">';
    
    meals.forEach(meal => {
      galleryHTML += `
        <div class="gallery-item" onclick="showMealDetails('${meal.idMeal}')">
          <img src="${meal.strMealThumb}" alt="${meal.strMeal}" />
          <div class="overlay">${meal.strMeal}</div>
        </div>
      `;
    });
    
    galleryHTML += '</div>';
    document.getElementById('content').innerHTML = galleryHTML;
  } catch {
    document.getElementById('content').innerHTML = '<p class="text-center text-white">Failed to load meals.</p>';
  } finally {
    hideLoader();
  }
}



















async function showAllAreas() {
  closeWhiteMenu()
  showLoader();
  try {
    const response = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?a=list');
    const data = await response.json();
    const areas = data.meals || [];

    let galleryHTML = `<div class="container-fluid" style="background-color:#000; padding:0;">
      <div class="row" style="gap:0;">`;

    areas.forEach(area => {
      galleryHTML += `
        <div class="col-12 col-sm-6 col-md-3" style="padding:0;">
          <div class="d-flex flex-column justify-content-center align-items-center" 
               style="cursor:pointer; height:180px; overflow:hidden;"
               onclick="showAreaMeals('${area.strArea}')">
            <i class="fa-solid fa-house-laptop" style="color:#fff; font-size:70px;"></i>
            <span style="color:#fff; font-size:18px; margin-top:5px; text-align:center;">${area.strArea}</span>
          </div>
        </div>
      `;
    });

    galleryHTML += `</div></div>`;
    document.getElementById('content').innerHTML = galleryHTML;

  } catch {
    document.getElementById('content').innerHTML = '<p class="text-center text-white">Failed to load areas.</p>';
  } finally {
    hideLoader();
  }
}






async function showAreaMeals(area) {
  closeWhiteMenu()
  showLoader();
  try {
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(area)}`);
    const data = await response.json();
    const meals = data.meals || [];

    let galleryHTML = '<div class="gallery">';
    meals.forEach(meal => {
      galleryHTML += `
        <div class="gallery-item" onclick="showMealDetails('${meal.idMeal}')" style="position:relative; overflow:hidden;">
          <img src="${meal.strMealThumb}" alt="${meal.strMeal}" style="width:100%; display:block;" />
          <!-- overlay فاتح يظهر من الأسفل -->
          <div class="overlay" style="
            position:absolute;
            bottom:-100%;
            left:0;
            width:100%;
            height:100%;
            background-color: rgba(255,255,255,0.7);
            color:#000;
            display:flex;
            align-items:center;
            justify-content:center;
            font-weight:bold;
            font-size:1.1rem;
            text-align:center;
            padding:10px;
            transition: bottom 0.4s ease;
          ">
            ${meal.strMeal}
          </div>
        </div>
      `;
    });
    galleryHTML += '</div>';

    document.getElementById('content').innerHTML = galleryHTML;

    document.querySelectorAll('.gallery-item').forEach(item => {
      const overlay = item.querySelector('.overlay');
      item.addEventListener('mouseenter', () => overlay.style.bottom = '0');
      item.addEventListener('mouseleave', () => overlay.style.bottom = '-100%');
    });

  } catch {
    document.getElementById('content').innerHTML = '<p class="text-center text-white">Failed to load meals.</p>';
  } finally {
    hideLoader();
  }
}























async function showAllIngredients() {
  closeWhiteMenu()
  showLoader();
  try {
    const response = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?i=list');
    const data = await response.json();
    const ingredients = data.meals || [];

    let galleryHTML = `<div class="container-fluid" style="background-color:#000; padding:40px 120px 40px 110px;">
      <div class="row g-0">`;

    ingredients.forEach(ing => {
      const description = ing.strDescription ? ing.strDescription.substring(0, 60) + '...' : 'No description available';

      galleryHTML += `
        <div class="col-12 col-sm-6 col-md-3 d-flex flex-column align-items-center justify-content-center" 
             style="cursor:pointer; height:220px; text-align:center; padding:10px;"
             onclick="showIngredientMeals('${ing.strIngredient}')">
          
          <i class="fa-solid fa-drumstick-bite" style="font-size:80px; color:white; margin-bottom:15px;"></i>

          <div style="color:white; font-weight:bold; font-size:1.2rem;">${ing.strIngredient}</div>

          <div style="color:#ccc; font-size:1rem; margin-top:8px;">${description}</div>
        </div>
      `;
    });

    galleryHTML += `</div></div>`;
    document.getElementById('content').innerHTML = galleryHTML;

  } catch {
    document.getElementById('content').innerHTML = '<p class="text-center text-white">Failed to load ingredients.</p>';
  } finally {
    hideLoader();
  }
}











async function showIngredientMeals(ingredient) {
  closeWhiteMenu()
  showLoader();
  try {
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ingredient)}`);
    const data = await response.json();
    const meals = data.meals || [];

    let galleryHTML = '<div class="gallery">';
    meals.forEach(meal => {
      galleryHTML += `
        <div class="gallery-item" onclick="showMealDetails('${meal.idMeal}')" style="position:relative; overflow:hidden;">
          <img src="${meal.strMealThumb}" alt="${meal.strMeal}" />
          <div class="overlay" style="
            position:absolute;
            bottom:-100%;
            left:0;
            width:100%;
            height:100%;
            background-color: rgba(255,255,255,0.7);
            color:#000;
            display:flex;
            align-items:center;
            justify-content:center;
            font-weight:bold;
            font-size:1.1rem;
            text-align:center;
            padding:10px;
            transition: bottom 0.4s ease;
          ">
            ${meal.strMeal}
          </div>
        </div>
      `;
    });
    galleryHTML += '</div>';

    document.getElementById('content').innerHTML = galleryHTML;

    document.querySelectorAll('.gallery-item').forEach(item => {
      const overlay = item.querySelector('.overlay');
      item.addEventListener('mouseenter', () => overlay.style.bottom = '0');
      item.addEventListener('mouseleave', () => overlay.style.bottom = '-100%');
    });

  } catch {
    document.getElementById('content').innerHTML = '<p class="text-center text-white">Failed to load meals.</p>';
  } finally {
    hideLoader();
  }
}


























function showContactUs() {
  closeWhiteMenu()
  document.getElementById('content').innerHTML = `
    <div style="padding:40px 120px 40px 110px; background:#0f0f0f; color:#fff; min-height:80vh; display:flex; justify-content:center; align-items:center;">
      <form id="contactForm" style="display:grid; grid-template-columns: 1fr 1fr; gap:20px; max-width:900px; width:100%;">
        
        <div style="display:flex; flex-direction:column;">
          <input type="text" id="nameInput" placeholder="Enter Your Name" style="padding:12px; border-radius:6px; border:none; font-size:1rem;" required>
          <div id="nameError" style="display:none; background:pink; color:black; padding:5px 10px; border-radius:5px; margin-top:5px; font-size:0.9rem;">
            Special characters and numbers not allowed
          </div>
        </div>
        
        <div style="display:flex; flex-direction:column;">
          <input type="email" placeholder="Enter Your Email" style="padding:12px; border-radius:6px; border:none; font-size:1rem;" required>
        </div>
        
        <div style="display:flex; flex-direction:column;">
          <input type="tel" id="phoneInput" placeholder="Enter Your Phone" style="padding:12px; border-radius:6px; border:none; font-size:1rem;" required>
          <div id="phoneError" style="display:none; background:pink; color:black; padding:5px 10px; border-radius:5px; margin-top:5px; font-size:0.9rem;">
            Enter valid Phone Number
          </div>
        </div>
        
        <div style="display:flex; flex-direction:column;">
          <input type="number" placeholder="Enter Your Age" style="padding:12px; border-radius:6px; border:none; font-size:1rem;" required>
        </div>
        
        <div style="display:flex; flex-direction:column;">
          <input type="password" id="passwordInput" placeholder="Enter Your Password" style="padding:12px; border-radius:6px; border:none; font-size:1rem;" required>
          <div id="passwordError" style="display:none; background:pink; color:black; padding:5px 10px; border-radius:5px; margin-top:5px; font-size:0.9rem;">
            Enter valid password *Minimum eight characters, at least one letter and one number*
          </div>
        </div>
        
        <div style="display:flex; flex-direction:column;">
          <input type="password" id="repasswordInput" placeholder="Repassword" style="padding:12px; border-radius:6px; border:none; font-size:1rem;" required>
          <div id="repasswordError" style="display:none; background:pink; color:black; padding:5px 10px; border-radius:5px; margin-top:5px; font-size:0.9rem;">
            Passwords do not match
          </div>
        </div>
        
        <button type="submit" style="grid-column: span 2; padding:12px; background:#2d2d2d; color:#b30000; font-size:1rem; border-radius:6px; border:1px solid #b30000; cursor:pointer; justify-self:center; width:120px;">
          Submit
        </button>
      </form>
    </div>
  `;

  const nameInput = document.getElementById('nameInput');
  const nameError = document.getElementById('nameError');
  const phoneInput = document.getElementById('phoneInput');
  const phoneError = document.getElementById('phoneError');
  const passwordInput = document.getElementById('passwordInput');
  const passwordError = document.getElementById('passwordError');
  const repasswordInput = document.getElementById('repasswordInput');
  const repasswordError = document.getElementById('repasswordError');

  nameInput.addEventListener('input', () => {
    const regex = /^[a-zA-Z\s]+$/;
    if (!regex.test(nameInput.value)) {
      nameError.style.display = 'block';
    } else {
      nameError.style.display = 'none';
    }
  });

  phoneInput.addEventListener('input', () => {
    const phoneVal = phoneInput.value;
    const digitsOnly = /^\d*$/;
    if (!digitsOnly.test(phoneVal) || phoneVal.length !== 11) {
      phoneError.style.display = 'block';
    } else {
      phoneError.style.display = 'none';
    }
  });

  passwordInput.addEventListener('input', () => {
    const passwordVal = passwordInput.value;
    const regex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
    if (!regex.test(passwordVal)) {
      passwordError.style.display = 'block';
    } else {
      passwordError.style.display = 'none';
    }
    checkRepassword();
  });

  repasswordInput.addEventListener('input', checkRepassword);

  function checkRepassword() {
    if (repasswordInput.value !== passwordInput.value) {
      repasswordError.style.display = 'block';
    } else {
      repasswordError.style.display = 'none';
    }
  }

  const form = document.getElementById('contactForm');
  form.addEventListener('submit', (e) => {
    if (
      nameError.style.display === 'block' ||
      phoneError.style.display === 'block' ||
      passwordError.style.display === 'block' ||
      repasswordError.style.display === 'block' ||
      !nameInput.value || !phoneInput.value || !passwordInput.value || !repasswordInput.value
    ) {
      e.preventDefault();
      alert('Please fix the errors before submitting.');
    }
  });
}

showGallery();
