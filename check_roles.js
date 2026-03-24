const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/NNPTUD-S3').then(async () => {
    const users = await mongoose.connection.collection('users').find({ isDeleted: false }).toArray();
    const roles = await mongoose.connection.collection('roles').find({}).toArray();

    console.log("\n=== ROLES trong DB ===");
    roles.forEach(r => console.log(`  _id: ${r._id}  |  name: ${r.name}`));

    console.log("\n=== USERS trong DB ===");
    users.forEach(u => console.log(`  username: ${u.username}  |  role: ${u.role}`));

    process.exit();
}).catch(e => { console.error(e.message); process.exit(1); });
