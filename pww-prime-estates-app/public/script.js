// Smooth scrolling for navigation links
document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Load properties
async function loadProperties() {
    try {
        const response = await fetch('/api/properties');
        const properties = await response.json();
        const grid = document.getElementById('property-grid');
        grid.innerHTML = properties.map(property => `
            <div class="property-card">
                <img src="${property.image}" alt="Property">
                <div class="property-info">
                    <h3>${property.title}</h3>
                    <p class="price">${property.price}</p>
                    <p>${property.details}</p>
                    <p class="desc">${property.description}</p>
                    <button class="btn-small inquire-btn" data-property="${property.title}">Inquire Now</button>
                </div>
            </div>
        `).join('');
        // Add event listeners to new buttons
        document.querySelectorAll('.inquire-btn').forEach(button => {
            button.addEventListener('click', function() {
                const property = this.getAttribute('data-property');
                alert(`Thank you for your interest in ${property}. We will contact you soon!`);
            });
        });
    } catch (error) {
        console.error('Error loading properties:', error);
    }
}

// Load agents
async function loadAgents() {
    try {
        const response = await fetch('/api/agents');
        const agents = await response.json();
        const info = document.getElementById('contact-info');
        info.innerHTML = `
            <div class="contact-card">
                <h3>📞 Call Us</h3>
                ${agents.map(agent => `<p><a href="tel:${agent.phone.replace(/\s/g, '')}">${agent.phone}</a></p>`).join('')}
            </div>
            <div class="contact-card">
                <h3>💬 WhatsApp Us</h3>
                ${agents.map(agent => `<p><a href="https://wa.me/${agent.phone.replace(/\D/g, '')}" target="_blank" class="whatsapp-link">Chat on WhatsApp</a></p>`).join('')}
            </div>
            <div class="contact-card">
                <h3>📧 Email Us</h3>
                <p><a href="mailto:info@pwwprimeestates.co.ke">info@pwwprimeestates.co.ke</a></p>
            </div>
        `;
    } catch (error) {
        console.error('Error loading agents:', error);
    }
}

// Handle contact form submission
document.getElementById('contactForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const data = Object.fromEntries(formData);
    
    try {
        const response = await fetch('/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        document.getElementById('formMessage').textContent = result.message;
        document.getElementById('formMessage').style.color = response.ok ? 'green' : 'red';
        if (response.ok) this.reset();
    } catch (error) {
        document.getElementById('formMessage').textContent = 'Error sending message.';
        document.getElementById('formMessage').style.color = 'red';
    }
});

// Load data on page load
document.addEventListener('DOMContentLoaded', () => {
    loadProperties();
    loadAgents();
});