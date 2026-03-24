const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/NNPTUD-S3').then(async () => {
    const roles = await mongoose.connection.collection('roles').find({}).toArray();
    console.log("\n=== ROLES trong DB ===");
    roles.forEach(r => console.log(`  _id: ${r._id}  |  name: ${r.name}  |  isDeleted: ${r.isDeleted}`));

    const users = await mongoose.connection.collection('users').find({ isDeleted: false }).toArray();
    console.log("\n=== USERS trong DB ===");
    users.forEach(u => console.log(`  username: ${u.username}  |  role: ${u.role}`));

    // Tìm role ADMIN
    const adminRole = roles.find(r => r.name === 'ADMIN');
    if (!adminRole) {
        // Tạo role ADMIN nếu chưa có
        const result = await mongoose.connection.collection('roles').insertOne({
            name: 'ADMIN',
            description: 'Administrator',
            isDeleted: false,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        const newAdminRoleId = result.insertedId;
        console.log('\n✅ Đã tạo role ADMIN với _id:', newAdminRoleId);

        // Gán role ADMIN cho admin123
        await mongoose.connection.collection('users').updateOne(
            { username: 'admin123' },
            { $set: { role: newAdminRoleId } }
        );
        console.log('✅ Đã gán role ADMIN cho admin123');
    } else {
        console.log('\n✅ Role ADMIN đã tồn tại:', adminRole._id);
        // Gán đúng role ADMIN cho admin123
        await mongoose.connection.collection('users').updateOne(
            { username: 'admin123' },
            { $set: { role: adminRole._id } }
        );
        console.log('✅ Đã cập nhật role ADMIN cho admin123');
    }

    // Tạo role user nếu chưa có
    const userRole = roles.find(r => r.name === 'user');
    if (!userRole) {
        await mongoose.connection.collection('roles').insertOne({
            name: 'user',
            description: 'Regular user',
            isDeleted: false,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        console.log('✅ Đã tạo role user');
    } else {
        console.log('✅ Role user đã tồn tại:', userRole._id);
    }

    process.exit();
}).catch(e => { console.error(e.message); process.exit(1); });
