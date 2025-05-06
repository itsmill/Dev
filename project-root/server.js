const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const app = express();

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/freelancePlatform', { useNewUrlParser: true, useUnifiedTopology: true });

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');

// Model
const TimeEntry = require('./models/TimeEntry');

// Routes
app.get('/', (req, res) => {
    res.render('index');
});

app.get('/tracker', (req, res) => {
    res.render('tracker');
});

app.get('/productivity', (req, res) => {
    TimeEntry.find({ freelancerId: '123' }, (err, entries) => {
        if (err) {
            console.error(err);
            res.send('Error retrieving productivity data');
        } else {
            let totalMinutes = 0;
            let daysWorked = new Set();

            entries.forEach(entry => {
                totalMinutes += entry.duration;
                daysWorked.add(entry.startTime.toISOString().split('T')[0]);
            });

            const totalHours = (totalMinutes / 60).toFixed(2);
            const averageDailyHours = (totalHours / daysWorked.size).toFixed(2);

            res.render('productivity', { totalHours, averageDailyHours });
        }
    });
});

app.post('/tracker', (req, res) => {
    const startTime = new Date(req.body.startTime);
    const endTime = new Date(req.body.endTime);
    const duration = (endTime - startTime) / (1000 * 60);

    const timeEntry = new TimeEntry({
        freelancerId: '123',
        startTime: startTime,
        endTime: endTime,
        duration: duration,
        projectId: 'abc123'
    });

    timeEntry.save((err) => {
        if (err) {
            console.error(err);
            res.send('Error saving time entry');
        } else {
            res.redirect('/productivity');
        }
    });
});

app.listen(3000, () => {
    console.log('Server started on port 3000');
});
