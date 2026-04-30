const db = require("../config/db");
const getDistance = require("../utils/distance");

// ✅ Add School API
exports.addSchool = (req, res) => {
    const { name, address, latitude, longitude } = req.body;

    // Validation
    if (!name || !address || latitude == null || longitude == null) {
        return res.status(400).json({ message: "All fields are required" });
    }

    if (isNaN(latitude) || isNaN(longitude)) {
        return res.status(400).json({ message: "Latitude & Longitude must be numbers" });
    }

    const query = "INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)";

    db.query(query, [name, address, latitude, longitude], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err });
        }
        res.status(201).json({ message: "School added successfully", id: result.insertId });
    });
};


// ✅ List Schools API (sorted by distance)
exports.listSchools = (req, res) => {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
        return res.status(400).json({ message: "User latitude & longitude required" });
    }

    const userLat = parseFloat(latitude);
    const userLon = parseFloat(longitude);

    const query = "SELECT * FROM schools";

    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err });
        }

        const schoolsWithDistance = results.map((school) => {
            const distance = getDistance(
                userLat,
                userLon,
                school.latitude,
                school.longitude
            );

            return { ...school, distance };
        });

        schoolsWithDistance.sort((a, b) => a.distance - b.distance);

        res.json(schoolsWithDistance);
    });
};