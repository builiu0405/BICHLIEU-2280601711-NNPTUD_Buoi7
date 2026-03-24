const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/NNPTUD-S3').then(async () => {
    const result = await mongoose.connection.collection('users').deleteMany({
        username: { $ne: 'admin123' }
    });
    console.log(`✅ Đã xoá ${result.deletedCount} users (giữ lại admin123)`);
    process.exit();
}).catch(e => { console.error(e.message); process.exit(1); });
