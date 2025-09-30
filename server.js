const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const multer = require('multer');
const app = express();
const PORT = process.env.PORT || 3000;

const UPLOADS_DIR = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage: storage });

const TOURS_DATA_FILE = path.join(__dirname, 'data', 'tours.json');
const CARS_DATA_FILE = path.join(__dirname, 'data', 'cars.json');
const BOOKINGS_DATA_FILE = path.join(__dirname, 'data', 'bookings.json');
const CONTACTS_DATA_FILE = path.join(__dirname, 'data', 'contacts.json');
const DESTINATIONS_DATA_FILE = path.join(__dirname, 'data', 'destinations.json');
const ADMIN_PASS = process.env.ADMIN_PASS || 'ClasnaPro2025!';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function readData(file) { try { if (!fs.existsSync(file)) return []; return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return []; } }
function writeData(file, data) { fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8'); }

function authAdmin(req, res, next) {
    const pass = req.headers['x-admin-pass'] || req.body.adminPass;
    if (pass !== ADMIN_PASS) return res.status(401).json({ error: 'Unauthorized' });
    next();
}

// API Endpoints
app.get('/api/tours', (req, res) => res.json(readData(TOURS_DATA_FILE)));
app.get('/api/tours/:id', (req, res) => {
    const t = readData(TOURS_DATA_FILE).find(x => x.id == req.params.id);
    if (!t) return res.status(404).json({ error: 'Not found' });
    res.json(t);
});
app.post('/api/tours', authAdmin, upload.single('imageFile'), (req, res) => {
    const tours = readData(TOURS_DATA_FILE);
    const newTour = { ...req.body, id: Date.now().toString(), image: req.file ? `/uploads/${req.file.filename}` : '' };
    tours.unshift(newTour);
    writeData(TOURS_DATA_FILE, tours);
    res.status(201).json({ success: true, tour: newTour });
});

app.get('/api/cars', (req, res) => res.json(readData(CARS_DATA_FILE)));
app.post('/api/cars', authAdmin, upload.array('images', 5), (req, res) => {
    const cars = readData(CARS_DATA_FILE);
    const newCar = { id: 'car' + Date.now(), title: req.body.title, images: req.files.map(f => `/uploads/${f.filename}`) };
    cars.unshift(newCar);
    writeData(CARS_DATA_FILE, cars);
    res.status(201).json({ success: true, car: newCar });
});

app.get('/api/destinations', (req, res) => res.json(readData(DESTINATIONS_DATA_FILE)));
app.post('/api/destinations', authAdmin, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'mapImage', maxCount: 1 }]), (req, res) => {
    const destinations = readData(DESTINATIONS_DATA_FILE);
    const newDest = { id: 'dest' + Date.now(), name: req.body.name, description: req.body.description, image: req.files.image ? `/uploads/${req.files.image[0].filename}` : '', mapImage: req.files.mapImage ? `/uploads/${req.files.mapImage[0].filename}` : '' };
    destinations.unshift(newDest);
    writeData(DESTINATIONS_DATA_FILE, destinations);
    res.status(201).json({ success: true, destination: newDest });
});

app.get('/api/bookings', authAdmin, (req, res) => res.json(readData(BOOKINGS_DATA_FILE)));
app.post('/api/car-booking', (req, res) => {
    const bookings = readData(BOOKINGS_DATA_FILE);
    const newBooking = { bookingId: Date.now().toString(), receivedAt: new Date().toISOString(), ...req.body };
    bookings.unshift(newBooking);
    writeData(BOOKINGS_DATA_FILE, bookings);
    res.json({ success: true, message: 'Müraciətiniz qəbul edildi.' });
});

app.get('/api/contacts', authAdmin, (req, res) => res.json(readData(CONTACTS_DATA_FILE)));
app.post('/api/contact', (req, res) => {
    const contacts = readData(CONTACTS_DATA_FILE);
    const newContact = { contactId: Date.now().toString(), receivedAt: new Date().toISOString(), ...req.body };
    contacts.unshift(newContact);
    writeData(CONTACTS_DATA_FILE, contacts);
    res.json({ success: true, message: 'Mesajınız üçün təşəkkür edirik.' });
});

app.listen(PORT, () => console.log(`Clasna Travel PRO running on http://localhost:${PORT}`));