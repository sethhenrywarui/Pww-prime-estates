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

// Handle inquire buttons
document.querySelectorAll('.inquire-btn').forEach(button => {
    button.addEventListener('click', function() {
        const property = this.getAttribute('data-property');
        alert(`Thank you for your interest in ${property}. We will contact you soon!`);
    });
});

// Handle contact form submission
document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const message = document.getElementById('message').value;
    
    // Simple validation
    if (!name || !email || !message) {
        document.getElementById('formMessage').textContent = 'Please fill in all required fields.';
        document.getElementById('formMessage').style.color = 'red';
        return;
    }
    
    // In a real application, you would send this data to a server
    // For now, just show a success message
    document.getElementById('formMessage').textContent = 'Thank you for your message! We will get back to you soon.';
    document.getElementById('formMessage').style.color = 'green';
    
    // Clear the form
    this.reset();
});