const mongoose = require('mongoose');

const timeEntrySchema = new mongoose.Schema({
    freelancerId: String,
    startTime: Date,
    endTime: Date,
    duration: Number, // Duration in minutes
    projectId: String
});

const TimeEntry = mongoose.model('TimeEntry', timeEntrySchema);
module.exports = TimeEntry;
