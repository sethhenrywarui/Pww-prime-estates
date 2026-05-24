const express = require('express');
const bodyParser = require('body-parser');
const methodOverride = require('method-override');
const session = require('express-session');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(methodOverride('_method'));
app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: false
}));
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Helper functions
function readJSON(file) {
    return JSON.parse(fs.readFileSync(path.join(__dirname, file), 'utf8'));
}

function writeJSON(file, data) {
    fs.writeFileSync(path.join(__dirname, file), JSON.stringify(data, null, 2));
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API routes
app.get('/api/properties', (req, res) => {
    const properties = readJSON('properties.json');
    res.json(properties);
});

app.get('/api/agents', (req, res) => {
    const agents = readJSON('agents.json');
    res.json(agents);
});

// Contact form
app.post('/contact', (req, res) => {
    const { name, email, phone, message } = req.body;
    const contacts = readJSON('contacts.json');
    contacts.push({ id: Date.now(), name, email, phone, message, date: new Date() });
    writeJSON('contacts.json', contacts);
    res.json({ message: 'Thank you for your message! We will get back to you soon.' });
});

// Admin routes
app.get('/admin', (req, res) => {
    if (req.session.admin) {
        res.redirect('/admin/dashboard');
    } else {
        res.render('admin/login');
    }
});

app.post('/admin/login', (req, res) => {
    const { password } = req.body;
    if (password === 'admin123') { // Simple password
        req.session.admin = true;
        res.redirect('/admin/dashboard');
    } else {
        res.render('admin/login', { error: 'Invalid password' });
    }
});

app.get('/admin/dashboard', requireAuth, (req, res) => {
    const properties = readJSON('properties.json');
    const agents = readJSON('agents.json');
    const contacts = readJSON('contacts.json');
    res.render('admin/dashboard', { properties, agents, contacts });
});

app.get('/admin/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/admin');
});

// Properties CRUD
app.get('/admin/properties/new', requireAuth, (req, res) => {
    res.render('admin/property-form', { property: {}, action: 'new' });
});

app.post('/admin/properties', requireAuth, (req, res) => {
    const properties = readJSON('properties.json');
    const newProperty = { id: Date.now(), ...req.body };
    properties.push(newProperty);
    writeJSON('properties.json', properties);
    res.redirect('/admin/dashboard');
});

app.get('/admin/properties/:id/edit', requireAuth, (req, res) => {
    const properties = readJSON('properties.json');
    const property = properties.find(p => p.id == req.params.id);
    res.render('admin/property-form', { property, action: 'edit' });
});

app.put('/admin/properties/:id', requireAuth, (req, res) => {
    const properties = readJSON('properties.json');
    const index = properties.findIndex(p => p.id == req.params.id);
    properties[index] = { ...properties[index], ...req.body };
    writeJSON('properties.json', properties);
    res.redirect('/admin/dashboard');
});

app.delete('/admin/properties/:id', requireAuth, (req, res) => {
    let properties = readJSON('properties.json');
    properties = properties.filter(p => p.id != req.params.id);
    writeJSON('properties.json', properties);
    res.redirect('/admin/dashboard');
});

// Agents CRUD
app.get('/admin/agents/new', requireAuth, (req, res) => {
    res.render('admin/agent-form', { agent: {}, action: 'new' });
});

app.post('/admin/agents', requireAuth, (req, res) => {
    const agents = readJSON('agents.json');
    const newAgent = { id: Date.now(), ...req.body };
    agents.push(newAgent);
    writeJSON('agents.json', agents);
    res.redirect('/admin/dashboard');
});

app.get('/admin/agents/:id/edit', requireAuth, (req, res) => {
    const agents = readJSON('agents.json');
    const agent = agents.find(a => a.id == req.params.id);
    res.render('admin/agent-form', { agent, action: 'edit' });
});

app.put('/admin/agents/:id', requireAuth, (req, res) => {
    const agents = readJSON('agents.json');
    const index = agents.findIndex(a => a.id == req.params.id);
    agents[index] = { ...agents[index], ...req.body };
    writeJSON('agents.json', agents);
    res.redirect('/admin/dashboard');
});

app.delete('/admin/agents/:id', requireAuth, (req, res) => {
    let agents = readJSON('agents.json');
    agents = agents.filter(a => a.id != req.params.id);
    writeJSON('agents.json', agents);
    res.redirect('/admin/dashboard');
});

// Contacts view
app.delete('/admin/contacts/:id', requireAuth, (req, res) => {
    let contacts = readJSON('contacts.json');
    contacts = contacts.filter(c => c.id != req.params.id);
    writeJSON('contacts.json', contacts);
    res.redirect('/admin/dashboard');
});

function requireAuth(req, res, next) {
    if (req.session.admin) {
        next();
    } else {
        res.redirect('/admin');
    }
}

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});