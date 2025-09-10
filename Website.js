// Initialize Stripe with your publishable key
// Replace 'pk_test_your_key_here' with your actual Stripe publishable key
const stripe = Stripe('pk_test_your_key_here');
const elements = stripe.elements();

// Varukorg
let cart = [];

// Create stripe card element
let card = null;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
  // Set up Stripe card element
  const style = {
    base: {
      color: '#ffffff',
      fontFamily: '"Arial", sans-serif',
      fontSmoothing: 'antialiased',
      fontSize: '16px',
      '::placeholder': {
        color: '#aab7c4'
      }
    },
    invalid: {
      color: '#fa755a',
      iconColor: '#fa755a'
    }
  };
  
  card = elements.create('card', { style: style });
  card.mount('#card-element');
  
  // Handle real-time validation errors from the card Element
  card.on('change', function(event) {
    const displayError = document.getElementById('card-errors');
    if (event.error) {
      displayError.textContent = event.error.message;
    } else {
      displayError.textContent = '';
    }
  });
  
  // Handle form submission
  const form = document.getElementById('payment-form');
  form.addEventListener('submit', function(event) {
    event.preventDefault();
    payWithCard(stripe, card, cart);
  });
  
  // Initialize particles
  resizeCanvas();
  createParticles();
  drawParticles();
  
  // Create snowflakes
  createSnowflakes();
});

// Create snowflakes animation
function createSnowflakes() {
  const snowflakesContainer = document.querySelector('.snowflakes');
  const snowflakeSymbols = ['❄', '✻', '❅', '❆', '✲'];
  const windowWidth = window.innerWidth;
  
  // Create snowflakes only on the sides (20% of screen width on each side)
  const leftZone = windowWidth * 0.2;
  const rightZone = windowWidth * 0.8;
  
  for (let i = 0; i < 30; i++) {
    const snowflake = document.createElement('div');
    snowflake.classList.add('snowflake');
    snowflake.innerHTML = snowflakeSymbols[Math.floor(Math.random() * snowflakeSymbols.length)];
    
    // Position snowflakes only on the sides
    const isLeftSide = Math.random() > 0.5;
    const leftPosition = isLeftSide 
      ? Math.random() * leftZone 
      : rightZone + Math.random() * (windowWidth - rightZone);
    
    snowflake.style.left = `${leftPosition}px`;
    snowflake.style.top = `${Math.random() * -100}px`;
    snowflake.style.opacity = Math.random() * 0.5 + 0.3;
    snowflake.style.fontSize = `${Math.random() * 10 + 10}px`;
    
    // Random animation duration between 10 and 20 seconds
    const duration = Math.random() * 10 + 10;
    snowflake.style.animationDuration = `${duration}s`;
    
    // Random delay
    snowflake.style.animationDelay = `${Math.random() * 5}s`;
    
    snowflakesContainer.appendChild(snowflake);
  }
}

// Lägg till i varukorg
document.querySelectorAll('.add-to-cart').forEach(button => {
  button.addEventListener('click', () => {
    let name = button.dataset.name;
    let price = parseInt(button.dataset.price);
    cart.push({name, price});
    updateCart();

    // Animate cart icon when item added
    let cartIcon = document.getElementById('cart-icon');
    cartIcon.style.transform = "translateY(-50%) scale(1.2)";
    setTimeout(() => {
      cartIcon.style.transform = "translateY(-50%) scale(1)";
    }, 200);
  });
});

// Uppdatera varukorg + räknare
function updateCart() {
  document.getElementById('cart-count').innerText = cart.length;

  let cartItems = document.getElementById('cart-items');
  cartItems.innerHTML = '';
  let total = 0;

  cart.forEach((item, index) => {
    let itemEl = document.createElement("div");
    itemEl.classList.add("cart-item");
    itemEl.innerHTML = `
      <span>${item.name} - ${item.price} kr</span>
      <button class="remove-btn" onclick="removeItem(${index})">✖</button>
    `;
    cartItems.appendChild(itemEl);
    total += item.price;
  });

  document.getElementById('cart-total').innerText = "Totalt: " + total + " kr";
}

// Ta bort vara
function removeItem(index) {
  cart.splice(index, 1);
  updateCart();
}

// Öppna checkout-overlay
document.getElementById('cart-icon').addEventListener('click', () => {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  document.getElementById('checkout-overlay').classList.add('show');
  updateCart();
});

// Stäng overlay
document.getElementById('close-checkout').addEventListener('click', () => {
  document.getElementById('checkout-overlay').classList.remove('show');
});

// Stripe payment function
async function payWithCard(stripe, card, cart) {
  // Show loading state
  setLoading(true);
  
  // Calculate total amount
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  
  // Create payment intent on your server (you need to implement this)
  try {
    // This is where you would call your server to create a payment intent
    // For now, we'll simulate this with a client-only approach for demo purposes
    
    // In a real implementation, you would:
    // 1. Send a request to your server to create a payment intent
    // 2. Your server would communicate with Stripe
    // 3. Return the client secret
    
    // For demo purposes, we'll just use a test approach
    const { error, paymentIntent } = await stripe.confirmCardPayment('{CLIENT_SECRET}', {
      payment_method: {
        card: card,
        billing_details: {
          name: 'Customer Name', // You would get this from a form
        },
      }
    });
    
    if (error) {
      showError(error.message);
      setLoading(false);
    } else if (paymentIntent.status === 'succeeded') {
      showSuccess();
      // Clear cart
      cart = [];
      updateCart();
      // Close checkout overlay after a delay
      setTimeout(() => {
        document.getElementById('checkout-overlay').classList.remove('show');
      }, 2000);
    }
  } catch (err) {
    showError("An error occurred during payment processing.");
    setLoading(false);
    console.error(err);
  }
}

// Show a success message
function showSuccess() {
  const errorElement = document.getElementById('card-errors');
  errorElement.textContent = '';
  errorElement.style.color = '#00cc00';
  errorElement.textContent = 'Payment successful! Thank you for your purchase.';
}

// Show an error message
function showError(message) {
  const errorElement = document.getElementById('card-errors');
  errorElement.textContent = message;
  errorElement.style.color = '#ff3860';
}

// Set loading state
function setLoading(isLoading) {
  const submitButton = document.getElementById('submit-payment');
  if (isLoading) {
    submitButton.disabled = true;
    document.getElementById('spinner').classList.remove('hidden');
    document.getElementById('button-text').classList.add('hidden');
  } else {
    submitButton.disabled = false;
    document.getElementById('spinner').classList.add('hidden');
    document.getElementById('button-text').classList.remove('hidden');
  }
}

// Particle background (falling circles)
const canvas = document.getElementById("particle-canvas");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);

function createParticles() {
  for (let i = 0; i < 50; i++) {
    particles.push({
      x: Math.random() < 0.5 
          ? Math.random() * 80
          : window.innerWidth - Math.random() * 80,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 3 + 1,
      speed: Math.random() * 1 + 0.5,
    });
  }
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "white";
  ctx.shadowBlur = 10;
  ctx.shadowColor = "white";

  particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    p.y += p.speed;

    if (p.y > canvas.height) {
      p.y = -10;
      p.x = Math.random() < 0.5 
          ? Math.random() * 80
          : window.innerWidth - Math.random() * 80;
      p.radius = Math.random() * 3 + 1;
      p.speed = Math.random() * 1 + 0.5;
    }
  });

  requestAnimationFrame(drawParticles);
}