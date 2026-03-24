const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

mongoose.connect('mongodb://localhost:27017/NNPTUD-S3').then(async () => {
    const hash = bcrypt.hashSync('Admin@123', 10);
    const result = await mongoose.connection.collection('users').updateOne(
        { username: 'admin123' },
        { $set: { password: hash } }
    );
    console.log('Done! Matched:', result.matchedCount, '| Modified:', result.modifiedCount);
    console.log('Login now with: username=admin123 | password=Admin@123');
    process.exit();
}).catch(e => {
    console.error(e.message);
    process.exit(1);
});
